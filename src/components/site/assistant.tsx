"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; error?: boolean };

const STORAGE_KEY = "epiphanie:v1";
const ERROR_MARK = "\u0000ERR:";
const MAX_LEN = 2000;

const SUGGESTIONS = [
  "Est-il adapté à un poste de développeur React junior ?",
  "Quels projets et exercices a-t-il réalisés ?",
  "Que va-t-il apprendre en DevOps ?",
  "C'est quoi Kubernetes, en simple ?",
  "Comment le contacter ?",
];

/* ───────── Rendu Markdown minimal et sûr (sans HTML injecté) ───────── */

function safeHref(href: string) {
  return /^(https?:\/\/|mailto:|\/|#)/i.test(href) ? href : null;
}

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|`([^`\n]+)`/g;

function Inline({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    const key = `${i}-${m[0].length}`;
    if (m[1]) out.push(<strong key={key} className="font-semibold text-ink">{m[1]}</strong>);
    else if (m[6]) out.push(<code key={key} className="rounded bg-bg-2 px-1 py-0.5 font-mono text-[0.88em] text-ink">{m[6]}</code>);
    else {
      const label = m[2] ?? m[4] ?? m[5];
      const href = safeHref(m[3] ?? m[4] ?? `mailto:${m[5]}`);
      if (href) {
        const external = /^https?:/i.test(href) && (typeof window === "undefined" || !href.startsWith(window.location.origin));
        out.push(
          <a key={key} href={href} className="font-medium text-accent-ink underline decoration-1 underline-offset-2 hover:decoration-2" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {label}
          </a>,
        );
      } else out.push(label);
    }
    last = i + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

function RichMessage({ text }: { text: string }) {
  // Blocs de code ``` … ``` (un bloc encore ouvert pendant l'écriture est affiché tel quel)
  const FENCE = "`".repeat(3);
  const src = (text.split(FENCE).length - 1) % 2 ? `${text}\n${FENCE}` : text;
  const parts: { code?: string; text?: string }[] = [];
  let last = 0;
  for (const m of src.matchAll(/```[\w-]*\n?([\s\S]*?)```/g)) {
    if ((m.index ?? 0) > last) parts.push({ text: src.slice(last, m.index) });
    parts.push({ code: m[1].replace(/\n$/, "") });
    last = (m.index ?? 0) + m[0].length;
  }
  if (last < src.length) parts.push({ text: src.slice(last) });

  return (
    <div className="space-y-2.5">
      {parts.map((part, pi) =>
        part.code !== undefined ? (
          <pre key={pi} className="overflow-x-auto rounded-xl bg-[#16120f] p-3 font-mono text-[12.5px] leading-relaxed text-[#f7f2ea]">
            <code>{part.code}</code>
          </pre>
        ) : (
          <TextBlocks key={pi} text={part.text ?? ""} />
        ),
      )}
    </div>
  );
}

function TextBlocks({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/).filter(Boolean);
  return (
    <>
      {blocks.map((block, bi) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
          return (
            <ul key={bi} className="space-y-1.5">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-2">
                  <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent" />
                  <span><Inline text={l.replace(/^\s*[-*•]\s+/, "")} /></span>
                </li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
          return (
            <ol key={bi} className="space-y-1.5">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-2">
                  <span aria-hidden className="mt-[0.1em] grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft font-mono text-[11px] font-semibold text-accent-ink">
                    {l.match(/\d+/)?.[0]}
                  </span>
                  <span><Inline text={l.replace(/^\s*\d+[.)]\s+/, "")} /></span>
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                <Inline text={l.replace(/^#+\s*/, "")} />
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

/* ───────── Widget ───────── */

function Avatar({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span aria-hidden className={cn("relative grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#ff8a57] via-[#e85d26] to-[#b13d12] font-serif italic text-white shadow-[inset_0_1px_0_rgba(255,255,255,.35)]", size === "lg" ? "size-14 text-3xl" : "size-10 text-xl")}>
      E
      <svg viewBox="0 0 16 16" className={cn("absolute fill-white", size === "lg" ? "right-1.5 top-1.5 size-3.5" : "right-1 top-1 size-2.5")}>
        <path d="M8 0c.4 3.6 2.4 5.6 8 8-5.6 2.4-7.6 4.4-8 8-.4-3.6-2.4-5.6-8-8 5.6-2.4 7.6-4.4 8-8Z" />
      </svg>
    </span>
  );
}

export function Assistant({ ownerName }: { ownerName: string }) {
  const ofOwner = /^[aeiouyhàâéèêîôû]/i.test(ownerName) ? `d'${ownerName}` : `de ${ownerName}`;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Historique conservé pendant la session de navigation.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) setMessages(saved.filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string"));
    } catch {}
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {}
  }, [messages, busy]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, MAX_LEN);
      if (!text || busy) return;
      const history: Msg[] = [...messages.filter((m) => !m.error), { role: "user", content: text }];
      setMessages([...messages, { role: "user", content: text }, { role: "assistant", content: "" }]);
      setInput("");
      setBusy(true);

      const update = (content: string, error = false) =>
        setMessages((prev) => {
          const next = prev.slice();
          next[next.length - 1] = { role: "assistant", content, error };
          return next;
        });

      const controller = new AbortController();
      abortRef.current = controller;
      let acc = "";
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(-20).map(({ role, content }) => ({ role, content })) }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => null);
          update(data?.error ?? "Epiphanie est momentanément indisponible.", true);
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          const cut = acc.indexOf(ERROR_MARK);
          if (cut >= 0) {
            const before = acc.slice(0, cut).trim();
            const err = acc.slice(cut + ERROR_MARK.length);
            // Erreur en cours de réponse : on garde le texte déjà reçu s'il y en a.
            update(before ? `${before}\n\n${err}` : err, true);
            continue;
          }
          update(acc);
        }
        if (!acc.trim()) update("Je n'ai pas de réponse pour le moment. Réessayez.", true);
      } catch {
        if (!controller.signal.aborted) update(acc ? `${acc}\n\nLa connexion a été interrompue.` : "Connexion impossible. Vérifiez votre réseau et réessayez.", true);
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, messages],
  );

  function reset() {
    abortRef.current?.abort();
    setMessages([]);
    setBusy(false);
    inputRef.current?.focus();
  }

  const last = messages[messages.length - 1];
  const waiting = busy && last?.role === "assistant" && !last.content;

  return (
    <>
      {/* Bouton d'ouverture */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="epiphanie-panel"
        className={cn(
          "group fixed bottom-5 right-5 z-[60] flex items-center gap-3 rounded-full border border-rule bg-card py-1.5 pl-1.5 pr-1.5 text-ink shadow-[0_12px_40px_-12px_rgba(22,18,15,.45)] transition-all duration-300 ease-expo hover:-translate-y-0.5 sm:pr-5 md:bottom-7 md:right-7",
          open && "max-sm:pointer-events-none max-sm:opacity-0",
        )}
      >
        <span className="relative">
          <Avatar />
          <span aria-hidden className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-emerald-500" />
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-semibold leading-tight">{open ? "Fermer la discussion" : "Une question ?"}</span>
          <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Demander à Epiphanie</span>
        </span>
        <span className="sr-only sm:hidden">{open ? "Fermer Epiphanie" : "Ouvrir Epiphanie, l'assistante IA"}</span>
      </button>

      {/* Fenêtre de discussion */}
      <section
        id="epiphanie-panel"
        role="dialog"
        aria-label="Discussion avec Epiphanie, assistante IA"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed z-[60] flex flex-col overflow-hidden border-rule bg-card text-ink shadow-[0_30px_80px_-20px_rgba(22,18,15,.5)] transition-all duration-300 ease-expo",
          "inset-0 sm:inset-auto sm:bottom-24 sm:right-5 sm:h-[min(620px,calc(100dvh-8rem))] sm:w-[400px] sm:rounded-3xl sm:border md:bottom-[6.5rem] md:right-7",
          open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <header className="flex items-center gap-3 border-b border-rule bg-bg-2/60 px-4 py-3">
          <Avatar />
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-tight">Epiphanie</p>
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <span aria-hidden className="size-1.5 rounded-full bg-emerald-500" />
              Assistante IA {ofOwner}
            </p>
          </div>
          {messages.length > 0 && (
            <button type="button" onClick={reset} className="rounded-full px-3 py-1.5 text-xs font-medium text-ink-2 hover:bg-bg-2" title="Nouvelle conversation">
              Effacer
            </button>
          )}
          <button type="button" onClick={() => { setOpen(false); launcherRef.current?.focus(); }} className="grid size-9 place-items-center rounded-full hover:bg-bg-2" aria-label="Fermer la discussion">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </header>

        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5" aria-live="polite" aria-busy={busy}>
          {messages.length === 0 ? (
            <div className="flex flex-col items-start gap-4">
              <Avatar size="lg" />
              <div>
                <p className="font-display text-2xl font-semibold tracking-tight">Bonjour, je suis Epiphanie.</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                  L&apos;assistante IA {ofOwner}. Posez-moi vos questions sur son parcours, ses projets ou sa disponibilité, ou toute autre question tech : je suis là pour vous aider.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-rule bg-bg px-3.5 py-2 text-left text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent-ink">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-relaxed text-bg">{m.content}</p>
                </div>
              ) : (
                <div key={i} className="flex gap-2.5">
                  <span className="mt-0.5 hidden sm:block"><Avatar /></span>
                  <div className={cn("min-w-0 max-w-[88%] break-words rounded-2xl rounded-tl-md px-4 py-2.5 text-[15px] leading-relaxed", m.error ? "border border-accent/40 bg-accent-soft text-ink" : "bg-bg-2 text-ink")}>
                    {m.content ? (
                      <RichMessage text={m.content} />
                    ) : waiting && i === messages.length - 1 ? (
                      <span className="flex items-center gap-1 py-1.5" aria-label="Epiphanie écrit…">
                        {[0, 1, 2].map((d) => (
                          <span key={d} className="size-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d * 140}ms` }} />
                        ))}
                      </span>
                    ) : null}
                  </div>
                </div>
              ),
            )
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="border-t border-rule bg-card px-3 pb-3 pt-3"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-rule bg-bg px-3 py-2 focus-within:border-ink">
            <label htmlFor="epiphanie-input" className="sr-only">Votre question pour Epiphanie</label>
            <textarea
              id="epiphanie-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              maxLength={MAX_LEN}
              placeholder="Écrivez votre question…"
              className="max-h-32 min-h-[2.25rem] flex-1 resize-none bg-transparent py-1.5 text-[15px] text-ink outline-none placeholder:text-muted [field-sizing:content]"
            />
            <button type="submit" disabled={busy || !input.trim()} className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-white transition-opacity disabled:opacity-40" aria-label="Envoyer">
              <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            </button>
          </div>
          <p className="mt-2 px-1 text-center text-[11px] text-muted">Epiphanie est une IA : elle peut se tromper. Pour un engagement, écrivez directement à {ownerName}.</p>
        </form>
      </section>
    </>
  );
}
