"use client";
import { useRef, useState } from "react";
import { uploadFile } from "./upload";
import { btn } from "./ui";

/** Galerie d'images : envoi multiple, réorganisation et suppression. */
export function GalleryPicker({ name, defaultIds = [] }: { name: string; defaultIds?: string[] }) {
  const [ids, setIds] = useState<string[]>(defaultIds);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    setError(null);
    setBusy(files.length);
    for (const file of files) {
      try {
        const res = await uploadFile(file);
        setIds((prev) => [...prev, res.id]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Échec de l'envoi");
      } finally {
        setBusy((n) => n - 1);
      }
    }
  }

  function move(i: number, d: number) {
    setIds((prev) => {
      const next = [...prev];
      const j = i + d;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(ids)} />
      <input ref={inputRef} type="file" accept="image/*" multiple onChange={onChange} className="hidden" />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {ids.map((id, i) => (
          <div key={id} className="group relative aspect-video overflow-hidden rounded-xl border border-rule bg-bg-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/media/${id}`} alt={`Image ${i + 1}`} className="h-full w-full object-cover" />
            <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] text-white">{i + 1}</span>
            <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
              <div className="flex gap-1">
                <IconBtn onClick={() => move(i, -1)} label="Déplacer à gauche">←</IconBtn>
                <IconBtn onClick={() => move(i, 1)} label="Déplacer à droite">→</IconBtn>
              </div>
              <IconBtn onClick={() => setIds((p) => p.filter((x) => x !== id))} label="Retirer">✕</IconBtn>
            </div>
          </div>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <div key={`b${i}`} className="grid aspect-video animate-pulse place-items-center rounded-xl border border-rule bg-bg-2 text-xs text-muted">Envoi…</div>
        ))}
        <button type="button" onClick={() => inputRef.current?.click()} className="grid aspect-video place-items-center rounded-xl border border-dashed border-rule text-sm text-muted transition hover:border-ink hover:text-ink">
          + Ajouter des images
        </button>
      </div>
      <p className={`mt-2 text-xs ${error ? "text-red-600" : "text-muted"}`}>
        {error ?? "Captures d'écran du projet. Elles sont compressées automatiquement. Survolez une image pour la déplacer ou la retirer."}
      </p>
      {ids.length > 0 && (
        <button type="button" onClick={() => setIds([])} className={`${btn.ghost} mt-3 text-xs`}>Vider la galerie</button>
      )}
    </div>
  );
}

function IconBtn({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-7 place-items-center rounded-full bg-white/90 text-xs font-bold text-black hover:bg-white">
      {children}
    </button>
  );
}
