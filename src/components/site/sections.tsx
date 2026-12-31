import type { Education, Experience, Profile, SkillGroup } from "@prisma/client";
import { ArrowUpRight, Github, Globe, Linkedin, Mail, MapPin, Phone } from "@/components/icons";
import { LocalTime } from "./motion";
import { TechIcon } from "@/components/tech-icon";
import { pad, splitLines, splitList, splitPairs } from "@/lib/utils";
import { SectionHead } from "./section-head";
import { CopyEmail } from "./copy-email";
import { ContactForm } from "./contact-form";
import { SplitWords } from "./split-words";
import { StackCircuit, type StackGroup } from "./stack-circuit";

const WRAP = "mx-auto max-w-[1240px] px-5 md:px-10";

/* ───────── Bandeau défilant ───────── */
export function Marquee({ items }: { items: string[] }) {
  if (!items.length) return null;
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-ink bg-ink py-3.5 text-bg" aria-hidden>
      <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8 font-display text-xl font-semibold uppercase tracking-tight display-tight md:text-2xl">
            <span className="flex items-center gap-3">
              <TechIcon name={item} size={22} mono className="opacity-90" />
              {item}
            </span>
            <span className="font-serif text-lg font-normal text-accent md:text-xl">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────── Profil : texte à gauche, portrait rond en orbite à droite ───────── */
const VALUES = ["interfaces soignées", "apprendre en construisant", "du code au cloud"];

export function About({ profile }: { profile: Profile }) {
  const languages = splitPairs(profile.languages);
  const hobbies = splitList(profile.hobbies);
  const paragraphs = profile.about.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  return (
    <section id="profil" className={`${WRAP} relative overflow-x-clip py-20 md:py-28`}>
      <SectionHead n="01" kicker="Profil" title={<>Du besoin au cloud, <em>sans raccourci.</em></>} />

      <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p data-reveal="words" style={{ ["--step" as string]: "12ms" }} className="text-[clamp(1.25rem,1.9vw,1.6rem)] font-medium leading-[1.45] text-ink">
            <SplitWords>{profile.bio}</SplitWords>
          </p>
          <div data-reveal className="mt-6 space-y-4 text-base leading-relaxed text-ink-2 md:text-[17px]">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          <ul data-reveal className="stagger mt-7 flex flex-wrap gap-x-6 gap-y-2.5" style={{ ["--step" as string]: "120ms" }}>
            {VALUES.map((v, i) => (
              <li key={v} style={{ ["--i" as string]: i }} className="flex items-center gap-2 font-mono text-[13px] font-medium text-ink">
                <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="text-accent-ink"><path d="M4.5 12.5l4.5 4.5L19.5 6.5" /></svg>
                {v}
              </li>
            ))}
          </ul>

          <dl data-reveal className="mt-8 grid gap-x-8 gap-y-4 border-t border-rule pt-6 sm:grid-cols-3">
            {profile.location && <Fact label="Basé à">{profile.location}</Fact>}
            {languages.length > 0 && <Fact label="Langues">{languages.map((l) => (l.b ? `${l.a} (${l.b})` : l.a)).join(" · ")}</Fact>}
            {hobbies.length > 0 && <Fact label="Hors du code">{hobbies.join(" · ")}</Fact>}
          </dl>
        </div>

        {/* Portrait rond, anneaux et étiquettes flottantes */}
        <div className="lg:col-span-5">
          <div data-reveal style={{ ["--d" as string]: "150ms" }} className="about-orb relative mx-auto aspect-square w-full max-w-[30rem]">
            <span aria-hidden className="about-ring about-ring-1" />
            <span aria-hidden className="about-ring about-ring-2" />
            <span aria-hidden className="about-ring about-ring-3" />
            <span aria-hidden className="about-bracket" />
            <div data-clip style={{ ["--d" as string]: "300ms" }} className="about-photo absolute inset-[11%] overflow-hidden rounded-full border border-rule bg-[#0d0c0b]">
              {profile.photoId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/api/media/${profile.photoId}`} alt={`Portrait de ${profile.fullName}`} className="h-full w-full object-cover object-[50%_22%]" />
              ) : (
                <div className="grid h-full place-items-center font-serif text-8xl italic text-white/80">{profile.shortName.charAt(0)}</div>
              )}
            </div>
            <span aria-hidden className="absolute right-[4%] top-[2%] font-mono text-[11px] tracking-[0.18em] text-ink-2">01 / 04</span>
            {profile.available && (
              <span className="about-tag absolute right-0 sm:right-[-2%] top-[16%] inline-flex items-center gap-2 rounded-lg border border-rule bg-card px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink shadow-[0_14px_30px_-18px_rgba(22,18,15,.5)]">
                <span className="size-2 rounded-full bg-green-600 animate-pulse-dot" /> Disponible
              </span>
            )}
            <span aria-hidden className="about-tag about-tag-2 absolute bottom-[14%] left-0 sm:left-[-4%] inline-flex items-center gap-2 rounded-lg border border-rule bg-card px-3 py-1.5 font-mono text-[12px] text-ink shadow-[0_14px_30px_-18px_rgba(22,18,15,.5)]">
              <span className="font-semibold text-accent-ink">&lt;/&gt;</span> build · learn · ship
            </span>
            <span aria-hidden className="absolute bottom-[2%] right-[8%] font-mono text-[11px] tracking-[0.12em] text-ink-2">+05°19′ N · 04°16′ O</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-2">{label}</dt>
      <dd className="mt-1 text-[15px] font-semibold text-ink">{children}</dd>
    </div>
  );
}

/* ───────── Parcours : expérience, puis chemin de formation en zigzag relié par des flèches ───────── */
const TINTS = ["#e85d26", "#7c5cd6", "#c08a1e", "#2f9466", "#3b82c4"];

function EduIcon({ degree }: { degree: string }) {
  const d = degree.toLowerCase();
  const path = /devops|cloud|kubernetes/.test(d)
    ? "M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 8.6 4.75 4.75 0 0 0 7 18z"
    : /bootcamp|software|développeur|developer/.test(d)
      ? "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"
      : /licence|master|université|ingénieur/.test(d)
        ? "M3 9l9-5 9 5-9 5zM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5M21 9v5"
        : /bac/.test(d)
          ? "M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"
          : "M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2zM20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z";
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={path} />
    </svg>
  );
}

export function Journey({ experiences, educations, n = "03" }: { experiences: Experience[]; educations: Education[]; n?: string }) {
  if (!experiences.length && !educations.length) return null;
  const path = [...educations].reverse(); // chronologique : du plus ancien à ce qui arrive
  return (
    <section id="parcours" className="border-t border-rule">
      <div className={`${WRAP} py-20 md:py-28`}>
        <SectionHead n={n} kicker="Parcours" title={<>Expérience <em>&amp;</em> formation</>} />

        {experiences.length > 0 && (
          <div className="mb-20">
            <h3 data-reveal className="mb-6 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink-2">Expérience professionnelle</h3>
            <ol className="space-y-4">
              {experiences.map((exp, i) => (
                <li key={exp.id} data-reveal style={{ ["--d" as string]: `${i * 80}ms` }} className="group relative grid gap-6 overflow-hidden rounded-2xl border border-rule bg-card p-6 transition-[border-color,box-shadow] duration-500 hover:border-ink/30 hover:shadow-[0_24px_50px_-35px_rgba(22,18,15,.5)] md:grid-cols-[14rem_1fr_1.3fr] md:p-8">
                  <span aria-hidden className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-accent transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-y-100" />
                  <div className="font-mono text-xs">
                    <p className="font-semibold text-accent-ink">{exp.period}</p>
                    {exp.location && <p className="mt-1 uppercase tracking-[0.14em] text-ink-2">{exp.location}</p>}
                  </div>
                  <div>
                    <h4 className="font-display text-2xl font-semibold uppercase leading-none tracking-tight display-tight md:text-[1.7rem]">{exp.role}</h4>
                    <p className="mt-2 text-[15px] font-medium text-ink-2">{exp.company}</p>
                  </div>
                  <ul className="stagger space-y-2.5" style={{ ["--step" as string]: "90ms" }}>
                    {splitLines(exp.description).map((line, j) => (
                      <li key={j} style={{ ["--i" as string]: j }} className="flex gap-3 text-[15px] leading-relaxed text-ink-2">
                        <span className="mt-[0.7em] h-px w-3.5 shrink-0 bg-accent transition-[width] duration-500 group-hover:w-5" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        )}

        {path.length > 0 && (
          <div>
            <h3 data-reveal className="mb-2 font-display text-[clamp(2rem,4.4vw,3.6rem)] font-semibold uppercase leading-none tracking-[-0.02em] display-tight">
              Le chemin <span className="font-serif font-normal normal-case italic text-accent">de formation</span>
            </h3>
            <p data-reveal className="mb-12 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-ink-2">Du premier diplôme au prochain chapitre</p>

            <ol className="edu-path">
              {path.map((ed, i) => {
                const side = i % 2 === 0 ? "l" : "r";
                const state = ed.upcoming ? "next" : ed.current ? "now" : "done";
                const tint = TINTS[i % TINTS.length];
                return (
                  <li key={ed.id} className="edu-step" data-side={side}>
                    <article data-reveal data-state={state} style={{ ["--tint" as string]: tint }} className="edu-card group relative overflow-hidden rounded-2xl border bg-card p-5 md:p-6">
                      <span aria-hidden className="edu-arc" />
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold" style={{ color: "var(--tint-ink)" }}>{pad(i + 1)}</span>
                        <span className="edu-icon grid size-10 place-items-center rounded-xl"><EduIcon degree={ed.degree} /></span>
                        <span className="hidden font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-2 sm:inline">Formation / étape</span>
                        <span className="ml-auto">
                          {state === "now" && <span className="whitespace-nowrap rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-ink">En cours</span>}
                          {state === "next" && <span className="whitespace-nowrap rounded-full border border-dashed border-ink/40 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">À venir</span>}
                        </span>
                      </div>
                      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink-2">{ed.period}</p>
                      <h4 className="mt-1.5 text-xl font-semibold leading-snug text-ink md:text-[1.35rem]">{ed.degree}</h4>
                      <p className="mt-1.5 text-[15px] text-ink-2">
                        <span className="font-semibold text-ink">{ed.school}</span>
                        {ed.details && <span> · {ed.details}</span>}
                      </p>
                      <span aria-hidden className="edu-line" />
                    </article>
                    {i < path.length - 1 && (
                      <svg aria-hidden className="edu-link" data-dir={side === "l" ? "lr" : "rl"} data-next={path[i + 1].upcoming || undefined} viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d={side === "l" ? "M30,0 C30,55 70,45 70,100" : "M70,0 C70,55 30,45 30,100"} style={{ stroke: TINTS[(i + 1) % TINTS.length] }} />
                      </svg>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────── Compétences : circuit imprimé (puce centrale reliée aux groupes) ───────── */
export function Skills({ groups, n = "04" }: { groups: SkillGroup[]; n?: string }) {
  if (!groups.length) return null;
  const data: StackGroup[] = groups.map((g) => ({ id: g.id, name: g.name, status: g.status, items: splitList(g.items) }));
  const total = data.reduce((n, g) => n + g.items.length, 0);
  return (
    <section id="competences" className={`${WRAP} py-20 md:py-28`}>
      <SectionHead
        n={n}
        kicker="Compétences"
        title={<>La stack, <em>du code au cloud</em></>}
        aside={<><strong className="font-semibold text-ink">{total} outils</strong>, reliés comme les pistes d&apos;un circuit : ce que je maîtrise, ce que j&apos;apprends en ce moment et ce qui arrive ensuite.</>}
      />
      <StackCircuit groups={data} />
    </section>
  );
}

/* ───────── Contact ───────── */
export function Contact({ profile, n = "05" }: { profile: Profile; n?: string }) {
  return (
    <section id="contact" className="relative overflow-hidden bg-ink text-bg">
      <div aria-hidden className="pointer-events-none absolute -left-40 bottom-0 size-[32rem] rounded-full bg-accent/25 blur-[140px] float-slow" />
      <div className={`relative ${WRAP} py-14 md:py-16`}>
        <div data-reveal className="flex items-center gap-4 font-mono text-xs font-medium uppercase tracking-[0.18em] text-bg/80">
          <span className="text-accent">§ {n}</span>
          <span>Contact</span>
          <span className="draw-x h-px flex-1 bg-bg/20" />
        </div>

        <h2 data-reveal="words" className="mt-5 font-display text-[clamp(2rem,4.2vw,3.6rem)] font-semibold uppercase leading-[0.9] tracking-[-0.03em] display-tight">
          <SplitWords>
            Parlons de <br />
            <span className="font-serif font-normal normal-case italic tracking-[-0.01em] text-accent">votre projet.</span>
          </SplitWords>
        </h2>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div data-reveal className="space-y-5 lg:col-span-5">
            <p className="max-w-md text-[17px] leading-relaxed text-bg/90">
              Un stage, une alternance, un premier poste ou une idée d&apos;application ? Écrivez-moi, je réponds rapidement.
            </p>
            <CopyEmail email={profile.email} />
            <ul className="space-y-2.5 text-[15px] text-bg/90">
              {profile.phone && (
                <li className="flex flex-wrap items-center gap-3">
                  <Phone width={16} height={16} className="text-accent" />
                  <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="link-u">{profile.phone}</a>
                  {profile.phone2 && (
                    <>
                      <span className="text-bg/50">/</span>
                      <a href={`tel:${profile.phone2.replace(/\s/g, "")}`} className="link-u">{profile.phone2}</a>
                    </>
                  )}
                </li>
              )}
              {profile.location && (
                <li className="flex items-center gap-3"><MapPin width={16} height={16} className="text-accent" />{profile.location}</li>
              )}
            </ul>
          </div>
          <div data-reveal style={{ ["--d" as string]: "120ms" }} className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Pied de page ───────── */
export function Footer({ profile, hasCerts = false, hasLab = false }: { profile: Profile; hasCerts?: boolean; hasLab?: boolean }) {
  const nav = [
    { href: "/#profil", label: "Profil" },
    { href: "/#projets", label: "Projets" },
    ...(hasLab ? [{ href: "/#labo", label: "Labo" }] : []),
    { href: "/#parcours", label: "Parcours" },
    { href: "/#competences", label: "Compétences" },
    ...(hasCerts ? [{ href: "/#certifications", label: "Certificats" }] : []),
    { href: "/#contact", label: "Contact" },
  ];
  const socials = [
    { href: profile.github, label: "GitHub", icon: <Github width={17} height={17} /> },
    { href: profile.linkedin, label: "LinkedIn", icon: <Linkedin width={17} height={17} /> },
    { href: profile.website, label: "Site web", icon: <Globe width={17} height={17} /> },
  ].filter((l) => l.href);
  const tel = (n: string) => `tel:${n.replace(/\s/g, "")}`;
  const H = "mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent";

  return (
    <footer className="relative overflow-hidden bg-ink text-bg">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-40 size-[26rem] rounded-full bg-accent/15 blur-[120px]" />
      <div className={`relative ${WRAP}`}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-bg/15 py-12 md:py-14 lg:grid-cols-12 lg:gap-8">
          {/* Identité */}
          <div data-reveal className="col-span-2 lg:col-span-5">
            <a href="#top" className="group inline-flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-bg font-serif text-2xl italic text-ink transition-transform duration-500 group-hover:rotate-[-12deg]">
                {profile.shortName.charAt(0)}
              </span>
              <span className="font-display text-2xl font-semibold uppercase leading-none tracking-tight display-tight">{profile.fullName}</span>
            </a>
            <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-bg">{profile.title}</p>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-bg/85">{profile.tagline}</p>
            {profile.available && (
              <p className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-bg/20 px-3.5 py-1.5 text-sm font-medium text-bg">
                <span className="size-2 rounded-full bg-green-500 animate-pulse-dot" />
                {profile.availabilityText}
              </p>
            )}
          </div>

          {/* Navigation */}
          <nav data-reveal style={{ ["--d" as string]: "80ms" }} aria-label="Pied de page" className="lg:col-span-2">
            <p className={H}>Navigation</p>
            <ul className="space-y-2.5 text-[15px]">
              {nav.map((l) => (
                <li key={l.href}><a href={l.href} className="link-u text-bg/90 hover:text-bg">{l.label}</a></li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div data-reveal style={{ ["--d" as string]: "160ms" }} className="order-last col-span-2 lg:order-none lg:col-span-3">
            <p className={H}>Contact</p>
            <ul className="space-y-3 text-[15px] text-bg/90">
              <li className="flex items-start gap-3">
                <Mail width={16} height={16} className="mt-1 shrink-0 text-accent" />
                <a href={`mailto:${profile.email}`} className="link-u break-all">{profile.email}</a>
              </li>
              {profile.phone && (
                <li className="flex items-start gap-3">
                  <Phone width={16} height={16} className="mt-1 shrink-0 text-accent" />
                  <span className="flex flex-col">
                    <a href={tel(profile.phone)} className="link-u w-fit">{profile.phone}</a>
                    {profile.phone2 && <a href={tel(profile.phone2)} className="link-u w-fit">{profile.phone2}</a>}
                  </span>
                </li>
              )}
              {profile.location && (
                <li className="flex items-start gap-3">
                  <MapPin width={16} height={16} className="mt-1 shrink-0 text-accent" />
                  <span>{profile.location}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Réseaux */}
          <div data-reveal style={{ ["--d" as string]: "240ms" }} className="lg:col-span-2">
            <p className={H}>En ligne</p>
            <ul className="space-y-2.5">
              {socials.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 text-[15px] text-bg/90 hover:text-bg">
                    <span className="grid size-9 place-items-center rounded-full border border-bg/20 transition group-hover:border-accent group-hover:bg-accent group-hover:text-white">{l.icon}</span>
                    {l.label}
                    <ArrowUpRight width={14} height={14} className="opacity-0 transition duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
            <a href="#top" className="group mt-6 inline-flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-bg">
              <span className="grid size-9 place-items-center rounded-full bg-accent text-white transition-transform duration-500 group-hover:-translate-y-1">
                <ArrowUpRight width={15} height={15} className="-rotate-45" />
              </span>
              Haut de page
            </a>
          </div>
        </div>

        {/* Barre du bas (marge à droite pour ne pas passer sous la bulle d'Epiphanie) */}
        <div className="flex flex-col gap-3 border-t border-bg/15 pb-24 pt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-bg/85 md:flex-row md:items-center md:gap-8 md:pb-6 md:pr-[17rem]">
          <p className="whitespace-nowrap">© {new Date().getFullYear()} {profile.fullName}</p>
          <p className="flex items-center gap-2 whitespace-nowrap">
            <span className="size-1.5 rounded-full bg-accent" />
            Abidjan · <LocalTime /> GMT
          </p>
          <p className="whitespace-nowrap">Conçu et développé avec l&apos;IA comme copilote</p>
        </div>
      </div>
    </footer>
  );
}
