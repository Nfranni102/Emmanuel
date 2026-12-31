import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectBySlug, getPublishedProjects } from "@/lib/data";
import { displayUrl, pad, splitList } from "@/lib/utils";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "@/components/icons";
import { ProjectCover } from "@/components/site/project-cover";
import { BrowserFrame } from "@/components/site/browser-frame";
import { TechChip } from "@/components/tech-icon";
import { RichText } from "@/components/site/rich-text";
import { Gallery } from "@/components/site/gallery";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: { title: project.title, description: project.summary, images: project.coverId ? [`/api/media/${project.coverId}`] : undefined },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProjectBySlug(slug), getPublishedProjects()]);
  if (!project) notFound();

  const index = all.findIndex((p) => p.id === project.id);
  const next = all.length > 1 ? all[(index + 1) % all.length] : null;
  const techs = splitList(project.techs);

  const meta = [
    { label: "Année", value: project.year },
    project.context && { label: "Contexte", value: project.context },
    project.role && { label: "Rôle", value: project.role },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <article className="pt-28 md:pt-32">
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        <Link href="/#projets" className="group inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink-2 hover:text-ink">
          <ArrowLeft width={14} height={14} className="transition-transform group-hover:-translate-x-1" /> Tous les projets
        </Link>

        <header className="mt-8 grid gap-10 border-b border-rule pb-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p data-reveal className="font-mono text-xs font-semibold text-accent-ink">Projet {pad(index + 1)} — {project.year}</p>
            <h1 data-reveal style={{ ["--d" as string]: "80ms" }} className="mt-4 font-display text-[clamp(2.1rem,4.6vw,4.2rem)] font-semibold uppercase leading-[0.95] tracking-[-0.03em] display-tight">
              {project.title}
            </h1>
            <p data-reveal style={{ ["--d" as string]: "160ms" }} className="mt-6 max-w-2xl font-serif text-xl leading-snug text-ink-2 md:text-2xl">
              {project.summary}
            </p>
          </div>
          <aside data-reveal style={{ ["--d" as string]: "200ms" }} className="flex flex-col gap-6 lg:col-span-4 lg:pt-8">
            <dl className="divide-y divide-rule border-y border-rule">
              {meta.map((m) => (
                <div key={m.label} className="grid grid-cols-[6.5rem_1fr] gap-4 py-4">
                  <dt className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted">{m.label}</dt>
                  <dd className="text-[15px] font-medium">{m.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3">
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bg transition hover:bg-accent hover:text-white">
                  {displayUrl(project.liveUrl)} <ArrowUpRight width={16} height={16} className="transition-transform group-hover:rotate-45" />
                </a>
              )}
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold transition hover:border-ink">
                  <Github width={16} height={16} /> Code source
                </a>
              )}
            </div>
          </aside>
        </header>

        <div data-reveal className="group relative mt-12 overflow-hidden rounded-2xl bg-bg-2 p-4 sm:p-8 md:p-12">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/20 blur-3xl" />
          <BrowserFrame url={project.liveUrl ? displayUrl(project.liveUrl) : `${project.slug}.app`} aspect="aspect-[16/9]" className="relative mx-auto max-w-5xl">
            <ProjectCover coverId={project.coverId} title={project.title} index={index} />
          </BrowserFrame>
        </div>

        {techs.length > 0 && (
          <section className="grid gap-6 border-b border-rule py-14 lg:grid-cols-12">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-muted lg:col-span-3">
              <span className="text-accent-ink">§</span> Stack technique
            </p>
            <ul data-reveal className="flex flex-wrap gap-2.5 lg:col-span-9">
              {techs.map((t) => <li key={t}><TechChip name={t} /></li>)}
            </ul>
          </section>
        )}

        {project.description && (
          <div className="grid gap-10 py-16 lg:grid-cols-12">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-muted lg:col-span-3">
              <span className="text-accent-ink">§</span> Étude de cas
            </p>
            <div data-reveal className="lg:col-span-9">
              <RichText text={project.description} />
            </div>
          </div>
        )}

        {project.images.length > 0 && (
          <section className="pb-24">
            <p className="mb-8 font-mono text-xs font-medium uppercase tracking-[0.18em] text-muted"><span className="text-accent-ink">§</span> Galerie · {project.images.length} image{project.images.length > 1 ? "s" : ""}</p>
            <Gallery ids={project.images.map((i) => i.mediaId)} title={project.title} />
          </section>
        )}
      </div>

      {next && (
        <Link href={`/projets/${next.slug}`} className="group block border-t border-rule bg-bg-2/60">
          <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-5 py-14 md:px-10 md:py-20">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-muted">Projet suivant</p>
              <p className="mt-3 font-display text-[clamp(1.8rem,3.6vw,3.2rem)] font-semibold uppercase leading-[0.9] tracking-tight display-tight transition-colors group-hover:text-accent">
                {next.title}
              </p>
            </div>
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-ink text-bg transition-all duration-500 group-hover:bg-accent group-hover:text-white md:size-20">
              <ArrowRight className="size-6 transition-transform duration-500 group-hover:translate-x-1 md:size-8" />
            </span>
          </div>
        </Link>
      )}
      <div className="h-px" />
    </article>
  );
}
