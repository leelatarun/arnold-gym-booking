import Link from "next/link";
import { site } from "@/lib/config";
import { Stars } from "./Stars";

export function Hero({ rating, total }: { rating: number; total: number }) {
  return (
    <section className="relative overflow-hidden">
      {/* Atmosphere: heavy radial light + faint plate rings */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-10 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full border border-brass-600/10" />
        <div className="absolute left-1/2 top-24 h-[22rem] w-[22rem] -translate-x-1/2 rounded-full border border-brass-600/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(184,137,59,0.10),transparent_60%)]" />
      </div>

      <div className="relative mx-auto max-w-5xl px-5 pb-20 pt-16 text-center md:pt-24">
        <p className="eyebrow mb-5">Old-School Iron House</p>

        <div className="relative inline-block">
          <span className="stamp absolute -right-6 -top-6 hidden text-xs sm:block">
            Since The Old Days
          </span>
          <h1 className="display text-paper text-[3.5rem] leading-[0.85] sm:text-[6rem] md:text-[8rem]">
            <span className="block text-stroke">Arnold</span>
            <span className="block text-rust-400 drop-shadow-[0_2px_0_rgba(0,0,0,0.5)]">
              Gym
            </span>
          </h1>
        </div>

        <p className="accent mx-auto mt-6 max-w-xl text-base text-paper-dim md:text-lg">
          {site.tagline}. Heavy plates, real coaching and honest pricing —
          built the hard way, kept that way.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link href="/join" className="btn-iron rounded-sm px-8 py-3.5 text-base">
            Start Your Membership
          </Link>
          <a href="#pricing" className="btn-ghost rounded-sm px-8 py-3.5 text-base">
            See Pricing
          </a>
        </div>

        <div className="mt-10 inline-flex items-center gap-3 rounded-full border border-brass-600/30 bg-iron-950/60 px-5 py-2">
          <Stars rating={rating} className="text-base" />
          <span className="accent text-sm text-paper-dim">
            {rating.toFixed(1)} from {total}+ on Google
          </span>
        </div>
      </div>
    </section>
  );
}
