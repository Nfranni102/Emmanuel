"use client";
import Link from "next/link";
import { login } from "../actions";
import { useFormAction } from "@/components/admin/use-form-action";
import { Input, btn } from "@/components/admin/ui";
import { PasswordInput } from "@/components/admin/password-input";

export function LoginForm({ next }: { next: string }) {
  const { state, onSubmit, pending } = useFormAction(login);
  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      <Input label="E-mail" name="email" type="email" required autoComplete="username" autoFocus />
      <PasswordInput label="Mot de passe" name="password" required autoComplete="current-password" />
      {state?.message && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{state.message}</p>}
      <button type="submit" disabled={pending} className={`${btn.primary} w-full py-3`}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
      <Link href="/" className="block text-center text-sm text-muted hover:text-ink">← Retour au site</Link>
    </form>
  );
}
