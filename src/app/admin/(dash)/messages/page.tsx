import { prisma } from "@/lib/prisma";
import { Badge, PageHeader, btn } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/buttons";
import { deleteMessage, toggleMessageRead } from "../../actions";

export default async function MessagesAdmin() {
  const messages = await prisma.message.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title="Messages" description="Les messages envoyés depuis le formulaire de contact du site." />
      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-rule p-12 text-center text-ink-2">Aucun message pour le moment.</div>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-2xl border p-5 ${m.read ? "border-rule bg-card/40" : "border-accent/40 bg-card"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {m.name} {!m.read && <Badge tone="accent">Nouveau</Badge>}
                  </p>
                  <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject || "Votre message"))}`} className="text-sm text-accent-ink hover:underline">{m.email}</a>
                </div>
                <time className="text-xs text-muted">{m.createdAt.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}</time>
              </div>
              {m.subject && <p className="mt-3 text-sm font-medium">{m.subject}</p>}
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-2">{m.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject || "Votre message"))}`} className={btn.primary}>Répondre</a>
                <form action={toggleMessageRead}>
                  <input type="hidden" name="id" value={m.id} />
                  <button type="submit" className={btn.ghost}>{m.read ? "Marquer non lu" : "Marquer lu"}</button>
                </form>
                <ConfirmButton action={deleteMessage} fields={{ id: m.id }} message="Supprimer ce message ?">Supprimer</ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
