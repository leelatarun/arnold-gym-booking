const facts = [
  { num: "30+", label: "Years On The Floor" },
  { num: "5,000+", label: "Members Trained" },
  { num: "50kg", label: "Heaviest Dumbbells" },
  { num: "6AM–11PM", label: "Open Daily" },
];

export function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <p className="eyebrow mb-4">The Gym</p>
          <h2 className="display text-4xl text-paper md:text-5xl">
            Where strength is <span className="text-rust-400">built the hard way</span>
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-paper-dim">
            <p>
              Arnold Gym has stood on the same floor for three decades. The
              plates are worn smooth, the racks are bolted deep, and the walls
              are papered with the champions who trained here before you.
            </p>
            <p>
              We never chased trends or flashy machines. We kept the heavy iron,
              the chalk bowl, and coaches who actually watch your form. If you
              want neon and mirrors, this isn&apos;t it. If you want to get
              strong — welcome home.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {facts.map((f) => (
            <div key={f.label} className="iron-card rounded-sm p-6 text-center">
              <div className="display text-4xl text-brass-400 md:text-5xl">
                {f.num}
              </div>
              <div className="accent mt-2 text-xs uppercase tracking-widest text-paper-dim">
                {f.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
