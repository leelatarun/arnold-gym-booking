const PHRASES = [
  "No Excuses",
  "Iron Sharpens Iron",
  "Earn Your Body",
  "Strength Has No Shortcut",
  "Train Hard. Stay Humble.",
  "Old Iron, Real Results",
];

export function Marquee() {
  const items = [...PHRASES, ...PHRASES];
  return (
    <div className="overflow-hidden border-y-2 border-brass-600/30 bg-rust-900/30 py-3">
      <div className="marquee-track">
        {items.map((p, i) => (
          <span
            key={i}
            className="display mx-6 text-2xl text-paper-dim/80 md:text-3xl"
          >
            {p}
            <span className="mx-6 text-brass-500">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
