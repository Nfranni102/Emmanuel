import { cn } from "@/lib/utils";

/** Image de couverture d'un projet, ou couverture typographique si aucune image. */
export function ProjectCover({ coverId, title, index, className }: { coverId: string | null; title: string; index: number; className?: string }) {
  if (coverId) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/api/media/${coverId}`}
        alt={`Aperçu du projet ${title}`}
        loading="lazy"
        className={cn("h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.04]", className)}
      />
    );
  }
  const word = title.split(/[·\-—:]/)[0].trim();
  return (
    <div className={cn("relative flex h-full w-full items-end overflow-hidden bg-[#16120f] p-6 text-[#f4efe6] md:p-8", className)}>
      <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(#f4efe6_1px,transparent_1px),linear-gradient(90deg,#f4efe6_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="absolute -right-16 -top-16 size-48 rounded-full bg-[#e85d26] opacity-90 blur-[2px] transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-110" />
      <span className="absolute left-6 top-5 font-mono text-xs uppercase tracking-[0.18em] text-[#f4efe6]/85 md:left-8 md:top-7">
        Projet {String(index + 1).padStart(2, "0")}
      </span>
      <span className="relative font-serif text-[clamp(2rem,4.6vw,4.2rem)] italic leading-[0.9]">{word}</span>
    </div>
  );
}
