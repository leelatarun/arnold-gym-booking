import Link from "next/link";
import { inr } from "@/lib/format";
import type { PlanView } from "@/lib/data";

function durationLabel(days: number): string {
  if (days >= 360) return "per year";
  if (days >= 180) return "for 6 months";
  if (days >= 90) return "for 3 months";
  return "per month";
}

export function Pricing({ plans }: { plans: PlanView[] }) {
  return (
    <section id="pricing" className="border-y border-brass-600/20 bg-iron-950/40 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="text-center">
          <p className="eyebrow mb-4">Membership</p>
          <h2 className="display text-4xl text-paper md:text-5xl">
            Honest <span className="text-rust-400">Pricing</span>
          </h2>
          <p className="accent mx-auto mt-4 max-w-lg text-paper-dim">
            No hidden fees. No lock-in tricks. Pay at the desk or online — pick
            your term and start lifting.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-sm p-6 ${
                plan.popular
                  ? "iron-card border-rust-500/60 ring-1 ring-rust-500/40"
                  : "iron-card"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-rust-500 px-3 py-1 font-[family-name:var(--font-heading)] text-xs uppercase tracking-widest text-bone">
                  Most Popular
                </span>
              )}

              <h3 className="display text-2xl text-brass-400">{plan.name}</h3>
              <p className="accent mt-1 min-h-[2.5rem] text-sm text-paper-dim">
                {plan.description}
              </p>

              <div className="mt-4">
                <span className="display text-4xl text-paper">
                  {inr(plan.priceInr)}
                </span>
                <span className="ml-1 text-sm text-paper-dim">
                  {durationLabel(plan.durationDays)}
                </span>
              </div>

              <ul className="mt-5 flex-1 space-y-2 text-sm text-paper-dim">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="text-brass-500">▸</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={`/join?plan=${plan.slug}`}
                className={`mt-6 rounded-sm px-4 py-3 text-center text-sm ${
                  plan.popular ? "btn-iron" : "btn-ghost"
                }`}
              >
                Choose {plan.name}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
