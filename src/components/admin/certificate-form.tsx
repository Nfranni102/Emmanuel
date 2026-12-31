"use client";
import { useEffect, useRef, useState } from "react";
import type { Certificate } from "@prisma/client";
import { saveCertificate } from "@/app/admin/actions";
import { Input, Toggle, btn } from "./ui";
import { MediaPicker } from "./media-picker";
import { FormMessage } from "./form-message";
import { useFormAction } from "./use-form-action";
import { uploadFile } from "./upload";
import { guessFields, readPdf, type CertificateFields } from "./certificate-reader";

const FIELD_LABELS: Record<keyof CertificateFields, string> = {
  title: "intitulé",
  issuer: "organisme",
  date: "date",
  credentialId: "identifiant",
  credentialUrl: "lien",
  skills: "compétences",
};

type Reading = { tone: "busy" | "ok" | "warn"; text: string } | null;

export function CertificateForm({ cert }: { cert?: Certificate }) {
  const { state, onSubmit, pending } = useFormAction(saveCertificate);
  const formRef = useRef<HTMLFormElement>(null);
  const [resetKey, setResetKey] = useState(0);
  const [forcedImage, setForcedImage] = useState<{ id: string; filename?: string } | null>(null);
  const [reading, setReading] = useState<Reading>(null);

  // Formulaire d'ajout : une fois le certificat créé, on le vide en gardant le message de confirmation.
  useEffect(() => {
    if (!cert && state?.ok) {
      formRef.current?.reset();
      setResetKey((k) => k + 1);
      setForcedImage(null);
      setReading(null);
    }
  }, [state, cert]);

  /** Remplit les champs encore vides ; renvoie les noms des champs remplis. */
  function fill(fields: Partial<CertificateFields>) {
    const form = formRef.current;
    if (!form) return [];
    const filled: string[] = [];
    for (const [name, value] of Object.entries(fields) as [keyof CertificateFields, string][]) {
      const input = form.elements.namedItem(name);
      if (!(input instanceof HTMLInputElement) || !value || input.value.trim()) continue;
      input.value = value;
      input.classList.add("autofilled");
      setTimeout(() => input.classList.remove("autofilled"), 2500);
      filled.push(FIELD_LABELS[name]);
    }
    return filled;
  }

  /** PDF choisi : image de la 1re page + lecture des informations (IA, sinon texte du PDF). */
  async function onPdf(media: { id: string }, file: File) {
    setReading({ tone: "busy", text: "Lecture du certificat…" });
    let text = "";
    let imageDone = false;
    try {
      const pdf = await readPdf(file);
      text = pdf.text;
      const imageInput = formRef.current?.elements.namedItem("imageId");
      if (pdf.image && imageInput instanceof HTMLInputElement && !imageInput.value) {
        setReading({ tone: "busy", text: "Création de l'image du certificat…" });
        const up = await uploadFile(pdf.image);
        setForcedImage({ id: up.id, filename: up.filename });
        imageDone = true;
      }
    } catch {
      // PDF illisible dans le navigateur : on tente quand même la lecture par IA.
    }

    setReading({ tone: "busy", text: "Lecture des informations…" });
    let filled: string[] = [];
    let viaAi = false;
    let notCertificate = false;
    try {
      const res = await fetch("/api/admin/certificate-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaId: media.id }),
      });
      if (res.ok) {
        const json = await res.json();
        filled = fill(json.fields ?? {});
        viaAi = true;
        notCertificate = json.isCertificate === false;
      }
    } catch {}
    if (!viaAi && text) filled = fill(guessFields(text));

    const parts = [
      imageDone && "image créée à partir de la 1re page",
      filled.length > 0 && `${filled.join(", ")} rempli${filled.length > 1 ? "s" : ""}${viaAi ? "" : " à partir du texte du PDF"}`,
    ].filter(Boolean);
    if (notCertificate) setReading({ tone: "warn", text: "Ce document ne ressemble pas à un certificat : vérifiez les champs." });
    else if (parts.length) setReading({ tone: "ok", text: `✓ ${parts.join(" · ")}. Vérifiez puis complétez le reste.` });
    else setReading({ tone: "warn", text: "Aucune information trouvée automatiquement : remplissez les champs à la main." });
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="grid gap-6 lg:grid-cols-[17rem_1fr]"
    >
      {cert && <input type="hidden" name="id" value={cert.id} />}
      <div key={resetKey} className="grid min-w-0 content-start gap-4">
        <MediaPicker name="fileId" label="PDF du certificat" defaultId={cert?.fileId} accept="application/pdf" kind="file" hint="Remplit le formulaire et crée l'image automatiquement." onUploaded={onPdf} />
        {reading && (
          <p
            role="status"
            className={
              reading.tone === "busy"
                ? "flex items-center gap-2 rounded-xl bg-bg-2 px-3 py-2.5 text-sm font-medium text-ink"
                : reading.tone === "ok"
                  ? "rounded-xl bg-green-50 px-3 py-2.5 text-sm font-medium text-green-800 dark:bg-green-950/40 dark:text-green-300"
                  : "rounded-xl bg-accent-soft px-3 py-2.5 text-sm font-medium text-ink"
            }
          >
            {reading.tone === "busy" && <span aria-hidden className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-ink/25 border-t-ink" />}
            {reading.text}
          </p>
        )}
        <MediaPicker name="imageId" label="Image du certificat" defaultId={cert?.imageId} forcedId={forcedImage} aspect="aspect-[4/3]" hint="Affichée sur le site. Créée depuis le PDF, ou envoyez une capture (JPG, PNG)." />
      </div>
      <div className="grid min-w-0 content-start gap-4 sm:grid-cols-2">
        <Input label="Intitulé" name="title" required defaultValue={cert?.title} placeholder="Ex. : Développeur Web Fullstack" className="sm:col-span-2" />
        <Input label="Organisme" name="issuer" required defaultValue={cert?.issuer} placeholder="Ex. : GoMyCode, Coursera…" />
        <Input label="Date d'obtention" name="date" defaultValue={cert?.date} placeholder="Ex. : Mars 2026" />
        <Input label="Identifiant du certificat" name="credentialId" defaultValue={cert?.credentialId} placeholder="Ex. : ABC-123-XYZ" />
        <Input label="Lien de vérification" name="credentialUrl" type="url" defaultValue={cert?.credentialUrl} placeholder="https://…" />
        <Input label="Compétences validées" name="skills" defaultValue={cert?.skills} placeholder="Ex. : React, Node.js, MongoDB" hint="Séparées par des virgules. Affichées avec leur logo." className="sm:col-span-2" />
        <div className="grid grid-cols-[1fr_6rem] items-end gap-4 sm:col-span-2">
          <Toggle label="Afficher sur le site" name="published" defaultChecked={cert?.published ?? true} />
          <Input label="Ordre" name="order" type="number" defaultValue={cert?.order ?? 0} />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-4 sm:col-span-2">
          <FormMessage state={state} />
          <button type="submit" disabled={pending} className={btn.primary}>
            {pending ? "Enregistrement…" : cert ? "Enregistrer" : "Ajouter le certificat"}
          </button>
        </div>
      </div>
    </form>
  );
}
