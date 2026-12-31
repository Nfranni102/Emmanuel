import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge, Card, PageHeader, btn } from "@/components/admin/ui";
import { cleanupMedia } from "../actions";

export default async function Dashboard() {
  const [projects, published, experiences, skills, messages, unread, latest, media, profile] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { published: true } }),
    prisma.experience.count(),
    prisma.skillGroup.count(),
    prisma.message.count(),
    prisma.message.count({ where: { read: false } }),
    prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.media.aggregate({ _count: true, _sum: { size: true } }),
    prisma.profile.findUnique({ where: { id: 1 }, select: { fullName: true, cvId: true, photoId: true, linkedin: true } }),
  ]);

  const todo = [
    !profile?.cvId && { label: "Ajouter votre CV en PDF (bouton de téléchargement sur le site)", href: "/admin/profil" },
    !profile?.linkedin && { label: "Ajouter votre lien LinkedIn", href: "/admin/profil" },
    projects < 3 && { label: "Ajouter d'autres projets (3 au minimum, c'est idéal)", href: "/admin/projets/nouveau" },
  ].filter(Boolean) as { label: string; href: string }[];

  const stats = [
    { label: "Projets publiés", value: `${published}/${projects}`, href: "/admin/projets" },
    { label: "Expériences", value: experiences, href: "/admin/parcours" },
    { label: "Groupes de compétences", value: skills, href: "/admin/competences" },
    { label: "Messages non lus", value: `${unread}/${messages}`, href: "/admin/messages" },
  ];

  return (
    <>
      <PageHeader
        title={`Bonjour${profile ? `, ${profile.fullName.split(" ").pop()}` : ""}`}
        description="Voici l'état de votre portfolio. Chaque modification est visible immédiatement sur le site."
        actions={<Link href="/admin/projets/nouveau" className={btn.primary}>+ Nouveau projet</Link>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-rule bg-card/70 p-5 transition hover:border-ink">
            <p className="font-display text-4xl font-semibold display-tight">{s.value}</p>
            <p className="mt-1 text-sm text-ink-2">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card title="Derniers messages" className="lg:col-span-3" actions={<Link href="/admin/messages" className="text-sm text-accent-ink hover:underline">Tout voir</Link>}>
          {latest.length === 0 ? (
            <p className="text-sm text-muted">Aucun message pour le moment. Ils arriveront ici depuis le formulaire de contact.</p>
          ) : (
            <ul className="divide-y divide-rule">
              {latest.map((m) => (
                <li key={m.id} className="flex items-start gap-3 py-3">
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${m.read ? "bg-rule" : "bg-accent"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{m.name} <span className="font-normal text-muted">· {m.email}</span></p>
                    <p className="truncate text-sm text-ink-2">{m.subject || m.body}</p>
                  </div>
                  <time className="shrink-0 text-xs text-muted">{m.createdAt.toLocaleDateString("fr-FR")}</time>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card title="À faire">
            {todo.length === 0 ? (
              <p className="text-sm text-muted">Tout est en ordre. 🎉</p>
            ) : (
              <ul className="space-y-2">
                {todo.map((t) => (
                  <li key={t.label}>
                    <Link href={t.href} className="flex items-start gap-2 text-sm text-ink-2 hover:text-ink">
                      <span className="text-accent">→</span> {t.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Stockage" description="Images et fichiers enregistrés en base.">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm">{media._count} fichier{media._count > 1 ? "s" : ""}</p>
                <p className="text-xs text-muted">{((media._sum.size ?? 0) / 1024 / 1024).toFixed(1)} Mo</p>
              </div>
              <form action={cleanupMedia}>
                <button type="submit" className={btn.ghost} title="Supprime les fichiers envoyés mais jamais utilisés">Nettoyer</button>
              </form>
            </div>
          </Card>
          <Card title="Statut">
            <div className="flex flex-wrap gap-2">
              <Badge tone={profile?.photoId ? "green" : "neutral"}>{profile?.photoId ? "Photo ✓" : "Pas de photo"}</Badge>
              <Badge tone={profile?.cvId ? "green" : "neutral"}>{profile?.cvId ? "CV ✓" : "Pas de CV"}</Badge>
              <Badge tone="accent">{published} projet{published > 1 ? "s" : ""} en ligne</Badge>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
