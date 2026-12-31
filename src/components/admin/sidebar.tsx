"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Menu, X } from "@/components/icons";
import { ThemeToggle } from "@/components/site/theme-toggle";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: "◧" },
  { href: "/admin/profil", label: "Profil & liens", icon: "◉" },
  { href: "/admin/projets", label: "Projets", icon: "▦" },
  { href: "/admin/parcours", label: "Parcours", icon: "≡" },
  { href: "/admin/certificats", label: "Certificats", icon: "✪" },
  { href: "/admin/competences", label: "Compétences", icon: "✦" },
  { href: "/admin/messages", label: "Messages", icon: "✉" },
  { href: "/admin/compte", label: "Sécurité", icon: "⚿" },
];

export function Sidebar({ email, unread, logout }: { email: string; unread: number; logout: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <>
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-rule bg-bg/90 px-4 backdrop-blur lg:hidden">
        <span className="font-display text-lg font-semibold uppercase display-tight">Admin</span>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Menu" className="grid size-9 place-items-center rounded-full border border-rule">
          {open ? <X width={16} height={16} /> : <Menu width={16} height={16} />}
        </button>
      </div>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-rule bg-card transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 border-b border-rule px-5 py-5">
          <span className="grid size-9 place-items-center rounded-full bg-ink font-serif text-lg italic text-bg">E</span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">Administration</p>
            <p className="truncate text-xs text-muted">{email}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                isActive(item.href) ? "bg-ink text-bg" : "text-ink-2 hover:bg-bg-2 hover:text-ink",
              )}
            >
              <span className="w-4 text-center opacity-70">{item.icon}</span>
              {item.label}
              {item.href === "/admin/messages" && unread > 0 && (
                <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-white">{unread}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="space-y-2 border-t border-rule p-3">
          <Link href="/" target="_blank" className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-ink-2 hover:bg-bg-2 hover:text-ink">
            Voir le site <span>↗</span>
          </Link>
          <div className="flex items-center gap-2 px-1">
            <form action={logout} className="flex-1">
              <button type="submit" className="w-full rounded-xl border border-rule px-3 py-2 text-sm text-ink-2 hover:border-ink hover:text-ink">
                Se déconnecter
              </button>
            </form>
            <ThemeToggle />
          </div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
