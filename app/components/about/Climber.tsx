"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CLIMBER, FigureSvg } from "./figures";

/**
 * "climbing": Pedro's climber comes up from behind the word and climbs the
 * lines above it, one move at a time, reaching left and right; then lets go,
 * drops back to the word and is gone. About four seconds, once per hover.
 *
 * `word` is where he starts: the word's box on screen when it was hovered.
 */
export default function Climber({ word, onDone }: { word: DOMRect; onDone: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);

  useLayoutEffect(() => {
    done.current = onDone;
  });

  useLayoutEffect(() => {
    const f = el.current;
    if (!f) return;
    const line = word.height;
    const H = Math.round(Math.min(230, Math.max(120, line * 2)));
    const W = Math.round((H * CLIMBER.vb[2]) / CLIMBER.vb[3]);
    f.style.width = `${W}px`;
    f.style.height = `${H}px`;
    // His feet on the word's baseline, a little in from its start.
    const x0 = Math.max(8, Math.min(word.left + word.width * 0.25 - W / 2, window.innerWidth - W - 8));
    const y0 = word.bottom - line * 0.22 - H;
    const step = line * 0.55;

    const at = (dx: number, dy: number, r: number, extra = "") =>
      `translate(${x0 + dx}px, ${y0 + dy}px) rotate(${r}deg)${extra}`;
    const moves = 4;
    const k: Keyframe[] = [
      { transform: at(0, 40, 0), opacity: 0, offset: 0 },
      { transform: at(0, 0, 0), opacity: 1, offset: 0.06, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    ];
    const climbEnd = 0.7;
    for (let i = 1; i <= moves; i++) {
      const side = i % 2 ? 1 : -1;
      const o = 0.06 + ((climbEnd - 0.06) * i) / moves;
      const pull = o - ((climbEnd - 0.06) / moves) * 0.55;
      // A quick pull up, reaching to one side, then a settle.
      k.push({ transform: at(side * 10, -step * (i - 0.15), side * 5), opacity: 1, offset: pull, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" });
      k.push({ transform: at(side * 6, -step * i, side * 2), opacity: 1, offset: o, easing: "ease-in-out" });
    }
    const top = -step * moves;
    k.push({ transform: at(0, top - 6, 0), opacity: 1, offset: 0.8, easing: "cubic-bezier(0.55, 0, 1, 0.45)" });
    // Lets go: falls back to the word and lands with a little squash.
    k.push({ transform: at(0, 6, 0, " scale(1.04, 0.92)"), opacity: 1, offset: 0.92, easing: "ease-out" });
    k.push({ transform: at(0, 30, 0), opacity: 0, offset: 1 });

    const anim = f.animate(k, { duration: 4200, fill: "both" });
    anim.onfinish = () => done.current();
    return () => anim.cancel();
  }, [word]);

  return createPortal(
    <div ref={el} className="climber" aria-hidden>
      <FigureSvg fig={CLIMBER} />
    </div>,
    document.body,
  );
}
