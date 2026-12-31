import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { buildAssistantSystemPrompt } from "@/lib/assistant";
import { prisma } from "@/lib/prisma";
import { AiError, aiProvider, geminiChat } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Modèle Claude utilisé par Epiphanie quand le fournisseur est Anthropic (variable ASSISTANT_MODEL). Gemini : voir src/lib/ai.ts. */
const MODEL = process.env.ASSISTANT_MODEL || "claude-haiku-5-5";
/** Modèles qui acceptent le repli automatique côté serveur en cas de refus. */
const SERVER_FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-opus-5", "claude-fable-5-2", "claude-fable-5-1", "claude-sonnet-5-5"]);

/** Marqueur envoyé en fin de flux pour signaler une erreur au navigateur. */
const ERROR_MARK = "\u0000ERR:";

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(40),
});

// Limite simple par adresse IP (par instance serveur) : protège le budget de l'API.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 25;
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

let client: Anthropic | null = null;
function getClient() {
  // Identifiants : ANTHROPIC_API_KEY (ou un profil `ant auth login` en local).
  client ??= new Anthropic();
  return client;
}

function json(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(req: Request) {
  // Refuse les appels venant d'autres sites (le navigateur envoie toujours Origin sur un POST).
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return json(403, "Origine non autorisée.");

  const profile = await prisma.profile.findUnique({ where: { id: 1 }, select: { assistantEnabled: true, email: true, shortName: true } });
  if (!profile?.assistantEnabled) return json(404, "L'assistante est désactivée.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  if (rateLimited(ip)) return json(429, "Vous avez envoyé beaucoup de messages. Réessayez dans quelques minutes.");

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json(400, "Message invalide (2000 caractères maximum).");

  // On garde les 20 derniers messages, en commençant par un message de l'utilisateur.
  let history = parsed.data.messages.slice(-20);
  while (history.length && history[0].role !== "user") history = history.slice(1);
  if (!history.length || history[history.length - 1].role !== "user") return json(400, "Le dernier message doit venir de l'utilisateur.");
  const messages: Anthropic.Beta.BetaMessageParam[] = history.map((m) => ({ role: m.role, content: m.content }));

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin).replace(/\/$/, "");
  const system = await buildAssistantSystemPrompt(siteUrl);
  if (!system) return json(503, "Le portfolio n'est pas encore initialisé.");

  const encoder = new TextEncoder();
  const fallbackText = `Je ne peux pas répondre à cette question. N'hésitez pas à écrire directement à ${profile.shortName} : ${profile.email}.`;

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(text));

      // Gemini (gratuit) : réponse en streaming.
      if (aiProvider() === "gemini") {
        let wrote = false;
        try {
          for await (const text of geminiChat(system, history, req.signal)) {
            wrote = true;
            send(text);
          }
          if (!wrote) send(fallbackText);
        } catch (error) {
          if (!req.signal.aborted) {
            if (error instanceof AiError && error.kind === "blocked") send(wrote ? `\n\n${fallbackText}` : fallbackText);
            else send(`${ERROR_MARK}${error instanceof AiError ? error.message : "Epiphanie est momentanément indisponible."}`);
          }
        }
        controller.close();
        return;
      }

      try {
        const stream = getClient().beta.messages.stream(
          {
            model: MODEL,
            max_tokens: 8192, // plafond volontaire : réponses de chat courtes sur un point d'accès public
            output_config: { effort: "low" }, // conversation simple : effort bas, réponses rapides
            system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
            messages,
            ...(SERVER_FALLBACK_MODELS.has(MODEL) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
          },
          { signal: req.signal },
        );

        let wrote = false;
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            wrote = true;
            send(event.delta.text);
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") send(wrote ? `\n\n${fallbackText}` : fallbackText);
        else if (final.stop_reason === "max_tokens") send("…");
        else if (!wrote) send(fallbackText);
      } catch (error) {
        if (req.signal.aborted) {
          controller.close();
          return;
        }
        let message = "Epiphanie est momentanément indisponible. Réessayez dans un instant.";
        if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
          message = "Epiphanie n'est pas encore configurée (clé d'API manquante ou invalide).";
          console.error("[assistant] Identifiants Anthropic invalides :", error.message);
        } else if (error instanceof Anthropic.RateLimitError) {
          message = "Epiphanie reçoit beaucoup de questions en ce moment. Réessayez dans une minute.";
        } else if (error instanceof Anthropic.BadRequestError) {
          console.error("[assistant] Requête refusée par l'API :", error.message);
        } else if (error instanceof Anthropic.APIError) {
          console.error(`[assistant] Erreur API ${error.status} :`, error.message);
        } else {
          // Identifiants absents, réseau indisponible…
          console.error("[assistant]", error instanceof Error ? error.message : error);
          if (error instanceof Error && /auth|api.?key|credential/i.test(error.message)) {
            message = "Epiphanie n'est pas encore configurée (clé d'API manquante).";
          }
        }
        send(`${ERROR_MARK}${message}`);
      }
      controller.close();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
