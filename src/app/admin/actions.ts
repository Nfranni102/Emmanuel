"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSafeUrl, slugify } from "@/lib/utils";

export type FormState = { ok: boolean; message: string } | null;

function revalidateSite() {
  revalidatePath("/", "layout");
}

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const bool = (fd: FormData, key: string) => fd.get(key) === "on" || fd.get(key) === "true";
const int = (fd: FormData, key: string) => {
  const n = Number.parseInt(str(fd, key), 10);
  return Number.isFinite(n) ? n : 0;
};
const optId = (fd: FormData, key: string) => str(fd, key) || null;
const url = z.string().trim().max(500).refine(isSafeUrl, "Lien invalide (doit commencer par http:// ou https://)");

async function deleteMedia(ids: (string | null | undefined)[]) {
  const clean = ids.filter((x): x is string => !!x);
  if (clean.length) await prisma.media.deleteMany({ where: { id: { in: clean } } });
}

/* ───────────────────────── Authentification ───────────────────────── */

// Limitation simple des tentatives (par instance serveur).
const attempts = new Map<string, { count: number; until: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
let dummyHash: Promise<string> | null = null;

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.until > now && entry.count >= MAX_ATTEMPTS) {
    return { ok: false, message: "Trop de tentatives. Réessayez dans quelques minutes." };
  }

  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const admin = await prisma.admin.findUnique({ where: { email } });
  // Comparaison toujours effectuée pour ne pas révéler l'existence du compte par le temps de réponse.
  dummyHash ??= bcrypt.hash("mot-de-passe-factice", 12);
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? (await dummyHash));

  if (!admin || !valid) {
    const current = entry && entry.until > now ? entry : { count: 0, until: now + WINDOW_MS };
    attempts.set(ip, { count: current.count + 1, until: current.until });
    return { ok: false, message: "Identifiants incorrects." };
  }

  attempts.delete(ip);
  await createSession(admin);
  const next = str(fd, "next");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (next.length < 10) return { ok: false, message: "Le nouveau mot de passe doit contenir au moins 10 caractères." };
  if (next !== confirm) return { ok: false, message: "Les deux mots de passe ne correspondent pas." };
  const admin = await prisma.admin.findUnique({ where: { id: me.id } });
  if (!admin || !(await bcrypt.compare(current, admin.passwordHash))) {
    return { ok: false, message: "Mot de passe actuel incorrect." };
  }
  await prisma.admin.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  return { ok: true, message: "Mot de passe mis à jour." };
}

/* ───────────────────────── Profil ───────────────────────── */

const profileSchema = z.object({
  fullName: z.string().min(2).max(120),
  shortName: z.string().min(1).max(40),
  title: z.string().min(2).max(120),
  tagline: z.string().max(300),
  bio: z.string().max(1200),
  about: z.string().max(5000),
  email: z.string().email("E-mail invalide"),
  phone: z.string().max(40),
  phone2: z.string().max(40),
  location: z.string().max(120),
  github: url,
  linkedin: url,
  website: url,
  availabilityText: z.string().max(120),
  stats: z.string().max(1000),
  languages: z.string().max(1000),
  hobbies: z.string().max(500),
  marquee: z.string().max(1500),
  assistantNotes: z.string().max(4000, "Notes pour Epiphanie : 4000 caractères maximum"),
  githubExclude: z.string().max(2000, "Dépôts à masquer : 2000 caractères maximum"),
});

export async function saveProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = profileSchema.safeParse(Object.fromEntries(Object.keys(profileSchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, message: `${issue.path.join(".")} : ${issue.message}` };
  }

  const current = await prisma.profile.findUnique({ where: { id: 1 } });
  const photoId = optId(fd, "photoId");
  const cvId = optId(fd, "cvId");
  const data = { ...parsed.data, available: bool(fd, "available"), assistantEnabled: bool(fd, "assistantEnabled"), githubLab: bool(fd, "githubLab"), photoId, cvId };

  await prisma.profile.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  // Supprime les anciens fichiers remplacés.
  await deleteMedia([
    current?.photoId !== photoId ? current?.photoId : null,
    current?.cvId !== cvId ? current?.cvId : null,
  ]);
  revalidateSite();
  return { ok: true, message: "Profil enregistré." };
}

/* ───────────────────────── Projets ───────────────────────── */

const projectSchema = z.object({
  title: z.string().min(2, "Titre requis").max(160),
  slug: z.string().max(80),
  year: z.string().min(2, "Année requise").max(20),
  context: z.string().max(160),
  role: z.string().max(240),
  summary: z.string().min(10, "Résumé trop court").max(400),
  description: z.string().max(20000),
  techs: z.string().max(600),
  githubUrl: url,
  liveUrl: url,
});

export async function saveProject(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id") || null;
  const parsed = projectSchema.safeParse(Object.fromEntries(Object.keys(projectSchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Formulaire invalide" };

  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) return { ok: false, message: "Impossible de générer l'adresse (slug) du projet." };
  const clash = await prisma.project.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) return { ok: false, message: `L'adresse « ${slug} » est déjà utilisée par un autre projet.` };

  let gallery: string[] = [];
  try {
    const raw = JSON.parse(str(fd, "gallery") || "[]");
    if (Array.isArray(raw)) gallery = raw.filter((x): x is string => typeof x === "string").slice(0, 30);
  } catch {}

  const data = {
    ...parsed.data,
    slug,
    coverId: optId(fd, "coverId"),
    featured: bool(fd, "featured"),
    published: bool(fd, "published"),
    order: int(fd, "order"),
  };

  let projectId = id;
  if (id) {
    const before = await prisma.project.findUnique({ where: { id }, include: { images: true } });
    if (!before) return { ok: false, message: "Projet introuvable." };
    await prisma.$transaction([
      prisma.project.update({ where: { id }, data }),
      prisma.projectImage.deleteMany({ where: { projectId: id } }),
      prisma.projectImage.createMany({ data: gallery.map((mediaId, order) => ({ projectId: id, mediaId, order })) }),
    ]);
    await deleteMedia([
      before.coverId !== data.coverId ? before.coverId : null,
      ...before.images.map((i) => i.mediaId).filter((m) => !gallery.includes(m)),
    ]);
  } else {
    const created = await prisma.project.create({
      data: { ...data, images: { create: gallery.map((mediaId, order) => ({ mediaId, order })) } },
    });
    projectId = created.id;
  }

  revalidateSite();
  redirect(`/admin/projets/${projectId}?ok=1`);
}

export async function deleteProject(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const project = await prisma.project.findUnique({ where: { id }, include: { images: true } });
  if (!project) return;
  await prisma.project.delete({ where: { id } });
  await deleteMedia([project.coverId, ...project.images.map((i) => i.mediaId)]);
  revalidateSite();
  redirect("/admin/projets");
}

export async function toggleProject(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const field = str(fd, "field");
  if (field !== "published" && field !== "featured") return;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return;
  await prisma.project.update({ where: { id }, data: { [field]: !project[field] } });
  revalidateSite();
}

/* ───────────────────────── Expériences / Formations / Compétences ───────────────────────── */

export async function saveExperience(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const data = z
    .object({
      role: z.string().min(2).max(160),
      company: z.string().min(2).max(200),
      location: z.string().max(120),
      period: z.string().min(2).max(60),
      description: z.string().max(4000),
    })
    .parse({ role: str(fd, "role"), company: str(fd, "company"), location: str(fd, "location"), period: str(fd, "period"), description: str(fd, "description") });
  const payload = { ...data, order: int(fd, "order") };
  if (id) await prisma.experience.update({ where: { id }, data: payload });
  else await prisma.experience.create({ data: payload });
  revalidateSite();
}

export async function deleteExperience(fd: FormData) {
  await requireAdmin();
  await prisma.experience.delete({ where: { id: str(fd, "id") } });
  revalidateSite();
}

export async function saveEducation(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const data = z
    .object({
      degree: z.string().min(2).max(200),
      school: z.string().min(2).max(200),
      period: z.string().min(2).max(60),
      details: z.string().max(400),
    })
    .parse({ degree: str(fd, "degree"), school: str(fd, "school"), period: str(fd, "period"), details: str(fd, "details") });
  const upcoming = bool(fd, "upcoming");
  const payload = { ...data, current: bool(fd, "current") && !upcoming, upcoming, order: int(fd, "order") };
  if (id) await prisma.education.update({ where: { id }, data: payload });
  else await prisma.education.create({ data: payload });
  revalidateSite();
}

export async function deleteEducation(fd: FormData) {
  await requireAdmin();
  await prisma.education.delete({ where: { id: str(fd, "id") } });
  revalidateSite();
}

export async function saveSkillGroup(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const data = z
    .object({ name: z.string().min(2).max(80), items: z.string().min(1).max(1000), status: z.enum(["acquis", "en-cours", "a-venir"]) })
    .parse({ name: str(fd, "name"), items: str(fd, "items"), status: str(fd, "status") || "acquis" });
  const payload = { ...data, order: int(fd, "order") };
  if (id) await prisma.skillGroup.update({ where: { id }, data: payload });
  else await prisma.skillGroup.create({ data: payload });
  revalidateSite();
}

export async function deleteSkillGroup(fd: FormData) {
  await requireAdmin();
  await prisma.skillGroup.delete({ where: { id: str(fd, "id") } });
  revalidateSite();
}

/* ───────────────────────── Messages ───────────────────────── */

export async function toggleMessageRead(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const msg = await prisma.message.findUnique({ where: { id } });
  if (!msg) return;
  await prisma.message.update({ where: { id }, data: { read: !msg.read } });
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(fd: FormData) {
  await requireAdmin();
  await prisma.message.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/admin", "layout");
}

/* ───────────────────────── Certificats ───────────────────────── */

const certificateSchema = z.object({
  title: z.string().min(2, "Titre du certificat requis").max(200),
  issuer: z.string().min(2, "Organisme requis").max(160),
  date: z.string().max(60),
  credentialId: z.string().max(160),
  credentialUrl: url,
  skills: z.string().max(600),
});

export async function saveCertificate(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id") || null;
  const parsed = certificateSchema.safeParse(Object.fromEntries(Object.keys(certificateSchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Formulaire invalide" };

  const data = {
    ...parsed.data,
    imageId: optId(fd, "imageId"),
    fileId: optId(fd, "fileId"),
    order: int(fd, "order"),
    published: bool(fd, "published"),
  };
  if (id) {
    const before = await prisma.certificate.findUnique({ where: { id } });
    if (!before) return { ok: false, message: "Certificat introuvable." };
    await prisma.certificate.update({ where: { id }, data });
    await deleteMedia([
      before.imageId !== data.imageId ? before.imageId : null,
      before.fileId !== data.fileId ? before.fileId : null,
    ]);
  } else {
    await prisma.certificate.create({ data });
  }
  revalidateSite();
  revalidatePath("/admin/certificats");
  return { ok: true, message: id ? "Certificat enregistré." : "Certificat ajouté." };
}

export async function deleteCertificate(fd: FormData) {
  await requireAdmin();
  const cert = await prisma.certificate.findUnique({ where: { id: str(fd, "id") } });
  if (!cert) return;
  await prisma.certificate.delete({ where: { id: cert.id } });
  await deleteMedia([cert.imageId, cert.fileId]);
  revalidateSite();
  revalidatePath("/admin/certificats");
}

/* ───────────────────────── Maintenance ───────────────────────── */

/** Supprime les fichiers envoyés mais jamais rattachés (formulaire abandonné), plus vieux d'une heure. */
export async function cleanupMedia(): Promise<void> {
  await requireAdmin();
  const [profile, projects, images, certificates] = await Promise.all([
    prisma.profile.findUnique({ where: { id: 1 }, select: { photoId: true, cvId: true } }),
    prisma.project.findMany({ select: { coverId: true } }),
    prisma.projectImage.findMany({ select: { mediaId: true } }),
    prisma.certificate.findMany({ select: { imageId: true, fileId: true } }),
  ]);
  const used = new Set(
    [profile?.photoId, profile?.cvId, ...projects.map((p) => p.coverId), ...images.map((i) => i.mediaId), ...certificates.flatMap((c) => [c.imageId, c.fileId])].filter(
      (x): x is string => !!x,
    ),
  );
  await prisma.media.deleteMany({
    where: { id: { notIn: [...used] }, createdAt: { lt: new Date(Date.now() - 60 * 60 * 1000) } },
  });
  revalidatePath("/admin");
}
