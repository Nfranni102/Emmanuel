import Link from "next/link";
import type { Education, Profile } from "@prisma/client";
import { ArrowUpRight, Download, Github, Globe, Linkedin } from "@/components/icons";
import { IdBadge } from "./id-badge";
import { SplitWords } from "./split-words";
import { Magnetic } from "./motion";

export function Hero({ profile, educations = [] }: { profile: Profile; educations?: Education[] }) {
  const parts = profile.fullName.trim().split(/\s+/);
  const last = parts.length > 1 ? parts.pop()! : "";
  const first = parts.join(" ");
  const year = new Date().getFullYear();

  // Trajectoire : dernier diplôme obtenu → formation(s) en cours → formation(s) à venir
  const done = educations.find((e) => !e.current && !e.upcoming);
  const steps = [
    ...(done ? [{ state: "done" as const, label: "Acquis", ed: done }] : []),
    ...educations.filter((e) => e.current).map((ed) => ({ state: "now" as const, label: "En cours", ed })),
    ...educations.filter((e) => e.upcoming).map((ed) => ({ state: "next" as const, label: "À venir", ed })),
  ].slice(0, 4);

  return (
    <section className="relative overflow-hidden pt-24">
      {/* Halos d'accent */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-40 size-[40rem] -translate-x-1/2 rounded-full bg-accent/15 blur-[130px] float-slow" />

      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        {/* Bandeau éditorial */}
        <div data-reveal className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-2 pb-3.5 font-mono text-xs uppercase tracking-[0.18em] text-muted">
          <span>Portfolio</span>
          <span className="text-accent-ink">Édition {year}</span>
          {profile.location && <span className="hidden sm:inline">{profile.location}</span>}
          <span className="ml-auto hidden md:inline">Code · IA · Cloud</span>
          <span aria-hidden className="draw-x absolute inset-x-0 bottom-0 h-px bg-rule" />
        </div>

        <div className="relative pb-14 pt-6 text-center lg:pt-7">
          {profile.available && (
            <div data-reveal className="relative z-10 mb-5 inline-flex items-center gap-2.5 rounded-full border border-rule bg-card/80 px-3.5 py-1.5 text-sm font-medium text-ink-2 backdrop-blur">
              <span className="size-2 rounded-full bg-green-600 animate-pulse-dot" />
              {profile.availabilityText}
            </div>
          )}

          {/* Nom : prénoms au-dessus du portrait */}
          <h1 aria-label={profile.fullName} className="relative z-10 font-display font-semibold uppercase leading-[0.86] tracking-[-0.03em] display-tight">
            <span data-reveal="words" aria-hidden className="hero-name block text-[clamp(2.4rem,6.6vw,6rem)]">
              <SplitWords by="char">{first || profile.fullName}</SplitWords>
            </span>
          </h1>

          {/* Scène : texte · portrait au centre · trajectoire */}
          <div className="mt-4 grid items-center gap-10 lg:mt-0 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-8">
            {/* Badge d'identité suspendu (au centre) */}
            <div className="relative order-1 mx-auto lg:order-2">
              <IdBadge
                photoUrl={profile.photoId ? `/api/media/${profile.photoId}` : null}
                first={first || profile.fullName}
                last={last}
                initial={profile.shortName.charAt(0)}
                title={profile.title}
                location={profile.location}
                available={profile.available}
              />
            </div>

            {/* Gauche : rôle, accroche, actions */}
            <div data-reveal style={{ ["--d" as string]: "250ms" }} className="order-2 mx-auto max-w-md lg:order-1 lg:mx-0 lg:text-left">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink">
                <span className="mr-2 text-accent-ink">→</span>
                {profile.title}
              </p>
              <p className="mt-4 text-lg leading-relaxed text-ink-2">{profile.tagline}</p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Magnetic>
                  <Link
                    href="/#projets"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-bg transition hover:bg-accent hover:text-white"
                  >
                    Voir mes projets
                    <ArrowUpRight width={16} height={16} className="transition-transform duration-500 group-hover:rotate-45" />
                  </Link>
                </Magnetic>
                {profile.cvId && (
                  <a
                    href={`/api/media/${profile.cvId}?download`}
                    className="inline-flex items-center gap-2.5 rounded-full border border-ink/25 px-6 py-3 text-sm font-semibold transition hover:border-ink"
                  >
                    <Download width={16} height={16} /> Mon CV
                  </a>
                )}
                <div className="flex items-center gap-2">
                  {profile.github && <Social href={profile.github} label="GitHub"><Github /></Social>}
                  {profile.linkedin && <Social href={profile.linkedin} label="LinkedIn"><Linkedin /></Social>}
                  {profile.website && <Social href={profile.website} label="Site web"><Globe /></Social>}
                </div>
              </div>
            </div>

            {/* Droite : trajectoire (pipeline) */}
            {steps.length > 0 && (
              <div data-reveal style={{ ["--d" as string]: "350ms" }} className="order-3 mx-auto w-full max-w-sm lg:mr-0 lg:text-left">
                <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink">
                  <span className="mr-2 text-accent-ink">§</span>Trajectoire
                </p>
                <ol className="hero-pipeline relative space-y-1 rounded-2xl border border-rule bg-card/85 p-3 text-left backdrop-blur">
                  {steps.map((s, i) => (
                    <li key={s.ed.id} className="hero-step relative flex gap-3 rounded-xl px-2 py-2.5" data-state={s.state} style={{ ["--i" as string]: i }}>
                      <span className="hero-dot relative mt-0.5 grid size-6 shrink-0 place-items-center rounded-full">
                        {s.state === "done" && (
                          <svg viewBox="0 0 24 24" width={13} height={13} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em]">
                          <span className={s.state === "now" ? "text-accent-ink" : "text-ink-2"}>{s.label}</span>
                          <span className="text-muted">· {s.ed.period}</span>
                        </span>
                        <span className="mt-0.5 block text-[15px] font-semibold leading-snug text-ink">{s.ed.degree}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}

function Social({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="grid size-11 place-items-center rounded-full border border-rule text-ink-2 transition hover:border-ink hover:text-ink"
    >
      {children}
    </a>
  );
}
