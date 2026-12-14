"use client";

import { createPortal } from "react-dom";

/**
 * "coffee": a cup of coffee is set down on the word, steaming, for as long as
 * its note is open; when the note closes it is picked up again and is gone.
 *
 * `word` is the word's box on screen when it was hovered; `on` is whether its
 * note is still open. The cup comes and goes on CSS transitions, so a quick
 * hover out and back in just turns it round. `onGone` runs once it has faded.
 */
export default function CoffeeCup({ word, on, onGone }: { word: DOMRect; on: boolean; onGone: () => void }) {
  const line = word.height;
  const W = Math.round(Math.min(150, Math.max(72, line * 1.4)));
  // Set down on the line just after the word (and its full stop), the saucer
  // on the baseline, like a cup on a table.
  const left = word.right + line * 0.3;
  const top = word.top + line * 0.74 - (W * 113) / 100;

  return createPortal(
    <div
      className="cup"
      data-on={on ? "" : undefined}
      style={{ left, top, width: W }}
      onTransitionEnd={(e) => {
        if (!on && e.target === e.currentTarget && e.propertyName === "opacity") onGone();
      }}
      aria-hidden
    >
      <svg
        viewBox="0 -14 100 114"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g className="cup-steam">
          <path pathLength={1} d="M38 34 C32 26 44 20 38 10 C34 4 40 -2 38 -8" style={{ ["--i" as string]: 0 }} />
          <path pathLength={1} d="M50 32 C44 22 56 16 50 4 C46 -2 52 -8 50 -12" style={{ ["--i" as string]: 1 }} />
          <path pathLength={1} d="M62 34 C56 26 68 20 62 10 C58 4 64 -2 62 -8" style={{ ["--i" as string]: 2 }} />
        </g>
        {/* The saucer, then the cup on it */}
        <ellipse className="cup-fill" cx="50" cy="92" rx="44" ry="7" />
        <ellipse cx="50" cy="90.5" rx="22" ry="3.2" />
        <path d="M78 54 C93 51 95 75 74 77" />
        <path className="cup-fill" d="M20 46 L25 80 C26 87 32 90 40 90 L60 90 C68 90 74 87 75 80 L80 46 Z" />
        <ellipse className="cup-fill" cx="50" cy="46" rx="30" ry="6" />
        <ellipse cx="50" cy="47" rx="24" ry="3.6" fill="currentColor" />
      </svg>
    </div>,
    document.body,
  );
}
