"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Github } from "@/components/icons";
import { TechChip, TechIcon } from "@/components/tech-icon";
import { cn, displayUrl, pad, splitList } from "@/lib/utils";
import { BrowserFrame } from "./browser-frame";
import { ProjectCover } from "./project-cover";

export type ProjectCard = {
  id: string;
  slug: string;
  title: string;
  year: string;
  context: string;
  role: string;
  summary: string;
  techs: string;
  githubUrl: string;
  liveUrl: string;
  coverId: string | null;
  featured: boolean;
};

export function ProjectsGrid({ projects }: { projects: ProjectCard[] }) {
  const allTechs = useMemo(() => {
    const count = new Map<string, number>();
    projects.forEach((p) => splitList(p.techs).forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 10);
  }, [projects]);
  const [filter, setFilter] = useState<string | null>(null);
  const list = filter ? projects.filter((p) => splitList(p.techs).includes(filter)) : projects;

  if (!projects.length) {
    return <div className="rounded-2xl border border-dashed border-rule p-14 text-center text-ink-2">Les projets arrivent bientôt.</div>;
  }

  return (
    <div>
      {projects.length > 1 && allTechs.length > 1 && (
        <div data-reveal className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="toolbar" aria-label="Filtrer les projets par technologie">
          <Chip active={!filter} onClick={() => setFilter(null)}>Tous · {projects.length}</Chip>
          {allTechs.map((t) => (
            <Chip key={t} active={filter === t} onClick={() => setFilter(filter === t ? null : t)}>
              <TechIcon name={t} size={14} mono={filter === t} /> {t}
            </Chip>
          ))}
        </div>
      )}

      <div data-reveal className="stagger grid gap-6 md:grid-cols-2" style={{ ["--step" as string]: "120ms" }}>
        {list.map((p, i) => {
          const big = i === 0 && list.length !== 2;
          const n = projects.indexOf(p) + 1;
          const techs = splitList(p.techs);
          const url = p.liveUrl ? displayUrl(p.liveUrl) : `${p.slug}.app`;
          return (
            <article
              key={p.id}
              style={{ ["--i" as string]: i }}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-2xl border border-rule bg-card transition-[border-color,box-shadow] duration-500 hover:border-ink/30 hover:shadow-[0_30px_60px_-40px_rgba(22,18,15,0.45)]",
                big && "md:col-span-2 md:grid md:grid-cols-12",
              )}
            >
              {/* Aperçu dans un cadre navigateur */}
              <Link href={`/projets/${p.slug}`} tabIndex={-1} aria-hidden className={cn("relative block overflow-hidden bg-bg-2 p-4 sm:p-6", big && "md:col-span-7 md:p-8")}>
                <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-accent/20 blur-3xl transition-transform duration-700 group-hover:scale-125" />
                <BrowserFrame url={url} className="shine relative transition-[translate,rotate] duration-700 ease-[var(--ease-expo)] group-hover:-translate-y-1.5 group-hover:-rotate-[0.6deg] [&_img]:transition-transform [&_img]:duration-[1.2s] [&_img]:ease-[var(--ease-expo)] group-hover:[&_img]:scale-[1.05]">
                  <ProjectCover coverId={p.coverId} title={p.title} index={n - 1} />
                </BrowserFrame>
              </Link>

              <div className={cn("flex flex-1 flex-col p-6 md:p-7", big && "md:col-span-5 md:justify-center md:p-10")}>
                <div className="flex items-center justify-between gap-3 font-mono text-xs font-semibold">
                  <span className="text-accent-ink">{pad(n)} / {p.year}</span>
                  {p.featured && <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-accent-ink">★ À la une</span>}
                </div>
                <h3 className={cn("mt-4 font-display font-semibold uppercase leading-[1] tracking-tight display-tight", big ? "text-2xl md:text-[2rem]" : "text-2xl")}>
                  <Link href={`/projets/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">{p.title}</Link>
                </h3>
                {p.context && <p className="mt-2 font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted">{p.context}</p>}
                <p className="mt-4 text-[15px] leading-relaxed text-ink-2">{p.summary}</p>

                {techs.length > 0 && (
                  <div className="mt-6">
                    <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Stack</p>
                    <ul className="flex flex-wrap gap-1.5">
                      {techs.map((t) => <li key={t}><TechChip name={t} size="sm" /></li>)}
                    </ul>
                  </div>
                )}

                <div className="relative z-10 mt-7 flex flex-wrap items-center gap-2.5 pt-1 md:mt-auto md:pt-7">
                  <Link href={`/projets/${p.slug}`} className="inline-flex items-center gap-2 rounded-full bg-ink px-4.5 py-2.5 text-sm font-semibold text-bg transition group-hover:bg-accent group-hover:text-white">
                    Étude de cas <ArrowUpRight width={15} height={15} className="transition-transform duration-500 group-hover:rotate-45" />
                  </Link>
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-rule px-4 py-2.5 text-sm font-semibold transition hover:border-ink">
                      Démo ↗
                    </a>
                  )}
                  {p.githubUrl && (
                    <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-rule px-4 py-2.5 text-sm font-semibold transition hover:border-ink">
                      <Github width={15} height={15} /> Code
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition",
        active ? "border-ink bg-ink text-bg" : "border-rule bg-card text-ink hover:border-ink",
      )}
    >
      {children}
    </button>
  );
}
