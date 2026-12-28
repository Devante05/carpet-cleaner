"use client";

import { useActionState } from "react";
import { signInAction } from "@/app/owner/actions";
import type { LoginState } from "@/lib/action-state";
import { LoaderIcon, LockIcon } from "@/components/icons";

const INITIAL_STATE: LoginState = { error: null };

const inputClass =
  "w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 shadow-sm placeholder:text-ink-500/45 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
const labelClass = "mb-1.5 block text-sm font-medium text-ink-700";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, INITIAL_STATE);

  return (
    <div className="rounded-[2rem] border border-cream-200 bg-white p-8 shadow-sm sm:p-10">
      <span
        aria-hidden="true"
        className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"
      >
        <LockIcon className="h-6 w-6" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
        Owner access
      </p>
      <h1 className="mt-3 font-display text-4xl tracking-tight text-ink-900 sm:text-5xl">
        Owner login
      </h1>
      <p className="mt-4 leading-relaxed text-ink-700">
        Sign in to view booking requests, confirm appointments, and block off
        dates.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label htmlFor="owner-email" className={labelClass}>
            Email
          </label>
          <input
            id="owner-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="owner-password" className={labelClass}>
            Password
          </label>
          <input
            id="owner-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700"
          >
            {state.error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? (
            <>
              <LoaderIcon className="h-4 w-4" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>
    </div>
  );
}
