import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AiError, aiProvider, geminiReadPdf } from "@/lib/ai";

export const runtime = "nodejs";

/**
 * Lit un PDF de certificat déjà envoyé (Media) avec Claude et renvoie les champs du formulaire.
 * Claude voit aussi les pages en image : il reconnaît l'organisme même quand il n'apparaît que dans un logo.
 */
const MODEL = process.env.ASSISTANT_MODEL || "claude-haiku-5-5";
const SERVER_FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-opus-5", "claude-fable-5-2", "claude-fable-5-1", "claude-sonnet-5-5"]);

const Fields = z.object({
  title: z.string().describe("Intitulé du cours, de la formation ou de la certification, sans guillemets. Chaîne vide si absent."),
  issuer: z.string().describe("Organisme qui délivre le certificat (texte ou logo), ex. « MTN Skills Academy ». Partenaire éventuel après « · ». Chaîne vide si inconnu."),
  date: z.string().describe("Mois et année d'obtention en français, ex. « Novembre 2026 ». Chaîne vide si absente."),
  credentialId: z.string().describe("Numéro ou identifiant du certificat, exactement comme imprimé. Chaîne vide si absent."),
  credentialUrl: z.string().describe("Lien de vérification imprimé sur le certificat (http/https). Chaîne vide si absent : n'invente jamais de lien."),
  skills: z.array(z.string()).describe("De 0 à 6 compétences ou technologies validées, noms courts (ex. « React », « Navigation web »)."),
  isCertificate: z.boolean().describe("true si le document est bien un certificat, une attestation ou un diplôme."),
});

let client: Anthropic | null = null;

/** Schéma JSON des champs, sans la ligne « $schema » (inutile pour Gemini). */
function jsonSchema() {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(Fields) as Record<string, unknown>;
  return schema;
}

const PROMPT =
  "Ce PDF a été envoyé dans l'espace admin d'un portfolio pour remplir la fiche d'un certificat. Relève les informations demandées telles qu'elles figurent sur le document, sans rien inventer.";

function format(f: z.infer<typeof Fields>) {
  const url = /^https?:\/\//i.test(f.credentialUrl.trim()) ? f.credentialUrl.trim() : "";
  return NextResponse.json({
    isCertificate: f.isCertificate,
    fields: {
      title: f.title.trim().slice(0, 200),
      issuer: f.issuer.trim().slice(0, 160),
      date: f.date.trim().slice(0, 60),
      credentialId: f.credentialId.trim().slice(0, 160),
      credentialUrl: url.slice(0, 500),
      skills: f.skills.map((s) => s.trim()).filter(Boolean).slice(0, 6).join(", ").slice(0, 600),
    },
  });
}

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const mediaId = typeof body?.mediaId === "string" ? body.mediaId : "";
  const media = mediaId ? await prisma.media.findUnique({ where: { id: mediaId } }) : null;
  if (!media || media.mimeType !== "application/pdf") return NextResponse.json({ error: "PDF introuvable" }, { status: 404 });

  const pdfBase64 = Buffer.from(media.data).toString("base64");

  // Gemini (gratuit)
  if (aiProvider() === "gemini") {
    try {
      const parsed = Fields.safeParse(await geminiReadPdf(pdfBase64, PROMPT, jsonSchema()));
      if (!parsed.success) return NextResponse.json({ error: "Lecture automatique impossible pour ce document." }, { status: 422 });
      return format(parsed.data);
    } catch (error) {
      const e = error instanceof AiError ? error : new AiError("Lecture par IA momentanément indisponible.", 502, "other");
      return NextResponse.json({ error: e.message }, { status: e.status === 200 ? 422 : e.status });
    }
  }

  try {
    client ??= new Anthropic();
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 4096,
      output_config: { effort: "low", format: betaZodOutputFormat(Fields) },
      ...(SERVER_FALLBACK_MODELS.has(MODEL) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      messages: [
        {
          role: "user",
          content: [
            { type: "document", source: { type: "base64", media_type: "application/pdf", data: pdfBase64 } },
            { type: "text", text: PROMPT },
          ],
        },
      ],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return NextResponse.json({ error: "Lecture automatique impossible pour ce document." }, { status: 422 });
    }
    return format(response.parsed_output);
  } catch (error) {
    const unconfigured =
      error instanceof Anthropic.AuthenticationError ||
      error instanceof Anthropic.PermissionDeniedError ||
      (!(error instanceof Anthropic.APIError) && error instanceof Error && /auth|api.?key|credential/i.test(error.message));
    console.error("[certificate-extract]", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: unconfigured ? "Lecture par IA indisponible (clé d'API Anthropic non configurée)." : "Lecture par IA momentanément indisponible." },
      { status: unconfigured ? 503 : 502 },
    );
  }
}
