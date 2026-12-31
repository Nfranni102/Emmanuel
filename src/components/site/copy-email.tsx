"use client";
import { useState } from "react";
import { Check, Copy } from "@/components/icons";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-bg/25 bg-bg/[0.06] px-5 py-3.5 text-left transition hover:border-accent"
    >
      <span className="min-w-0">
        <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-bg/80">{copied ? "Copié !" : "Copier mon e-mail"}</span>
        <span className="mt-1 block truncate text-base font-medium md:text-lg">{email}</span>
      </span>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white">
        {copied ? <Check width={16} height={16} /> : <Copy width={16} height={16} />}
      </span>
    </button>
  );
}
