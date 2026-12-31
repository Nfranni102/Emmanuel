"use client";

import { useEffect, useRef, useState } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Barre de progression de lecture en haut de l'écran. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={ref} aria-hidden className="scroll-progress" />;
}

/**
 * Compteur animé : « 3 », « 10+ », « 4 ans »… Le nombre défile de 0 à sa valeur
 * quand le bloc [data-reveal] qui le contient apparaît. Valeurs non numériques affichées telles quelles.
 */
export function CountUp({ value }: { value: string }) {
  const match = value.match(/^(\D*?)(\d+(?:[.,]\d+)?)(.*)$/s);
  const [text, setText] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!match || !el || reduced()) return;
    if (/^(19|20)\d\d$/.test(match[2])) return; // une année ne se compte pas
    const [, before, num, after] = match;
    const decimals = num.includes(",") || num.includes(".") ? num.split(/[.,]/)[1].length : 0;
    const sep = num.includes(",") ? "," : ".";
    const target = parseFloat(num.replace(",", "."));
    const format = (n: number) => `${before}${n.toFixed(decimals).replace(".", sep)}${after}`;
    const host = el.closest("[data-reveal]");
    if (host?.classList.contains("is-visible")) return; // déjà visible : pas d'animation
    setText(format(0));

    let raf = 0;
    const run = () => {
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 1800);
        const eased = 1 - Math.pow(1 - k, 3);
        const n = target * eased;
        setText(format(k >= 1 ? target : decimals ? n : Math.floor(n)));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    if (!host) {
      run();
      return () => cancelAnimationFrame(raf);
    }
    const mo = new MutationObserver(() => {
      if (host.classList.contains("is-visible")) {
        mo.disconnect();
        window.setTimeout(run, 250);
      }
    });
    mo.observe(host, { attributes: true, attributeFilter: ["class"] });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>{text}</span>
    </span>
  );
}

/** Effet « magnétique » : l'élément suit légèrement le curseur (souris uniquement). */
export function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    const leave = () => { el.style.transform = ""; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return <span ref={ref} className="magnetic inline-flex">{children}</span>;
}

/** Heure locale d'Abidjan (GMT), mise à jour chaque minute. Rendu côté client pour éviter un décalage d'hydratation. */
export function LocalTime({ timeZone = "Africa/Abidjan" }: { timeZone?: string }) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return <span suppressHydrationWarning className="tabular-nums">{time ?? "--:--"}</span>;
}
