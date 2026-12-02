import { useMemo } from "react";

// Faint letter tiles drifting behind the app. Pure CSS animation (no JS per
// frame); frozen automatically by `prefers-reduced-motion` (see index.css).
const LETTERS = "LEXIGOMTSRAN";

// Deterministic layout so renders and tests are stable (no Math.random).
function layout(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = (i * 0.618033988749895) % 1; // golden-ratio scatter
    out.push({
      letter: LETTERS[i % LETTERS.length],
      left: Math.round(((i * 37) % 100) * 10) / 10,
      top: Math.round(t * 1000) / 10,
      size: 36 + ((i * 13) % 5) * 8,
      delay: -((i * 1.7) % 14),
      duration: 16 + ((i * 3) % 9),
      rot: ((i * 29) % 40) - 20,
    });
  }
  return out;
}

export function AmbientTiles({ count = 14 }) {
  const tiles = useMemo(() => layout(count), [count]);
  return (
    <div aria-hidden="true" className="ambient-tiles pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {tiles.map((t, i) => (
        <span
          key={i}
          className="ambient-tile"
          style={{
            left: `${t.left}%`,
            top: `${t.top}%`,
            width: t.size,
            height: t.size,
            fontSize: t.size * 0.5,
            "--rot": `${t.rot}deg`,
            animationDelay: `${t.delay}s`,
            animationDuration: `${t.duration}s`,
          }}
        >
          {t.letter}
        </span>
      ))}
    </div>
  );
}
