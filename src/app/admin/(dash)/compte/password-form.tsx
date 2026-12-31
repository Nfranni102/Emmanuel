"use client";
import { useActionState } from "react";
import { changePassword, type FormState } from "../../actions";
import { Card, btn } from "@/components/admin/ui";
import { PasswordInput } from "@/components/admin/password-input";
import { FormMessage } from "@/components/admin/form-message";

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, null);
  return (
    <Card className="max-w-lg">
      <form action={action} className="grid gap-4">
        <PasswordInput label="Mot de passe actuel" name="current" required autoComplete="current-password" />
        <PasswordInput label="Nouveau mot de passe" name="next" required minLength={10} autoComplete="new-password" hint="10 caractères minimum." />
        <PasswordInput label="Confirmer" name="confirm" required minLength={10} autoComplete="new-password" />
        <div className="flex items-center justify-end gap-4">
          <FormMessage state={state} />
          <button type="submit" disabled={pending} className={btn.primary}>{pending ? "…" : "Mettre à jour"}</button>
        </div>
      </form>
    </Card>
  );
}
