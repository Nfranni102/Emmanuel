import { getSiteData } from "@/lib/data";
import { splitList } from "@/lib/utils";
import { Hero } from "@/components/site/hero";
import { About, Contact, Journey, Marquee, Skills } from "@/components/site/sections";
import { SectionHead } from "@/components/site/section-head";
import { ProjectsGrid } from "@/components/site/projects-grid";
import { CertificatesGrid } from "@/components/site/certificates";
import { GithubLab } from "@/components/site/github-lab";
import { getLab } from "@/lib/github";

// En ligne, la page est régénérée au plus tard toutes les 10 minutes (et immédiatement après une modification dans l'admin en ligne).
export const revalidate = 600;

export default async function HomePage() {
  const { profile, projects, experiences, educations, skills, certificates } = await getSiteData();
  if (!profile) return null;
  const hasCerts = certificates.length > 0;
  const lab = profile.githubLab && profile.github ? await getLab(profile.github, profile.githubExclude) : null;
  const hasLab = !!lab && lab.repos.length > 0;
  // Numérotation des sections selon celles qui sont affichées
  let k = 2;
  const num = () => String(k++).padStart(2, "0");
  const nProjets = num();
  const nLabo = hasLab ? num() : "";
  const nParcours = num();
  const nSkills = num();
  const nCerts = hasCerts ? num() : "";
  const nContact = num();
  const certs = certificates.map(({ id, title, issuer, date, credentialId, credentialUrl, skills, imageId, fileId }) => ({
    id, title, issuer, date, credentialId, credentialUrl, skills, imageId, fileId,
  }));

  const cards = projects.map((p) => ({
    id: p.id, slug: p.slug, title: p.title, year: p.year, context: p.context, role: p.role, summary: p.summary,
    techs: p.techs, githubUrl: p.githubUrl, liveUrl: p.liveUrl, coverId: p.coverId, featured: p.featured,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    jobTitle: profile.title,
    email: `mailto:${profile.email}`,
    address: profile.location,
    sameAs: [profile.github, profile.linkedin, profile.website].filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero profile={profile} educations={educations} />
      <Marquee items={splitList(profile.marquee)} />
      <About profile={profile} />

      <section id="projets" className="border-t border-rule">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-10 md:py-28">
          <SectionHead
            n={nProjets}
            kicker="Projets réalisés"
            title={<>Travaux <em>choisis</em></>}
            aside="Une sélection de projets conçus de bout en bout : de l'analyse des besoins à la mise en production."
          />
          <ProjectsGrid projects={cards} />
        </div>
      </section>

      {hasLab && lab && (
        <section id="labo" className="border-t border-rule bg-bg-2/60">
          <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-10 md:py-28">
            <SectionHead
              n={nLabo}
              kicker="Labo · GitHub"
              title={<>Le labo, <em>code en continu</em></>}
              aside="Mes exercices de formation et mes projets perso, synchronisés automatiquement depuis GitHub. Chaque checkpoint poussé atterrit ici."
            />
            <GithubLab lab={lab} />
          </div>
        </section>
      )}

      <Journey experiences={experiences} educations={educations} n={nParcours} />
      <Skills groups={skills} n={nSkills} />
      {hasCerts && (
        <section id="certifications" className="border-t border-rule">
          <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-10 md:py-28">
            <SectionHead
              n={nCerts}
              kicker="Certifications"
              title={<>Certificats <em>&amp; attestations</em></>}
              aside={<>Formations validées et compétences certifiées. <strong className="font-semibold text-ink">Cliquez sur un certificat</strong> pour l&apos;agrandir.</>}
            />
            <CertificatesGrid items={certs} />
          </div>
        </section>
      )}
      <Contact profile={profile} n={nContact} />
    </>
  );
}
