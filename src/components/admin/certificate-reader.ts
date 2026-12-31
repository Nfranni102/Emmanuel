/** Lecture des PDF de certificats dans le navigateur : image de la 1re page + texte, et pré-remplissage simple. */

export type CertificateFields = {
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  credentialUrl: string;
  skills: string;
};

/** Rend la première page du PDF en image WebP et récupère son texte. */
export async function readPdf(file: File): Promise<{ text: string; image: File | null }> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const doc = await task.promise;
  try {
    let text = "";
    for (let n = 1; n <= Math.min(doc.numPages, 3); n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      let line = "";
      for (const item of content.items) {
        if (!("str" in item)) continue;
        line += item.str;
        if (item.hasEOL) {
          text += line.trim() + "\n";
          line = "";
        } else line += " ";
      }
      text += line.trim() + "\n";
    }

    let image: File | null = null;
    try {
      const page = await doc.getPage(1);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(3, 1800 / Math.max(base.width, base.height)) });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await page.render({ canvas, viewport, background: "#ffffff" }).promise;
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", 0.9));
      if (blob) image = new File([blob], file.name.replace(/\.pdf$/i, "") + ".webp", { type: blob.type || "image/webp" });
    } catch {
      image = null;
    }
    return { text: text.replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim(), image };
  } finally {
    await task.destroy();
  }
}

const MONTHS: Record<string, string> = {
  janvier: "Janvier", fevrier: "Février", février: "Février", mars: "Mars", avril: "Avril", mai: "Mai", juin: "Juin",
  juillet: "Juillet", aout: "Août", août: "Août", septembre: "Septembre", octobre: "Octobre", novembre: "Novembre", decembre: "Décembre", décembre: "Décembre",
  january: "Janvier", february: "Février", march: "Mars", april: "Avril", may: "Mai", june: "Juin", july: "Juillet",
  august: "Août", september: "Septembre", october: "Octobre", november: "Novembre", december: "Décembre",
};
const MONTH_BY_NUMBER = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

/** Pré-remplissage sans IA, à partir du texte du PDF (titre entre guillemets, date, numéro, lien). */
export function guessFields(text: string): Partial<CertificateFields> {
  const out: Partial<CertificateFields> = {};
  const flat = text.replace(/\s+/g, " ");

  const quoted = flat.match(/["“«]\s*([^"”»]{4,160}?)\s*["”»]/);
  const afterCourse = text.match(/(?:le cours|la formation|le programme|the course|course|programme)\s*:?\s*\n?\s*([^\n]{4,160})/i);
  if (quoted) out.title = quoted[1].trim();
  else if (afterCourse) out.title = afterCourse[1].replace(/^["“«]|["”»]$/g, "").trim();

  const months = Object.keys(MONTHS).join("|");
  const fr = flat.match(new RegExp(`(?:\\b(\\d{1,2})(?:er)?\\s+)?\\b(${months})\\b,?\\s+(?:\\d{1,2},?\\s+)?(\\d{4})`, "i"));
  const num = flat.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\b/);
  if (fr) out.date = `${MONTHS[fr[2].toLowerCase()]} ${fr[3]}`;
  else if (num && Number(num[2]) >= 1 && Number(num[2]) <= 12) out.date = `${MONTH_BY_NUMBER[Number(num[2]) - 1]} ${num[3]}`;

  const id = flat.match(/(?:N°|\bNo\.?(?=\s*[:#])|\bNuméro\b|\bNum\.|\bID\b|\bIdentifiant\b|\bCertificate\s+(?:No\.?|ID|Number)|\bCredential\s+ID)\s*(?:de\s+certificat|du\s+certificat|de\s+la\s+certification)?\s*[:#]?\s*((?=[A-Z0-9-]*\d)[A-Z0-9][A-Z0-9-]{5,})/i);
  if (id) out.credentialId = id[1];

  const url = flat.match(/https?:\/\/[^\s"'<>]+/i);
  if (url) out.credentialUrl = url[0].replace(/[.,;)]+$/, "");
  return out;
}
