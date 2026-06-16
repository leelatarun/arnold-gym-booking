import type { GoogleReview } from "@/lib/google-reviews";
import { Stars } from "./Stars";

export function Reviews({
  reviews,
  rating,
  total,
}: {
  reviews: GoogleReview[];
  rating: number;
  total: number;
}) {
  return (
    <section
      id="reviews"
      className="border-y border-brass-600/20 bg-iron-950/40 py-20"
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="text-center">
          <p className="eyebrow mb-4">Word On The Street</p>
          <h2 className="display text-4xl text-paper md:text-5xl">
            What Members <span className="text-rust-400">Say</span>
          </h2>
          <div className="mt-4 flex items-center justify-center gap-3">
            <Stars rating={rating} className="text-lg" />
            <span className="accent text-paper-dim">
              {rating.toFixed(1)} · {total}+ Google reviews
            </span>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-2">
          {reviews.map((r, i) => (
            <figure key={i} className="paper relative rounded-sm p-6 shadow-lg shadow-black/40">
              <span className="absolute right-4 top-2 font-[family-name:var(--font-display)] text-6xl leading-none text-rust-700/20">
                &rdquo;
              </span>
              <Stars rating={r.rating} />
              <blockquote className="accent mt-3 text-[0.95rem] leading-relaxed text-iron-800">
                {r.text}
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3 border-t border-iron-900/10 pt-3">
                {r.profilePhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.profilePhoto}
                    alt={r.author}
                    className="h-9 w-9 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-rust-700 font-[family-name:var(--font-display)] text-bone">
                    {r.author.charAt(0)}
                  </span>
                )}
                <div className="leading-tight">
                  <div className="font-[family-name:var(--font-heading)] font-semibold uppercase tracking-wide text-iron-900">
                    {r.author}
                  </div>
                  <div className="text-xs text-iron-700">{r.relativeTime}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
