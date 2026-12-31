/** Rendu minimal de texte : "## titre", "- puce", paragraphes séparés par une ligne vide. */
export function RichText({ text }: { text: string }) {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return (
    <div className="space-y-5 text-base leading-relaxed text-ink-2 md:text-[17px]">
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim());
        const out: React.ReactNode[] = [];
        let list: string[] = [];
        const flush = (key: string) => {
          if (list.length) {
            out.push(
              <ul key={key} className="space-y-2.5">
                {list.map((li, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="mt-[0.7em] h-px w-4 shrink-0 bg-accent" />
                    <span>{li}</span>
                  </li>
                ))}
              </ul>,
            );
            list = [];
          }
        };
        lines.forEach((line, j) => {
          const t = line.trim();
          if (t.startsWith("## ")) {
            flush(`l${j}`);
            out.push(<h3 key={`h${j}`} className="pt-3 font-display text-xl font-semibold uppercase tracking-tight text-ink display-tight">{t.slice(3)}</h3>);
          } else if (/^[-*] /.test(t)) {
            list.push(t.slice(2));
          } else {
            flush(`l${j}`);
            out.push(<p key={`p${j}`}>{t}</p>);
          }
        });
        flush("end");
        return <div key={i} className="space-y-4">{out}</div>;
      })}
    </div>
  );
}
