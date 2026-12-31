/** Redimensionne une image côté navigateur (max 2000 px, WebP) pour des pages rapides et des envois légers. */
export async function optimizeImage(file: File, maxDim = 2000, quality = 0.85): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", quality));
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], name, { type: "image/webp" });
  } catch {
    return file;
  }
}

const MAX_SIZE = 20 * 1024 * 1024; // 20 Mo
const CHUNK = 3 * 1024 * 1024; // morceaux de 3 Mo (Vercel refuse les requêtes de plus de 4,5 Mo)

async function post(fd: FormData) {
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `Échec de l'envoi (${res.status})`);
  return json;
}

/** Envoie un fichier (les images sont d'abord optimisées). Au-delà de 3 Mo, l'envoi se fait en plusieurs morceaux. */
export async function uploadFile(file: File, onProgress?: (percent: number) => void): Promise<{ id: string; filename: string; url: string }> {
  const prepared = await optimizeImage(file);
  if (prepared.size > MAX_SIZE) {
    throw new Error(`Fichier trop lourd : ${(prepared.size / 1024 / 1024).toFixed(1)} Mo (20 Mo maximum). Compressez le PDF ou envoyez plutôt une image.`);
  }
  if (prepared.size <= CHUNK) {
    const fd = new FormData();
    fd.append("file", prepared);
    const res = await post(fd);
    onProgress?.(100);
    return res;
  }

  const total = Math.ceil(prepared.size / CHUNK);
  const uploadId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  let result: { id: string; filename: string; url: string } | null = null;
  for (let index = 0; index < total; index++) {
    const fd = new FormData();
    fd.append("file", prepared.slice(index * CHUNK, (index + 1) * CHUNK), "morceau");
    fd.append("uploadId", uploadId);
    fd.append("index", String(index));
    fd.append("total", String(total));
    fd.append("size", String(prepared.size));
    fd.append("type", prepared.type);
    fd.append("name", prepared.name);
    const res = await post(fd);
    onProgress?.(Math.round(((index + 1) / total) * 100));
    if (index === total - 1) result = res;
  }
  return result!;
}
