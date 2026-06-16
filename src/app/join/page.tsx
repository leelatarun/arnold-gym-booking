import Link from "next/link";
import { getPlans } from "@/lib/data";
import { BookingForm } from "@/components/BookingForm";
import { site } from "@/lib/config";

export const metadata = {
  title: `Join — ${site.name}`,
};

export default async function JoinPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const [plans, sp] = await Promise.all([getPlans(), searchParams]);

  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Link
        href="/"
        className="accent text-sm uppercase tracking-widest text-brass-400 hover:text-brass-300"
      >
        ← Back to {site.name}
      </Link>

      <div className="mb-8 mt-6 text-center">
        <p className="eyebrow mb-3">Become A Member</p>
        <h1 className="display text-4xl text-paper md:text-5xl">
          Join <span className="text-rust-400">Arnold Gym</span>
        </h1>
        <p className="accent mx-auto mt-3 max-w-md text-paper-dim">
          Fill this in and our desk will lock in your membership. Takes a minute.
        </p>
      </div>

      <BookingForm plans={plans} defaultPlan={sp.plan} />
    </main>
  );
}
