"use client";
import { useMemo, useState } from "react";
import { ArrowUpRight, Github } from "@/components/icons";
import { TechIcon } from "@/components/tech-icon";
import { cn } from "@/lib/utils";
import type { Lab, LabRepo } from "@/lib/github";

const LANG_COLOR: Record<string, string> = {
  HTML: "#e34c26", CSS: "#663399", JavaScript: "#e9c21b", TypeScript: "#3178c6", Python: "#3572a5", Shell: "#4eaa25",
  SCSS: "#c6538c", Vue: "#41b883", Dockerfile: "#384d54", Java: "#b07219", PHP: "#4f5d95",
};
const FALLBACK: Record<string, string> = {
  Checkpoint: "Checkpoint du bootcamp : l'exercice de fin de module, à rendre et à faire évaluer.",
  Atelier: "Atelier pratique réalisé en session de formation.",
  Correction: "Correction d'un atelier, refaite et poussée pour garder la bonne solution.",
  Exercice: "Exercice réalisé pendant ma formation.",
  Projet: "Projet personnel.",
};
type Filter = "tout" | "exercice" | "projet";

function ago(iso: string) {
  const days = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000));
  if (days === 0) return "aujourd'hui";
  if (days === 1) return "hier";
  if (days < 30) return `il y a ${days} j`;
  if (days < 365) return `il y a ${Math.round(days / 30)} mois`;
  return `il y a ${Math.round(days / 365)} an${days >= 730 ? "s" : ""}`;
}

export function GithubLab({ lab }: { lab: Lab }) {
  const [filter, setFilter] = useState<Filter>("tout");
  const ex = lab.repos.filter((r) => r.kind === "exercice").length;
  const pr = lab.repos.length - ex;
  const shown = useMemo(() => lab.repos.filter((r) => filter === "tout" || r.kind === filter), [lab.repos, filter]);
  const total = lab.activity.reduce((a, b) => a + b, 0);
  const langTotal = lab.languages.reduce((a, l) => a + l.count, 0);

  const tabs: { id: Filter; label: string; n: number }[] = [
    { id: "tout", label: "Tout", n: lab.repos.length },
    { id: "exercice", label: "Exercices de formation", n: ex },
    { id: "projet", label: "Projets perso", n: pr },
  ];

  return (
    <div>
      {/* Tableau de bord */}
      <div data-reveal className="grid gap-6 rounded-2xl border border-rule bg-card p-5 md:p-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10">
        <div>
          <a href={lab.profileUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-ink text-bg transition-transform duration-500 group-hover:rotate-[-10deg]">
              <Github width={20} height={20} />
            </span>
            <span>
              <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-2">GitHub · synchronisé</span>
              <span className="link-u text-lg font-semibold text-ink">@{lab.user}</span>
            </span>
          </a>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            <Stat label="Dépôts publics" value={lab.repos.length} />
            <Stat label="Exercices" value={ex} />
            <Stat label="Projets" value={pr} />
            <Stat label="Dernier push" value={lab.lastPush ? ago(lab.lastPush) : "—"} small />
          </dl>
          {langTotal > 0 && (
            <div className="mt-5">
              <div className="flex h-2 overflow-hidden rounded-full bg-bg-2">
                {lab.languages.map((l) => (
                  <span key={l.name} title={l.name} style={{ width: `${(l.count / langTotal) * 100}%`, background: LANG_COLOR[l.name] ?? "var(--ink-2)" }} />
                ))}
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-ink-2">
                {lab.languages.map((l) => (
                  <li key={l.name} className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ background: LANG_COLOR[l.name] ?? "var(--ink-2)" }} />
                    <span className="font-semibold text-ink">{l.name}</span> {Math.round((l.count / langTotal) * 100)} %
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Activité : 12 dernières semaines */}
        <div>
          <div className="lab-heat" aria-label={`${total} contributions publiques sur les 12 dernières semaines`} role="img">
            {lab.activity.map((n, i) => (
              <span key={i} data-l={n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4} style={{ ["--i" as string]: i }} title={`${n} contribution${n > 1 ? "s" : ""}`} />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between gap-4 font-mono text-[11px] text-ink-2">
            <span><strong className="font-semibold text-ink">{total}</strong> contributions · 12 semaines</span>
            <span className="flex items-center gap-1">
              moins
              {[0, 1, 2, 3, 4].map((l) => <span key={l} className="lab-cell" data-l={l} />)}
              plus
            </span>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div data-reveal role="tablist" aria-label="Filtrer les dépôts" className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={filter === t.id}
            onClick={() => setFilter(t.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
              filter === t.id ? "border-ink bg-ink text-bg" : "border-rule text-ink hover:border-ink/50",
            )}
          >
            {t.label}
            <span className={cn("rounded-full px-1.5 font-mono text-[11px]", filter === t.id ? "bg-bg/20" : "bg-bg-2")}>{t.n}</span>
          </button>
        ))}
      </div>

      {/* Dépôts */}
      {shown.length > 0 ? (
        <div data-reveal className="lab-grid mt-6">
          <ul key={filter} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((r, i) => <RepoCard key={r.name} repo={r} user={lab.user} i={i} />)}
          </ul>
        </div>
      ) : (
        <p className="mt-6 rounded-2xl border border-dashed border-rule p-8 text-center text-ink-2">Rien ici pour l&apos;instant.</p>
      )}

      <div data-reveal className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-ink-2">
          Mis à jour automatiquement : chaque exercice poussé sur GitHub apparaît ici dans l&apos;heure.
        </p>
        <a
          href={`${lab.profileUrl}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2.5 rounded-full border border-ink/25 px-5 py-2.5 text-sm font-semibold transition hover:border-ink"
        >
          <Github width={16} height={16} /> Tout voir sur GitHub
          <ArrowUpRight width={15} height={15} className="transition-transform duration-500 group-hover:rotate-45" />
        </a>
      </div>
    </div>
  );
}

function Stat({ label, value, small = false }: { label: string; value: string | number; small?: boolean }) {
  return (
    <div>
      <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-2">{label}</dt>
      <dd suppressHydrationWarning className={cn("mt-0.5 font-semibold text-ink", small ? "text-base" : "font-display text-3xl leading-none display-tight")}>{value}</dd>
    </div>
  );
}

function RepoCard({ repo, user, i }: { repo: LabRepo; user: string; i: number }) {
  return (
    <li style={{ ["--i" as string]: i }} className="lab-card group relative flex flex-col overflow-hidden rounded-2xl border border-rule bg-card p-5" data-label={repo.label}>
      <div className="flex items-center gap-2">
        <span className="min-w-0 truncate font-mono text-[11.5px] text-ink-2">
          {user} / <span className="font-semibold text-ink">{repo.name}</span>
        </span>
        <span className="lab-badge ml-auto shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]">{repo.label}</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-snug text-ink">{repo.title}</h3>
      <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-ink-2">{repo.description || FALLBACK[repo.label]}</p>

      {repo.techs.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {repo.techs.map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5 rounded-md border border-rule bg-bg/60 px-2 py-1 font-mono text-[11.5px] text-ink">
              <TechIcon name={t} size={13} /> {t}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-center gap-3 border-t border-rule pt-3.5 font-mono text-[11.5px] text-ink-2">
        {repo.language && (
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: LANG_COLOR[repo.language] ?? "var(--ink-2)" }} />
            {repo.language}
          </span>
        )}
        <span suppressHydrationWarning>màj {ago(repo.pushedAt)}</span>
        <span className="ml-auto flex items-center gap-3">
          {repo.demo && (
            <a href={repo.demo} target="_blank" rel="noopener noreferrer" className="link-u font-semibold text-accent-ink">Démo ↗</a>
          )}
          <a href={repo.url} target="_blank" rel="noopener noreferrer" className="link-u font-semibold text-ink">Code ↗</a>
        </span>
      </div>
      <span aria-hidden className="lab-line" />
    </li>
  );
}
