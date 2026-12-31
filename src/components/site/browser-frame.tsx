import { cn } from "@/lib/utils";

/** Cadre « fenêtre de navigateur » pour présenter les captures de projets. */
export function BrowserFrame({ url, children, className, aspect = "aspect-[16/10]" }: { url: string; children: React.ReactNode; className?: string; aspect?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-rule bg-card shadow-[0_30px_60px_-30px_rgba(22,18,15,0.35)]", className)}>
      <div className="flex items-center gap-3 border-b border-rule bg-bg-2 px-3.5 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto flex min-w-0 max-w-[70%] items-center gap-1.5 rounded-md bg-card px-3 py-1 font-mono text-[11px] text-ink-2 ring-1 ring-rule">
          <svg aria-hidden width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
          <span className="truncate">{url}</span>
        </span>
        <span className="w-[42px]" aria-hidden />
      </div>
      <div className={cn("relative overflow-hidden", aspect)}>{children}</div>
    </div>
  );
}
