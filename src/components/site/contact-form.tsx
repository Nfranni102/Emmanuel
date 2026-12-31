"use client";
import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type ContactState } from "@/app/actions/contact";
import { ArrowUpRight } from "@/components/icons";

const field =
  "w-full border-0 border-b border-bg/35 bg-transparent px-0 py-2.5 text-base text-bg placeholder:text-bg/65 focus:border-accent focus:outline-none focus:ring-0 transition-colors";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="rounded-2xl border border-bg/20 bg-bg/[0.05] p-5 backdrop-blur md:p-6">
      <div className="grid gap-2 md:grid-cols-2 md:gap-6">
        <label className="block">
          <span className="sr-only">Nom</span>
          <input name="name" required minLength={2} maxLength={120} placeholder="Votre nom" autoComplete="name" className={field} />
        </label>
        <label className="block">
          <span className="sr-only">E-mail</span>
          <input name="email" type="email" required maxLength={200} placeholder="Votre e-mail" autoComplete="email" className={field} />
        </label>
      </div>
      <label className="mt-2 block">
        <span className="sr-only">Sujet</span>
        <input name="subject" maxLength={200} placeholder="Sujet (facultatif)" className={field} />
      </label>
      <label className="mt-2 block">
        <span className="sr-only">Message</span>
        <textarea name="body" required minLength={10} maxLength={5000} rows={3} placeholder="Parlez-moi de votre projet…" className={`${field} resize-none`} />
      </label>
      {/* Pot de miel */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="mt-5 flex flex-col-reverse items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" aria-live="polite" className={`text-sm font-medium ${state?.ok ? "text-green-500" : "text-accent"}`}>
          {state?.message}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="group inline-flex items-center gap-3 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {pending ? "Envoi…" : "Envoyer le message"}
          <ArrowUpRight className="transition-transform duration-500 group-hover:rotate-45" />
        </button>
      </div>
    </form>
  );
}
