"use client";

import { useActionState, useState } from "react";
import { createBooking, type BookingState } from "@/app/join/actions";
import type { PlanView } from "@/lib/data";
import { inr } from "@/lib/format";
import { site, whatsappLink } from "@/lib/config";

const initial: BookingState = { ok: false };

export function BookingForm({
  plans,
  defaultPlan,
}: {
  plans: PlanView[];
  defaultPlan?: string;
}) {
  const [state, formAction, pending] = useActionState(createBooking, initial);
  const [selected, setSelected] = useState(
    defaultPlan && plans.some((p) => p.slug === defaultPlan)
      ? plans.find((p) => p.slug === defaultPlan)!.id
      : plans[0]?.id,
  );

  if (state.ok) {
    return (
      <div className="iron-card rounded-sm p-8 text-center">
        <div className="display text-3xl text-brass-400">You&apos;re In.</div>
        <p className="accent mt-3 text-paper-dim">{state.message}</p>
        <a
          href={whatsappLink(`Hi ${site.name}, I just signed up online. My name is `)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-iron mt-6 inline-block rounded-sm px-6 py-3 text-sm"
        >
          Confirm on WhatsApp
        </a>
      </div>
    );
  }

  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="iron-card rounded-sm p-6 md:p-8">
      {state.error && (
        <p className="mb-5 rounded-sm border border-rust-500/50 bg-rust-900/30 px-4 py-2 text-sm text-rust-400">
          {state.error}
        </p>
      )}

      <Field label="Full Name" error={err.fullName}>
        <input
          name="fullName"
          required
          placeholder="e.g. Rohan Sharma"
          className="field"
        />
      </Field>

      <Field label="Mobile Number" error={err.phone}>
        <input
          name="phone"
          inputMode="numeric"
          required
          placeholder="10-digit mobile"
          className="field"
        />
      </Field>

      <Field label="Email (optional)" error={err.email}>
        <input name="email" type="email" placeholder="you@email.com" className="field" />
      </Field>

      <Field label="Choose Your Plan" error={err.planId}>
        <input type="hidden" name="planId" value={selected} />
        <div className="grid gap-2 sm:grid-cols-2">
          {plans.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p.id)}
              className={`rounded-sm border px-4 py-3 text-left transition ${
                selected === p.id
                  ? "border-rust-500 bg-rust-900/30"
                  : "border-brass-600/30 hover:border-brass-500/50"
              }`}
            >
              <span className="block font-[family-name:var(--font-heading)] uppercase tracking-wide text-paper">
                {p.name}
              </span>
              <span className="accent text-sm text-brass-400">
                {inr(p.priceInr)}
              </span>
            </button>
          ))}
        </div>
      </Field>

      <Field label="Your Goal (optional)" error={err.goal}>
        <textarea
          name="goal"
          rows={2}
          placeholder="Fat loss, strength, first time at a gym…"
          className="field resize-none"
        />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="btn-iron mt-2 w-full rounded-sm px-6 py-3.5 text-base disabled:opacity-60"
      >
        {pending ? "Sending…" : "Request Membership"}
      </button>
      <p className="accent mt-3 text-center text-xs text-paper-dim/70">
        No payment online yet — pay at the desk. We&apos;ll confirm your start date.
      </p>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="mb-4 block">
      <span className="accent mb-1.5 block text-xs uppercase tracking-widest text-brass-500">
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-rust-400">{error}</span>}
    </label>
  );
}
