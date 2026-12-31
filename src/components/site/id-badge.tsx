"use client";
import { useEffect, useRef } from "react";

type Props = {
  photoUrl: string | null;
  first: string;
  last: string;
  initial: string;
  title: string;
  location: string;
  available: boolean;
};

const STRAP_ABOVE = 900; // longueur du cordon au-dessus de la scène (px) : le pivot est hors écran, en haut
const STRAP_VISIBLE = 56; // partie du cordon visible au-dessus de la carte (px)
const MAX = 14; // angle maximal (degrés)

/**
 * Badge d'identité suspendu à un cordon. Il se balance doucement au repos ; on peut l'attraper
 * (souris ou doigt) et le lâcher : il oscille comme un pendule amorti.
 */
export function IdBadge({ photoUrl, first, last, initial, title, location, available }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const sim = useRef({ angle: 0, vel: 0, drag: false, target: 0, lastT: 0, kicked: false });

  // La scène prend exactement la hauteur du cordon visible + de la carte
  useEffect(() => {
    const c = card.current, st = stage.current;
    if (!c || !st) return;
    const fit = () => { st.style.height = `${STRAP_VISIBLE + c.offsetHeight}px`; };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const s = sim.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let raf = 0;
    const t0 = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - (s.lastT || now)) / 1000);
      s.lastT = now;
      if (s.drag) {
        const prev = s.angle;
        s.angle += (s.target - s.angle) * Math.min(1, dt * 18);
        s.vel = dt > 0 ? (s.angle - prev) / dt : 0;
      } else {
        // Pendule amorti + légère brise qui l'entretient au repos
        const breeze = 1.3 * Math.sin(((now - t0) / 1000) * 1.15) + 0.5 * Math.sin(((now - t0) / 1000) * 2.3);
        const acc = -9 * (s.angle - breeze) - 1.1 * s.vel;
        s.vel += acc * dt;
        s.angle += s.vel * dt;
      }
      s.angle = Math.max(-MAX, Math.min(MAX, s.angle));
      if (rig.current) rig.current.style.transform = `rotate(${s.angle.toFixed(3)}deg)`;
      if (card.current) {
        const turn = Math.max(-28, Math.min(28, -s.vel * 0.55));
        card.current.style.transform = `rotateY(${turn.toFixed(2)}deg) rotateX(${(Math.abs(turn) * 0.15).toFixed(2)}deg)`;
        card.current.style.setProperty("--shine", `${50 + s.angle * 3 + turn}%`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Élan au moment où le badge tombe en place
    const el = stage.current;
    const mo = new MutationObserver(() => {
      if (!s.kicked && el?.classList.contains("is-visible")) {
        s.kicked = true;
        setTimeout(() => { s.vel += 26; }, 650);
      }
    });
    if (el) mo.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => { cancelAnimationFrame(raf); mo.disconnect(); };
  }, []);

  // Angle visé quand on tient le badge : direction du pointeur vue depuis le pivot
  const aim = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    const px = r.left + r.width / 2;
    const py = r.top - STRAP_ABOVE;
    const deg = (Math.atan2(px - e.clientX, e.clientY - py) * 180) / Math.PI;
    sim.current.target = Math.max(-MAX, Math.min(MAX, deg));
  };

  return (
    <div
      ref={stage}
      data-reveal
      className="id-stage relative mx-auto"
      style={{ ["--strap-above" as string]: `${STRAP_ABOVE}px`, ["--strap-visible" as string]: `${STRAP_VISIBLE}px` }}
    >
      <div className="id-drop absolute inset-0">
      <div ref={rig} className="id-rig absolute left-1/2 top-[calc(var(--strap-above)*-1)] h-0 w-0 origin-top">
        {/* Cordon */}
        <div aria-hidden className="id-strap absolute left-[-1.05rem] top-0 w-[2.1rem]">
          <span className="id-strap-text">CODE · IA · CLOUD · ABIDJAN · CODE · IA · CLOUD · ABIDJAN · CODE · IA · CLOUD · ABIDJAN · </span>
        </div>
        {/* Attache métallique */}
        <div aria-hidden className="id-clip absolute left-[-1.35rem]" />

        {/* Carte */}
        <div className="id-hold absolute left-[calc(var(--card-w)/-2)] top-[calc(var(--strap-above)+var(--strap-visible))] [perspective:900px]">
          <div
            ref={card}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              sim.current.drag = true;
              aim(e);
            }}
            onPointerMove={(e) => { if (sim.current.drag) aim(e); }}
            onPointerUp={() => { sim.current.drag = false; }}
            onPointerCancel={() => { sim.current.drag = false; }}
            className="id-card relative cursor-grab select-none overflow-hidden rounded-[1.4rem] p-3.5 text-left active:cursor-grabbing"
          >
            <span aria-hidden className="id-slot" />
            <span aria-hidden className="id-shine" />

            {/* En-tête */}
            <div className="relative mt-4 flex items-center gap-2.5 px-1">
              <span className="grid size-8 place-items-center rounded-full bg-[#f7f2ea] font-serif text-lg italic text-[#16120f]">{initial}</span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f7f2ea]">Emmanuel / Portfolio</span>
              <span className="ml-auto font-mono text-[10px] font-semibold tracking-[0.14em] text-accent">ID · {new Date().getFullYear()}</span>
            </div>

            {/* Photo */}
            <div className="relative mt-3 overflow-hidden rounded-xl bg-[#0d0c0b]">
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl} alt={`Portrait de ${first} ${last}`} draggable={false} className="id-photo aspect-[4/4.3] w-full object-cover object-[50%_22%]" />
              ) : (
                <div className="id-photo grid aspect-[4/4.3] place-items-center font-serif text-8xl italic text-white/80">{initial}</div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
              {available && (
                <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
                  <span className="size-1.5 rounded-full bg-green-400 animate-pulse-dot" /> Disponible
                </span>
              )}
            </div>

            {/* Identité */}
            <div className="relative px-1 pt-3.5">
              <p className="font-display text-[1.35rem] font-semibold uppercase leading-none tracking-tight text-[#f7f2ea] display-tight">{first}</p>
              {last && <p className="mt-0.5 font-serif text-[2.1rem] italic leading-none text-accent">{last}.</p>}
              <p className="mt-2.5 font-mono text-[10.5px] font-semibold uppercase leading-snug tracking-[0.12em] text-[#f7f2ea]">{title}</p>
            </div>

            {/* Pied de carte */}
            <div className="id-foot relative mt-3.5 flex items-end justify-between gap-3 border-t border-white/15 px-1 pt-3">
              <div className="space-y-1 font-mono text-[10px] uppercase tracking-[0.12em]">
                <p className="text-white/85">Base <span className="ml-1 font-semibold text-[#f7f2ea]">{location.split(",")[0] || "Abidjan"}</span></p>
                <p className="text-white/85">Accès <span className="ml-1 font-semibold text-[#f7f2ea]">Code · IA · Cloud</span></p>
              </div>
              <div className="text-right">
                <span aria-hidden className="id-barcode block h-7 w-20" />
                <span className="mt-1 block font-mono text-[9px] tracking-[0.18em] text-white/85">NFY-2026-001</span>
              </div>
            </div>
          </div>

        </div>
      </div>
      </div>
    </div>
  );
}
