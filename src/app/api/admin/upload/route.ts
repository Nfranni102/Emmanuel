import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Envoi de fichiers pour l'admin.
 * Vercel refuse les requêtes de plus de 4,5 Mo : les gros fichiers (PDF de certificats, CV…)
 * arrivent donc en plusieurs morceaux de 3 Mo, stockés temporairement puis réassemblés au dernier morceau.
 * Les morceaux abandonnés sont supprimés par « Nettoyer les fichiers » (tableau de bord).
 */
const MAX_SIZE = 20 * 1024 * 1024; // 20 Mo par fichier
const MAX_CHUNK = 4 * 1024 * 1024; // un morceau reste sous la limite de Vercel
const MAX_CHUNKS = 10;
const CHUNK_TYPE = "application/x-upload-chunk";
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "application/pdf"]);

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  // Le middleware filtre déjà, on revérifie ici (le compte doit exister).
  if (!(await getSession())) return fail(401, "Non autorisé");

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, "Aucun fichier reçu");

  const uploadId = String(form.get("uploadId") ?? "");
  // Envoi en un seul morceau.
  if (!uploadId) {
    if (!ALLOWED.has(file.type)) return fail(415, "Format non pris en charge (JPG, PNG, WebP, GIF, AVIF ou PDF)");
    if (file.size > MAX_CHUNK) return fail(413, "Morceau trop lourd");
    return save(file.name, file.type, new Uint8Array(await file.arrayBuffer()));
  }

  // Envoi en plusieurs morceaux.
  const index = Number(form.get("index"));
  const total = Number(form.get("total"));
  const size = Number(form.get("size"));
  const type = String(form.get("type") ?? "");
  const name = String(form.get("name") ?? "fichier").slice(0, 200);
  if (!/^[a-z0-9]{16,40}$/.test(uploadId)) return fail(400, "Envoi invalide");
  if (!Number.isInteger(total) || total < 2 || total > MAX_CHUNKS || !Number.isInteger(index) || index < 0 || index >= total) return fail(400, "Envoi invalide");
  if (!ALLOWED.has(type)) return fail(415, "Format non pris en charge (JPG, PNG, WebP, GIF, AVIF ou PDF)");
  if (!Number.isInteger(size) || size <= 0 || size > MAX_SIZE) return fail(413, "Fichier trop lourd (20 Mo maximum)");
  if (file.size > MAX_CHUNK) return fail(413, "Morceau trop lourd");

  await prisma.media.create({
    data: { filename: `${uploadId}:${index}`, mimeType: CHUNK_TYPE, size: file.size, data: Buffer.from(await file.arrayBuffer()) },
    select: { id: true },
  });
  if (index < total - 1) return NextResponse.json({ partial: true });

  // Dernier morceau : réassemblage dans l'ordre, puis suppression des morceaux.
  const names = Array.from({ length: total }, (_, i) => `${uploadId}:${i}`);
  const chunks = await prisma.media.findMany({ where: { mimeType: CHUNK_TYPE, filename: { in: names } } });
  const cleanup = () => prisma.media.deleteMany({ where: { id: { in: chunks.map((c) => c.id) } } });
  const ordered = names.map((n) => chunks.find((c) => c.filename === n));
  if (ordered.some((c) => !c)) {
    await cleanup();
    return fail(400, "Envoi incomplet, réessayez.");
  }
  const data = new Uint8Array(new ArrayBuffer(ordered.reduce((n, c) => n + c!.data.length, 0)));
  let offset = 0;
  for (const c of ordered) {
    data.set(c!.data, offset);
    offset += c!.data.length;
  }
  await cleanup();
  if (data.length !== size) return fail(400, "Envoi incomplet, réessayez.");
  return save(name, type, data);
}

async function save(filename: string, mimeType: string, data: Uint8Array<ArrayBuffer>) {
  const media = await prisma.media.create({
    data: { filename: filename || "fichier", mimeType, size: data.length, data },
    select: { id: true, filename: true },
  });
  return NextResponse.json({ id: media.id, filename: media.filename, url: `/api/media/${media.id}` });
}
