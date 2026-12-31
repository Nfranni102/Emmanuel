"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "@/components/icons";
import { TechChip } from "@/components/tech-icon";
import { splitList } from "@/lib/utils";

export type CertificateCard = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  credentialUrl: string;
  skills: string;
  imageId: string | null;
  fileId: string | null;
};

/** Grille des certificats, avec visionneuse plein écran pour les images. */
export function CertificatesGrid({ items }: { items: CertificateCard[] }) {
  const withImage = items.filter((c) => c.imageId);
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + withImage.length) % withImage.length)), [withImage.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, move]);

  const zoom = (c: CertificateCard) => setOpen(withImage.findIndex((x) => x.id === c.id));
  const current = open !== null ? withImage[open] : null;

  return (
    <>
      <ul data-reveal className="stagger grid gap-6 md:grid-cols-2 lg:grid-cols-3" style={{ ["--step" as string]: "110ms" }}>
        {items.map((c, i) => {
          const skills = splitList(c.skills);
          return (
            <li
              key={c.id}
              style={{ ["--i" as string]: i }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-rule bg-card transition-[border-color,box-shadow,translate] duration-500 hover:-translate-y-1 hover:border-ink/30 hover:shadow-[0_30px_60px_-40px_rgba(22,18,15,.5)]"
            >
              {/* Aperçu façon « document posé » */}
              <div className="relative bg-bg-2 p-5">
                <div aria-hidden className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-accent/15 blur-3xl transition-transform duration-700 group-hover:scale-150" />
                {c.imageId ? (
                  <button
                    type="button"
                    onClick={() => zoom(c)}
                    className="shine relative block w-full overflow-hidden rounded-lg bg-white shadow-[0_18px_40px_-22px_rgba(22,18,15,.55)] ring-1 ring-rule transition-[rotate,translate] duration-700 ease-[var(--ease-expo)] group-hover:-translate-y-1 group-hover:-rotate-[1.2deg]"
                    aria-label={`Agrandir le certificat ${c.title}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/media/${c.imageId}`} alt={`Certificat ${c.title}, délivré par ${c.issuer}`} loading="lazy" className="aspect-[4/3] w-full object-contain transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.04]" />
                    <span className="absolute bottom-3 right-3 inline-flex translate-y-2 items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-bg opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
                      Agrandir
                    </span>
                  </button>
                ) : c.fileId ? (
                  <a href={`/api/media/${c.fileId}`} target="_blank" rel="noopener noreferrer" className="block" aria-label={`Ouvrir le PDF du certificat ${c.title}`}>
                    <PaperPlaceholder title={c.title} issuer={c.issuer} date={c.date} />
                  </a>
                ) : (
                  <PaperPlaceholder title={c.title} issuer={c.issuer} date={c.date} />
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-3 font-mono text-xs font-semibold uppercase tracking-[0.12em]">
                  <span className="truncate text-accent-ink">{c.issuer}</span>
                  {c.date && <span className="shrink-0 text-ink-2">{c.date}</span>}
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold uppercase leading-[1.05] tracking-tight display-tight md:text-[1.4rem]">{c.title}</h3>
                {c.credentialId && <p className="mt-2 font-mono text-xs font-medium text-ink-2">ID : {c.credentialId}</p>}

                {skills.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Compétences validées">
                    {skills.map((s) => <li key={s}><TechChip name={s} size="sm" /></li>)}
                  </ul>
                )}

                {(c.credentialUrl || c.fileId) && (
                  <div className="mt-6 flex flex-wrap items-center gap-2.5 pt-1 md:mt-auto md:pt-6">
                    {c.credentialUrl && (
                      <a href={c.credentialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-bg transition hover:bg-accent hover:text-white">
                        <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.5 8 11 4.6-1.5 8-6 8-11V5l-8-3Z" /><path d="m9 12 2 2 4-4" /></svg>
                        Vérifier
                      </a>
                    )}
                    {c.fileId && (
                      <a href={`/api/media/${c.fileId}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-rule px-4 py-2.5 text-sm font-semibold transition hover:border-ink">
                        Voir le PDF ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={`Certificat ${current.title}`} className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-black/90 p-4 backdrop-blur-sm" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/media/${current.imageId}`} alt={`Certificat ${current.title}, délivré par ${current.issuer}`} className="max-h-[80vh] max-w-full rounded-lg bg-white object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
          <p className="text-center text-sm font-medium text-white">
            {current.title} <span className="text-white/80">· {current.issuer}{current.date ? ` · ${current.date}` : ""}</span>
          </p>
          <button type="button" onClick={close} aria-label="Fermer" className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><X /></button>
          {withImage.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Certificat précédent" className="absolute left-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><ArrowLeft /></button>
              <button type="button" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Certificat suivant" className="absolute right-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><ArrowRight /></button>
            </>
          )}
        </div>
      )}
    </>
  );
}

/** Certificat stylisé quand aucune image n'a été envoyée. */
function PaperPlaceholder({ title, issuer, date }: { title: string; issuer: string; date: string }) {
  return (
    <div aria-hidden className="relative flex aspect-[4/3] flex-col items-center justify-center rounded-lg bg-[#fbf8f2] p-6 text-center text-[#16120f] shadow-[0_18px_40px_-22px_rgba(22,18,15,.55)] ring-1 ring-rule transition-[rotate,translate] duration-700 ease-[var(--ease-expo)] group-hover:-translate-y-1 group-hover:-rotate-[1.2deg]">
      <div className="pointer-events-none absolute inset-2.5 rounded border border-[#e85d26]/40" />
      <div className="pointer-events-none absolute inset-4 rounded-sm border border-[#16120f]/15" />
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[#b13d12]">Certificat</p>
      <p className="mt-2 line-clamp-2 font-serif text-2xl italic leading-tight">{title}</p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#332c26]">{issuer}{date ? ` · ${date}` : ""}</p>
      <span className="absolute bottom-5 right-6 grid size-12 place-items-center rounded-full bg-gradient-to-br from-[#ff8a57] to-[#b13d12] text-lg text-white shadow-md transition-transform duration-700 group-hover:rotate-[20deg]">✦</span>
    </div>
  );
}
