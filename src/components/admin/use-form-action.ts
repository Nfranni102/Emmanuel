"use client";
import { startTransition, useActionState } from "react";

type State = { ok: boolean; message: string } | null;

/**
 * Comme useActionState, mais sans la réinitialisation automatique du formulaire de React 19 :
 * en cas d'erreur de validation, la saisie est conservée.
 */
export function useFormAction(fn: (prev: State, fd: FormData) => Promise<State>) {
  const [state, action, pending] = useActionState<State, FormData>(fn, null);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
  return { state, onSubmit, pending };
}
