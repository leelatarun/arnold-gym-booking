"use client";

import { useActionState, useRef, useEffect } from "react";
import { addWalkIn, type WalkInState } from "@/app/admin/(protected)/actions";
import type { PlanView } from "@/lib/data";
import { inr } from "@/lib/format";

export function AddWalkInForm({ plans }: { plans: PlanView[] }) {
  const [state, action, pending] = useActionState<WalkInState, FormData>(
    addWalkIn,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form
      ref={formRef}
      action={action}
      className="iron-card grid gap-3 rounded-sm p-5 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
    >
      <Labeled label="Full Name">
        <input name="fullName" required placeholder="Member name" className="field" />
      </Labeled>
      <Labeled label="Phone">
        <input name="phone" required inputMode="numeric" placeholder="10-digit" className="field" />
      </Labeled>
      <Labeled label="Plan">
        <select name="planId" className="field" defaultValue={plans[0]?.id}>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {inr(p.priceInr)}
            </option>
          ))}
        </select>
      </Labeled>
      <Labeled label="Paid By">
        <select name="method" className="field" defaultValue="cash">
          <option value="cash">Cash</option>
          <option value="upi">UPI</option>
          <option value="card">Card</option>
        </select>
      </Labeled>
      <div>
        <button disabled={pending} className="btn-iron w-full rounded-sm px-4 py-2.5 text-sm disabled:opacity-60">
          {pending ? "Adding…" : "Add Member"}
        </button>
      </div>

      {(state.error || state.ok) && (
        <p
          className={`sm:col-span-2 lg:col-span-5 text-sm ${
            state.error ? "text-rust-400" : "text-green-400"
          }`}
        >
          {state.error ?? "Member added and activated."}
        </p>
      )}
    </form>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="accent mb-1 block text-[0.65rem] uppercase tracking-widest text-brass-500">
        {label}
      </span>
      {children}
    </label>
  );
}
