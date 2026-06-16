"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="iron-card rounded-sm p-6">
      {state.error && (
        <p className="mb-4 rounded-sm border border-rust-500/50 bg-rust-900/30 px-4 py-2 text-sm text-rust-400">
          {state.error}
        </p>
      )}
      <label className="block">
        <span className="accent mb-1.5 block text-xs uppercase tracking-widest text-brass-500">
          Password
        </span>
        <input
          name="password"
          type="password"
          required
          autoFocus
          className="field"
          placeholder="••••••••"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="btn-iron mt-5 w-full rounded-sm px-6 py-3 disabled:opacity-60"
      >
        {pending ? "Checking…" : "Enter"}
      </button>
    </form>
  );
}
