"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "@/components/icons";

export function Gallery({ ids, title }: { ids: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + ids.length) % ids.length)), [ids.length]);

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

  if (!ids.length) return null;

  return (
    <>
      <div className="columns-1 gap-6 sm:columns-2 [&>*]:mb-6">
        {ids.map((id, i) => (
          <button
            key={id}
            type="button"
            onClick={() => setOpen(i)}
            className="group block w-full overflow-hidden rounded-3xl border border-rule bg-card"
            aria-label={`Agrandir l'image ${i + 1}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/media/${id}`} alt={`${title} — capture ${i + 1}`} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-[1.03]" />
          </button>
        ))}
      </div>

      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label="Visionneuse d'images" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/media/${ids[open]}`} alt={`${title} — capture ${open + 1}`} className="max-h-[88vh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" onClick={close} aria-label="Fermer" className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><X /></button>
          {ids.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Précédente" className="absolute left-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><ArrowLeft /></button>
              <button type="button" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Suivante" className="absolute right-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><ArrowRight /></button>
              <span className="absolute bottom-6 font-mono text-xs text-white/70">{open + 1} / {ids.length}</span>
            </>
          )}
        </div>
      )}
    </>
  );
}
