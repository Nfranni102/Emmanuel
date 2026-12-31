"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2, "Votre nom est trop court").max(120),
  email: z.string().trim().email("Adresse e-mail invalide").max(200),
  subject: z.string().trim().max(200).optional().default(""),
  body: z.string().trim().min(10, "Votre message est un peu court (10 caractères minimum)").max(5000),
});

export type ContactState = { ok: boolean; message: string } | null;

export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Pot de miel anti-spam : champ invisible que seuls les robots remplissent.
  if (formData.get("website")) return { ok: true, message: "Merci, votre message a bien été envoyé." };

  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject") ?? "",
    body: formData.get("body"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Formulaire invalide" };

  await prisma.message.create({ data: parsed.data });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Merci, votre message a bien été envoyé. Je vous réponds rapidement." };
}
