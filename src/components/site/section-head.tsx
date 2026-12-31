import { SplitWords } from "./split-words";

export function SectionHead({ n, kicker, title, aside }: { n: string; kicker: string; title: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-10 md:mb-14">
      <div data-reveal className="flex items-center gap-4 font-mono text-xs font-medium uppercase tracking-[0.18em] text-muted">
        <span className="text-accent-ink">§ {n}</span>
        <span>{kicker}</span>
        <span className="draw-x h-px flex-1 bg-rule" />
      </div>
      <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <h2 data-reveal="words" style={{ ["--d" as string]: "80ms" }} className="max-w-3xl font-display text-[clamp(2rem,4.2vw,3.6rem)] font-semibold uppercase leading-[0.95] tracking-[-0.02em] display-tight [&_em]:font-serif [&_em]:font-normal [&_em]:normal-case [&_em]:italic [&_em]:tracking-normal [&_em]:text-accent">
          <SplitWords>{title}</SplitWords>
        </h2>
        {aside && <div data-reveal style={{ ["--d" as string]: "160ms" }} className="max-w-sm text-[15px] leading-relaxed text-ink-2">{aside}</div>}
      </div>
    </div>
  );
}
