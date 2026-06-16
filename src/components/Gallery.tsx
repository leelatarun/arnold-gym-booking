import type { GooglePhoto } from "@/lib/google-reviews";

const PLACEHOLDERS = [
  "Power Racks",
  "Free Weights",
  "Heavy Dumbbells",
  "Cardio Corner",
  "The Chalk Bowl",
  "Old Iron",
];

export function Gallery({ photos }: { photos: GooglePhoto[] }) {
  const hasPhotos = photos.length > 0;

  return (
    <section id="gallery" className="mx-auto max-w-6xl px-5 py-20">
      <div className="text-center">
        <p className="eyebrow mb-4">From The Floor</p>
        <h2 className="display text-4xl text-paper md:text-5xl">
          Inside <span className="text-rust-400">Arnold Gym</span>
        </h2>
        <p className="accent mx-auto mt-4 max-w-lg text-paper-dim">
          {hasPhotos
            ? "Real shots pulled straight from our Google listing."
            : "Connect a Google Place ID and these tiles fill with live photos from your listing."}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
        {hasPhotos
          ? photos.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={p.url}
                alt={p.attribution ? `Photo by ${p.attribution}` : "Gym photo"}
                loading="lazy"
                className="aspect-square w-full rounded-sm border border-brass-600/20 object-cover grayscale-[0.25] transition hover:grayscale-0"
              />
            ))
          : PLACEHOLDERS.map((label) => (
              <div
                key={label}
                className="iron-card grid aspect-square place-items-center rounded-sm bg-[linear-gradient(135deg,rgba(184,137,59,0.06),transparent)]"
              >
                <span className="display text-center text-xl text-brass-500/70">
                  {label}
                </span>
              </div>
            ))}
      </div>
    </section>
  );
}
