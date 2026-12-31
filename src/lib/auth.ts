import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_DURATION_S, signSession, verifySession } from "./session";
import { prisma } from "./prisma";

export async function getSession() {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  // Le compte doit toujours exister (un admin supprimé perd l'accès immédiatement).
  const admin = await prisma.admin.findUnique({ where: { id: session.sub }, select: { id: true, email: true } });
  return admin;
}

/** À appeler au début de chaque action serveur d'administration. */
export async function requireAdmin() {
  const admin = await getSession();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function createSession(admin: { id: string; email: string }) {
  const token = await signSession({ sub: admin.id, email: admin.email });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_S,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
