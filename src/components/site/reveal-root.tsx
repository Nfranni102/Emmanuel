"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Observe tous les éléments [data-reveal] et les fait apparaître au défilement.
 * Pendant l'intro, attend la levée du rideau pour que l'en-tête s'anime au bon moment.
 */
export function RevealRoot() {
  const pathname = usePathname();
  useEffect(() => {
    let io: IntersectionObserver | null = null;
    let timer = 0;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)"));
      if (!("IntersectionObserver" in window)) {
        els.forEach((el) => el.classList.add("is-visible"));
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add("is-visible");
              io?.unobserve(e.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      els.forEach((el) => io!.observe(el));
    };

    const mode = document.documentElement.getAttribute("data-intro");
    if (mode === "full" || mode === "brief") {
      // Léger décalage : le contenu apparaît pendant que le rideau se lève.
      // Filet de sécurité si l'intro ne se termine jamais.
      const failsafe = window.setTimeout(start, mode === "full" ? 27000 : 7000);
      const onLeave = () => {
        clearTimeout(failsafe);
        timer = window.setTimeout(start, 250);
      };
      window.addEventListener("intro:leave", onLeave, { once: true });
      return () => {
        window.removeEventListener("intro:leave", onLeave);
        clearTimeout(timer);
        clearTimeout(failsafe);
        io?.disconnect();
      };
    }
    start();
    return () => io?.disconnect();
  }, [pathname]);
  return null;
}
