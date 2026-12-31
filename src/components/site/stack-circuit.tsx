"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { TechIcon } from "@/components/tech-icon";

export type StackGroup = { id: string; name: string; status: string; items: string[] };

const STATUS: Record<string, string> = { acquis: "Acquis", "en-cours": "En cours", "a-venir": "À venir" };
type Trace = { d: string; side: "l" | "r" };

/**
 * Stack façon circuit imprimé : une puce centrale « STACK » reliée par des pistes aux groupes d'outils.
 * Les pistes sont calculées à partir de la position réelle des cartes (recalculées au redimensionnement).
 */
export function StackCircuit({ groups }: { groups: StackGroup[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLLIElement | null)[]>([]);
  const [traces, setTraces] = useState<Trace[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [hover, setHover] = useState<number | null>(null);

  const half = Math.ceil(groups.length / 2);
  const left = groups.slice(0, half);
  const right = groups.slice(half);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const layoutKey = groups.map((g) => `${g.id}:${g.items.length}`).join("|");
  const count = (s: string) => groups.filter((g) => (STATUS[g.status] ? g.status : "acquis") === s).reduce((n, g) => n + g.items.length, 0);

  useLayoutEffect(() => {
    const root = wrap.current;
    if (!root) return;
    const compute = () => {
      const c = chip.current;
      if (!c || window.innerWidth < 1024) { setTraces([]); return; }
      const box = root.getBoundingClientRect();
      const cb = c.getBoundingClientRect();
      const out: Trace[] = [];
      const r = 12;
      const route = (x1: number, y1: number, x2: number, y2: number, xm: number) => {
        const dir = Math.sign(x2 - x1);
        const v = Math.sign(y2 - y1);
        if (Math.abs(y2 - y1) < r * 2) return `M${x1},${y1} H${x2 - dir} L${x2},${y2}`;
        return `M${x1},${y1} H${xm - dir * r} Q${xm},${y1} ${xm},${y1 + v * r} V${y2 - v * r} Q${xm},${y2} ${xm + dir * r},${y2} H${x2}`;
      };
      const pins = (n: number) => Array.from({ length: n }, (_, i) => cb.top - box.top + (cb.height * (i + 1)) / (n + 1));
      ([["l", left], ["r", right]] as const).forEach(([side, list]) => {
        const ys = pins(list.length);
        list.forEach((_, i) => {
          const el = cards.current[side === "l" ? i : half + i];
          if (!el) return;
          const b = el.getBoundingClientRect();
          const y1 = b.top - box.top + Math.min(44, b.height / 2);
          if (side === "l") {
            const x1 = b.right - box.left, x2 = cb.left - box.left;
            const xm = x1 + (x2 - x1) * (0.25 + (0.5 * i) / Math.max(1, list.length - 1));
            out.push({ d: route(x1, y1, x2, ys[i], xm), side });
          } else {
            const x1 = b.left - box.left, x2 = cb.right - box.left;
            const xm = x1 - (x1 - x2) * (0.25 + (0.5 * i) / Math.max(1, list.length - 1));
            out.push({ d: route(x1, y1, x2, ys[i], xm), side });
          }
        });
      });
      setSize({ w: box.width, h: box.height });
      setTraces(out);
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(root);
    window.addEventListener("resize", compute);
    return () => { ro.disconnect(); window.removeEventListener("resize", compute); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey]);

  const card = (g: StackGroup, idx: number) => {
    const status = STATUS[g.status] ? g.status : "acquis";
    return (
      <li
        key={g.id}
        ref={(el) => { cards.current[idx] = el; }}
        onMouseEnter={() => setHover(idx)}
        onMouseLeave={() => setHover(null)}
        data-status={status}
        style={{ ["--i" as string]: idx }}
        className="circ-card group relative overflow-hidden rounded-2xl border p-4 transition duration-300 hover:-translate-y-0.5 md:p-5"
      >
        <span aria-hidden className="circ-arc" />
        <div className="flex items-center gap-3.5">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/[0.06] ring-1 ring-white/10 transition-transform duration-500 group-hover:rotate-[8deg] group-hover:scale-105">
            <TechIcon name={g.items[0] ?? g.name} size={24} />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-tight text-[#f7f2ea]">{g.name}</h3>
            <p className="mt-0.5 flex items-center gap-2 font-mono text-xs text-white/80">
              <span className="circ-dot" data-status={status} />
              {STATUS[status].toLowerCase()} · {g.items.length} outil{g.items.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {g.items.map((t) => (
            <li key={t} className="circ-tool inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[12px] text-[#f7f2ea]">
              <TechIcon name={t} size={13} />
              {t}
            </li>
          ))}
        </ul>
        <span aria-hidden className="circ-line" />
      </li>
    );
  };

  return (
    <div data-reveal className="circ-board relative overflow-hidden rounded-[1.6rem] border border-[#2b2621] bg-[#12100e] px-4 py-10 text-[#f7f2ea] md:px-8 md:py-14">
      <div aria-hidden className="circ-grid" />
      <div ref={wrap} className="relative grid gap-5 lg:grid-cols-[1fr_15rem_1fr] lg:gap-x-16">
        {/* Pistes */}
        {traces.length > 0 && (
          <svg aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
            {traces.map((t, i) => (
              <g key={i} className={hover === i ? "circ-trace is-hot" : "circ-trace"} style={{ ["--i" as string]: i }}>
                <path d={t.d} className="circ-path" pathLength={1} />
                <path d={t.d} className="circ-signal" pathLength={1} />
              </g>
            ))}
          </svg>
        )}

        <ul className="relative space-y-4 lg:order-1">{left.map((g, i) => card(g, i))}</ul>

        {/* Puce centrale */}
        <div className="relative order-first flex items-center justify-center lg:order-2">
          <div ref={chip} className="circ-chip relative grid w-full max-w-[15rem] place-items-center rounded-2xl px-5 py-9 text-center lg:min-h-[19rem]">
            <span aria-hidden className="circ-corner tl" /><span aria-hidden className="circ-corner tr" />
            <span aria-hidden className="circ-corner bl" /><span aria-hidden className="circ-corner br" />
            <div>
              <p className="font-mono text-2xl font-semibold text-accent">&lt;/&gt;</p>
              <p className="mt-2 font-display text-3xl font-semibold uppercase leading-none tracking-tight display-tight">Stack</p>
              <p className="mt-1 font-serif text-lg italic text-accent">du code au cloud</p>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-white/85">{total} outils</p>
              <div className="mt-3 flex justify-center gap-3 font-mono text-[11px] text-white/85">
                <span title="Acquis"><span className="circ-dot" data-status="acquis" /> {count("acquis")}</span>
                <span title="En cours"><span className="circ-dot" data-status="en-cours" /> {count("en-cours")}</span>
                <span title="À venir"><span className="circ-dot" data-status="a-venir" /> {count("a-venir")}</span>
              </div>
            </div>
          </div>
        </div>

        <ul className="relative space-y-4 lg:order-3">{right.map((g, i) => card(g, half + i))}</ul>
      </div>

      {/* Légende */}
      <div className="relative mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-xs text-white/85">
        <span className="flex items-center gap-2"><span className="circ-dot" data-status="acquis" /> Acquis : je maîtrise déjà</span>
        <span className="flex items-center gap-2"><span className="circ-dot" data-status="en-cours" /> En cours : j&apos;apprends en ce moment</span>
        <span className="flex items-center gap-2"><span className="circ-dot" data-status="a-venir" /> À venir : chapitre 2027</span>
      </div>
    </div>
  );
}
