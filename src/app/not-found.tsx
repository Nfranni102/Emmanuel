import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-8 text-center">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Erreur 404</p>
        <h1 className="mt-4 font-display text-[clamp(4rem,14vw,10rem)] font-semibold uppercase leading-none display-tight">
          Page <span className="font-serif font-normal normal-case italic text-accent">perdue.</span>
        </h1>
        <p className="mt-6 text-ink-2">Cette page n&apos;existe pas ou a été déplacée.</p>
        <Link href="/" className="mt-8 inline-flex rounded-full bg-ink px-7 py-4 text-sm font-semibold text-bg hover:bg-accent hover:text-white">Retour à l&apos;accueil</Link>
      </div>
    </main>
  );
}
