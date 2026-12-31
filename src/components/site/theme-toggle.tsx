"use client";
import { Moon, Sun } from "@/components/icons";

export function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const dark = !root.classList.contains("dark");
    root.classList.toggle("dark", dark);
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Changer de thème"
      className={`grid size-9 place-items-center rounded-full border border-rule text-ink transition hover:border-ink ${className}`}
    >
      <Sun className="hidden dark:block" width={16} height={16} />
      <Moon className="block dark:hidden" width={16} height={16} />
    </button>
  );
}
