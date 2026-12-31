import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { splitList } from "@/lib/utils";
import { Badge, PageHeader, btn } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/buttons";
import { deleteProject, toggleProject } from "../../actions";

export default async function ProjectsAdmin() {
  const projects = await prisma.project.findMany({
    orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    include: { _count: { select: { images: true } } },
  });

  return (
    <>
      <PageHeader
        title="Projets"
        description="Ajoutez vos réalisations avec images, liens GitHub et démo. L'ordre ici est celui du site."
        actions={<Link href="/admin/projets/nouveau" className={btn.primary}>+ Nouveau projet</Link>}
      />

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-rule p-12 text-center">
          <p className="text-ink-2">Aucun projet pour le moment.</p>
          <Link href="/admin/projets/nouveau" className={`${btn.primary} mt-4`}>Créer le premier projet</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {projects.map((p) => (
            <li key={p.id} className="flex flex-col gap-4 rounded-2xl border border-rule bg-card/70 p-4 sm:flex-row sm:items-center">
              <Link href={`/admin/projets/${p.id}`} className="block aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-ink sm:w-40">
                {p.coverId ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/media/${p.coverId}`} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="grid h-full place-items-center font-serif text-2xl italic text-bg">{p.title.charAt(0)}</span>
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/projets/${p.id}`} className="font-semibold hover:underline">{p.title}</Link>
                  {p.featured && <Badge tone="accent">À la une</Badge>}
                  <Badge tone={p.published ? "green" : "neutral"}>{p.published ? "Publié" : "Brouillon"}</Badge>
                </div>
                <p className="mt-1 truncate text-sm text-ink-2">{p.summary}</p>
                <p className="mt-1.5 text-xs text-muted">
                  {p.year} · {splitList(p.techs).length} techno · {p._count.images} image{p._count.images > 1 ? "s" : ""} · ordre {p.order}
                  {p.githubUrl && " · GitHub"}{p.liveUrl && " · Démo"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <form action={toggleProject}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="field" value="published" />
                  <button type="submit" className={btn.ghost}>{p.published ? "Dépublier" : "Publier"}</button>
                </form>
                <Link href={`/admin/projets/${p.id}`} className={btn.ghost}>Modifier</Link>
                <ConfirmButton action={deleteProject} fields={{ id: p.id }} message={`Supprimer « ${p.title} » et ses images ?`}>Supprimer</ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
