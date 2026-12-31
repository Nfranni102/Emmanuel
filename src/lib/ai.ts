import "server-only";
import { ApiError, FinishReason, GoogleGenAI } from "@google/genai";

/**
 * Choix du fournisseur d'IA (Epiphanie + lecture des certificats).
 * - AI_PROVIDER="gemini" ou "anthropic" force le choix ;
 * - sinon Gemini (gratuit) dès que GEMINI_API_KEY est défini, et Claude dans le cas contraire.
 */
export type AiProvider = "gemini" | "anthropic";

export function aiProvider(): AiProvider {
  const forced = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (forced === "gemini" || forced === "anthropic") return forced;
  return process.env.GEMINI_API_KEY ? "gemini" : "anthropic";
}

/** Modèle Gemini : gratuit sur l'offre « Free » de Google AI Studio (limites par minute et par jour). */
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

/**
 * Modèles gratuits de secours, essayés dans l'ordre si le principal est surchargé (erreur 503)
 * ou a épuisé son quota du jour (erreur 429) : chaque modèle a son propre quota gratuit.
 */
function geminiModels() {
  const fallbacks = (process.env.GEMINI_FALLBACK_MODELS ?? "gemini-3.1-flash-lite,gemini-3.8-flash").split(",");
  return [...new Set([GEMINI_MODEL, ...fallbacks].map((m) => m.trim()).filter(Boolean))];
}

const OVERLOADED = new Set([500, 503, 504]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Appelle Gemini en réessayant une fois, puis en passant au modèle de secours suivant. */
async function withFallback<T>(call: (model: string) => Promise<T>, signal?: AbortSignal): Promise<T> {
  let last: unknown;
  for (const model of geminiModels()) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await call(model);
      } catch (error) {
        last = error;
        if (signal?.aborted || !(error instanceof ApiError)) throw toAiError(error);
        if (error.status === 429 || error.status === 404) {
          console.warn(`[gemini] ${model} indisponible (${error.status}), modèle suivant.`);
          break;
        }
        if (!OVERLOADED.has(error.status)) throw toAiError(error);
        console.warn(`[gemini] ${model} surchargé (${error.status}), ${attempt === 0 ? "nouvel essai" : "modèle suivant"}.`);
        if (attempt === 0) await sleep(900);
      }
    }
  }
  throw toAiError(last);
}

/** Erreur lisible pour le visiteur, avec un code HTTP. */
export class AiError extends Error {
  constructor(
    message: string,
    public status: number,
    public kind: "config" | "rate" | "blocked" | "other",
  ) {
    super(message);
  }
}

let gemini: GoogleGenAI | null = null;
function client() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AiError("Epiphanie n'est pas encore configurée (clé Gemini manquante).", 503, "config");
  gemini ??= new GoogleGenAI({ apiKey, ...(process.env.GEMINI_BASE_URL ? { httpOptions: { baseUrl: process.env.GEMINI_BASE_URL } } : {}) });
  return gemini;
}

function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  if (error instanceof ApiError) {
    const msg = error.message ?? "";
    if (error.status === 429) return new AiError("Epiphanie a atteint sa limite gratuite du moment. Réessayez dans une minute.", 429, "rate");
    if (OVERLOADED.has(error.status)) {
      console.warn(`[gemini] Serveurs de Google surchargés (${error.status}).`);
      return new AiError("Epiphanie est très demandée en ce moment. Réessayez dans quelques secondes.", 503, "rate");
    }
    if (error.status === 401 || error.status === 403 || /api.?key/i.test(msg)) {
      console.error("[gemini] Clé refusée :", msg);
      return new AiError("Epiphanie n'est pas encore configurée (clé Gemini invalide).", 503, "config");
    }
    console.error(`[gemini] Erreur ${error.status} :`, msg);
    return new AiError("Epiphanie est momentanément indisponible. Réessayez dans un instant.", 502, "other");
  }
  console.error("[gemini]", error instanceof Error ? error.message : error);
  return new AiError("Epiphanie est momentanément indisponible. Réessayez dans un instant.", 502, "other");
}

const BLOCKED = new Set<string>([FinishReason.SAFETY, FinishReason.PROHIBITED_CONTENT, FinishReason.BLOCKLIST, FinishReason.SPII, FinishReason.RECITATION]);

/** Réponse de chat en streaming (morceaux de texte). Lève AiError ; kind "blocked" si la réponse est bloquée. */
export async function* geminiChat(system: string, messages: { role: "user" | "assistant"; content: string }[], signal?: AbortSignal) {
  const contents = messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  const stream = await withFallback(
    (model) => client().models.generateContentStream({ model, contents, config: { systemInstruction: system, maxOutputTokens: 4096, abortSignal: signal } }),
    signal,
  );
  let blocked = false;
  try {
    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) yield text;
      const reason = chunk.candidates?.[0]?.finishReason;
      if ((reason && BLOCKED.has(reason)) || chunk.promptFeedback?.blockReason) blocked = true;
    }
  } catch (error) {
    if (signal?.aborted) return;
    throw toAiError(error);
  }
  if (blocked) throw new AiError("Réponse bloquée", 200, "blocked");
}

/** Lecture d'un PDF avec réponse JSON conforme au schéma donné. */
export async function geminiReadPdf(pdfBase64: string, prompt: string, jsonSchema: unknown): Promise<unknown> {
  try {
    const res = await withFallback((model) => client().models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ inlineData: { mimeType: "application/pdf", data: pdfBase64 } }, { text: prompt }] }],
      config: { responseMimeType: "application/json", responseJsonSchema: jsonSchema, maxOutputTokens: 2048 },
    }));
    const text = res.text;
    if (!text) throw new AiError("Lecture automatique impossible pour ce document.", 422, "blocked");
    return JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) throw new AiError("Lecture automatique impossible pour ce document.", 422, "other");
    throw toAiError(error);
  }
}
