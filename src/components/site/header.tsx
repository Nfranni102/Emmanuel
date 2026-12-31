"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "@/components/icons";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { href: "/#profil", label: "Profil" },
  { href: "/#projets", label: "Projets" },
  { href: "/#labo", label: "Labo", lab: true },
  { href: "/#parcours", label: "Parcours" },
  { href: "/#competences", label: "Compétences" },
  { href: "/#certifications", label: "Certificats", certs: true },
  { href: "/#contact", label: "Contact" },
];

export function Header({ name, available, hasCerts = false, hasLab = false }: { name: string; available: boolean; hasCerts?: boolean; hasLab?: boolean }) {
  const NAV = LINKS.filter((l) => (hasCerts || !l.certs) && (hasLab || !l.lab)).map((l, i) => ({ ...l, n: String(i + 1).padStart(2, "0") }));
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled ? "border-b border-rule bg-bg/80 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-5 md:px-10">
        <Link href="/" className="group flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-ink font-serif text-xl italic text-bg transition-transform duration-500 group-hover:rotate-[-12deg]">
            {name.charAt(0)}
          </span>
          <span className="hidden font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink sm:block">
            {name} <span className="text-muted">/ Portfolio</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-full px-3.5 py-2 text-sm font-medium text-ink-2 transition hover:bg-bg-2 hover:text-ink"
            >
              <span className="mr-1.5 font-mono text-[11px] text-muted group-hover:text-accent-ink">{item.n}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {available && (
            <span className="hidden items-center gap-2 rounded-full border border-rule px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink md:flex">
              <span className="size-1.5 rounded-full bg-green-600 animate-pulse-dot" /> Disponible
            </span>
          )}
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-full border border-rule lg:hidden"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
          >
            {open ? <X width={16} height={16} /> : <Menu width={16} height={16} />}
          </button>
        </div>
      </div>

      {/* Menu mobile plein écran */}
      <div
        className={cn(
          "fixed inset-x-0 top-16 bottom-0 bg-bg transition-all duration-500 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav className="flex flex-col gap-1 px-5 pt-8" aria-label="Navigation mobile">
          {NAV.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-baseline gap-4 border-b border-rule py-5 font-display text-3xl font-semibold uppercase display-tight"
              style={{ transitionDelay: `${i * 40}ms` }}
            >
              <span className="font-mono text-xs font-normal text-accent-ink">{item.n}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
