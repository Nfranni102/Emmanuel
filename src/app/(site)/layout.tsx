import { getCertificates, getProfile } from "@/lib/data";
import { getLab } from "@/lib/github";
import { Header } from "@/components/site/header";
import { RevealRoot } from "@/components/site/reveal-root";
import { Intro } from "@/components/site/intro";
import { Footer } from "@/components/site/sections";
import { Assistant } from "@/components/site/assistant";
import { ScrollProgress } from "@/components/site/motion";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [profile, certificates] = await Promise.all([getProfile(), getCertificates()]);
  if (!profile) {
    return (
      <main className="grid min-h-screen place-items-center p-8 text-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Configuration</p>
          <h1 className="mt-4 font-serif text-5xl italic">Portfolio pas encore initialisé</h1>
          <p className="mt-4 text-ink-2">Lancez <code className="rounded bg-bg-2 px-2 py-1">npm run setup</code> pour créer la base et le contenu.</p>
        </div>
      </main>
    );
  }
  const lab = profile.githubLab && profile.github ? await getLab(profile.github, profile.githubExclude) : null;
  const hasLab = !!lab && lab.repos.length > 0;
  return (
    <div id="top" className="grain">
      <Intro name={profile.fullName} title={profile.title} location={profile.location} />
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">
        Aller au contenu
      </a>
      <ScrollProgress />
      <Header name={profile.shortName} available={profile.available} hasCerts={certificates.length > 0} hasLab={hasLab} />
      <main id="contenu">{children}</main>
      <Footer profile={profile} hasCerts={certificates.length > 0} hasLab={hasLab} />
      {profile.assistantEnabled && <Assistant ownerName={profile.shortName} />}
      <RevealRoot />
    </div>
  );
}
