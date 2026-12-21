"use client";

import { useId, useState, type FormEvent } from "react";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * "Be the first" launch sign-up. Front end only for now.
 * TODO(email provider): POST the address to the chosen provider (e.g. Klaviyo, Mailchimp or Resend)
 * from a server route, with double opt-in. Until then nothing is stored.
 */
export function SignUpForm({ compact = false }: { compact?: boolean }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) {
      setState("error");
      return;
    }
    setState("done");
  }

  if (state === "done") {
    return (
      <p role="status" className={`caps ${compact ? "" : "mx-auto max-w-[460px] text-center"}`}>
        Thank you. We will write when Collection 01 opens.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={compact ? "w-full max-w-[360px]" : "mx-auto w-full max-w-[460px]"}>
      <div className="flex items-end border-b border-ink focus-within:border-ink">
        <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
        <input
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => { setEmail(e.target.value); if (state === "error") setState("idle"); }}
          aria-invalid={state === "error"}
          aria-describedby={state === "error" ? `${id}-err` : undefined}
          className="field flex-1 border-0 focus:shadow-none"
        />
        <button type="submit" className="caps min-h-12 px-2 hover:text-mute transition-colors duration-200">Notify me</button>
      </div>
      <p id={`${id}-err`} role="alert" className="mt-2 min-h-5 text-small text-error">
        {state === "error" ? "Please enter a valid email address." : ""}
      </p>
    </form>
  );
}
