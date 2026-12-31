"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { uploadFile } from "./upload";
import { btn } from "./ui";

/** Sélection d'un fichier unique (photo, couverture, CV). L'identifiant est envoyé avec le formulaire. */
export function MediaPicker({
  name,
  label,
  defaultId,
  accept = "image/*",
  kind = "image",
  aspect = "aspect-video",
  hint,
  forcedId,
  onUploaded,
}: {
  name: string;
  label: string;
  defaultId?: string | null;
  accept?: string;
  kind?: "image" | "file";
  aspect?: string;
  hint?: string;
  /** Fichier choisi depuis l'extérieur (ex. image générée à partir d'un PDF). */
  forcedId?: { id: string; filename?: string } | null;
  /** Appelé après un envoi réussi, avec le fichier d'origine. */
  onUploaded?: (media: { id: string; filename: string }, file: File) => void;
}) {
  const [id, setId] = useState<string | null>(defaultId ?? null);
  const [filename, setFilename] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!forcedId) return;
    setId(forcedId.id);
    setFilename(forcedId.filename ?? null);
    setError(null);
  }, [forcedId]);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setProgress(0);
    setError(null);
    try {
      const res = await uploadFile(file, setProgress);
      setId(res.id);
      setFilename(res.filename);
      onUploaded?.(res, file);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Échec de l'envoi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-ink-2">{label}</span>
      <input type="hidden" name={name} value={id ?? ""} />
      <input ref={inputRef} type="file" accept={accept} onChange={onChange} className="hidden" />

      {kind === "image" ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn("group relative w-full overflow-hidden rounded-xl border border-dashed border-rule bg-bg-2/60 transition hover:border-ink", aspect)}
        >
          {id ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/media/${id}`} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-sm text-muted">Cliquer pour choisir une image</span>
          )}
          {id && (
            <span className="absolute inset-0 grid place-items-center bg-black/50 text-sm font-medium text-white opacity-0 transition group-hover:opacity-100">
              Remplacer l&apos;image
            </span>
          )}
          {busy && <span className="absolute inset-0 grid place-items-center bg-bg/80 text-sm">Envoi en cours… {progress > 0 && progress < 100 ? `${progress} %` : ""}</span>}
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-rule bg-bg-2/60 p-4">
          <span className="min-w-0 flex-1 text-sm text-ink-2 [overflow-wrap:anywhere]">
            {busy ? `Envoi en cours…${progress > 0 && progress < 100 ? ` ${progress} %` : ""}` : id ? (filename ?? "Fichier enregistré") : "Aucun fichier"}
          </span>
          {id && !busy && (
            <a href={`/api/media/${id}`} target="_blank" rel="noreferrer" className="text-sm font-medium text-accent-ink underline">
              Ouvrir
            </a>
          )}
          <button type="button" onClick={() => inputRef.current?.click()} className={cn(btn.ghost, "ml-auto")}>
            {id ? "Remplacer" : "Choisir un fichier"}
          </button>
        </div>
      )}

      <div className="mt-1.5 flex items-center justify-between gap-3">
        <span className={cn("text-xs", error ? "text-red-600" : "text-muted")}>{error ?? hint}</span>
        {id && !busy && (
          <button type="button" onClick={() => { setId(null); setFilename(null); }} className="text-xs font-medium text-red-600 hover:underline">
            Retirer
          </button>
        )}
      </div>
    </div>
  );
}
