import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink p-12 text-bg lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute -right-32 -top-32 size-[28rem] rounded-full bg-accent/40 blur-[100px]" />
        <p className="relative font-mono text-[11px] uppercase tracking-[0.2em] text-bg/60">Portfolio · Espace privé</p>
        <h1 className="relative font-display text-7xl font-semibold uppercase leading-[0.88] tracking-tight display-tight">
          Votre vitrine,
          <br />
          <span className="font-serif font-normal normal-case italic text-accent">à votre main.</span>
        </h1>
        <p className="relative max-w-sm text-bg/60">Projets, images, liens, parcours et messages : tout se gère ici, sans toucher au code.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Administration</p>
          <h2 className="mt-3 font-display text-4xl font-semibold uppercase tracking-tight display-tight">Connexion</h2>
          <p className="mt-2 text-sm text-ink-2">Accès réservé au propriétaire du portfolio.</p>
          <LoginForm next={next ?? ""} />
        </div>
      </div>
    </main>
  );
}
