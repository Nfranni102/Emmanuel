/** Badge : texte circulaire qui tourne, avec au centre un ordinateur dont le code défile. */
const O = "#e85d26", C = "rgba(244,239,230,.85)", G = "#86d9a6", Y = "#f6c453", B = "#8ab4ff", M = "rgba(244,239,230,.35)";
type Seg = [number, string];
const LINES: [number, Seg[]][] = [
  [0, [[7, O], [12, B], [5, C]]],
  [1, [[5, Y], [14, C]]],
  [1, [[9, G], [6, C], [8, Y]]],
  [2, [[12, C], [7, O]]],
  [2, [[6, B], [10, G]]],
  [1, [[4, M], [15, M]]],
  [1, [[8, O], [9, C]]],
  [2, [[11, Y], [5, B], [4, C]]],
  [0, [[6, C]]],
  [0, [[9, B], [7, O], [6, C]]],
  [1, [[13, G]]],
  [1, [[5, O], [8, C], [6, Y]]],
];

function CodeLines() {
  return (
    <div className="flex flex-col gap-[3px] px-[4px] py-[4px]">
      {LINES.map(([indent, segs], i) => (
        <div key={i} className="flex gap-[2px]" style={{ paddingLeft: indent * 4 }}>
          {segs.map(([w, color], j) => (
            <span key={j} className="h-[2.5px] rounded-full" style={{ width: w * 1.15, background: color }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function RotatingBadge({ text }: { text: string }) {
  const content = `${text} • ${text} • `;
  return (
    <div className="relative grid size-32 place-items-center rounded-full bg-accent text-white shadow-[0_20px_50px_-15px_rgba(232,93,38,0.6)] md:size-36" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-[spin_20s_linear_infinite] motion-reduce:animate-none">
        <defs>
          <path id="badge-circle" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" />
        </defs>
        <text className="fill-current font-mono text-[7.6px] font-semibold uppercase">
          <textPath href="#badge-circle" textLength="249" lengthAdjust="spacing">{content}</textPath>
        </text>
      </svg>

      {/* Ordinateur */}
      <div className="laptop-float relative flex flex-col items-center">
        <div className="relative h-[40px] w-[60px] rounded-t-[5px] bg-[#f4efe6] p-[3px] md:h-[44px] md:w-[66px]">
          <div className="relative h-full overflow-hidden rounded-[2px] bg-[#12100e]">
            <div className="code-scroll">
              <CodeLines />
              <CodeLines />
            </div>
            <span className="caret absolute bottom-[5px] left-[6px] h-[5px] w-[2px] bg-[#e85d26]" />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />
          </div>
          <span className="absolute left-1/2 top-[1px] size-[2px] -translate-x-1/2 rounded-full bg-[#12100e]/40" />
        </div>
        <div className="relative h-[5px] w-[76px] rounded-b-[5px] bg-[#f4efe6] md:w-[84px]">
          <span className="absolute left-1/2 top-0 h-[2px] w-[14px] -translate-x-1/2 rounded-b-[2px] bg-[#12100e]/25" />
        </div>
        <div className="mt-[2px] h-[3px] w-[64px] rounded-full bg-black/20 blur-[2px]" />
      </div>
    </div>
  );
}
