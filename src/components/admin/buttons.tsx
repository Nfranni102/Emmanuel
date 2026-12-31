"use client";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { btn } from "./ui";

/** Bouton d'envoi : affiche l'état d'envoi puis « Enregistré » une fois terminé. */
export function SubmitButton({ children = "Enregistrer", className = btn.primary, doneLabel = "Enregistré ✓" }: { children?: React.ReactNode; className?: string; doneLabel?: string }) {
  const { pending } = useFormStatus();
  const was = useRef(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (was.current && !pending) {
      setDone(true);
      const t = setTimeout(() => setDone(false), 2200);
      return () => clearTimeout(t);
    }
    was.current = pending;
  }, [pending]);
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Enregistrement…" : done ? doneLabel : children}
    </button>
  );
}

/** Bouton qui demande confirmation avant d'exécuter une action (suppression…). */
export function ConfirmButton({
  action,
  message = "Confirmer la suppression ?",
  children,
  className = btn.danger,
  fields,
}: {
  action: (fd: FormData) => Promise<void>;
  message?: string;
  children: React.ReactNode;
  className?: string;
  fields: Record<string, string>;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="submit" className={className}>{children}</button>
    </form>
  );
}
