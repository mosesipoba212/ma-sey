const WORDS = ["MA SEY", "Collection 01", "London", "Leather & steel"];

/** Slow hairline ticker. Pauses on hover; static for reduced motion. Decorative: hidden from AT. */
export function Marquee() {
  const run = [...WORDS, ...WORDS, ...WORDS, ...WORDS];
  return (
    <div className="ms-marquee caps overflow-hidden border-y border-line py-4" aria-hidden="true">
      <div className="ms-track flex w-max">
        {[...run, ...run].map((w, i) => (
          <span key={i} className="flex items-center gap-9 px-9">
            {w}
            <span className="steel w-1.5" />
          </span>
        ))}
      </div>
    </div>
  );
}
