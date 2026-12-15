"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

const BILLS = 6;
const COINS = 4;
const T = 3200;

/** A steady "random" number in [0, 1) for money piece `i`, so every hover falls the same way. */
const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * "wardrobe": what a wardrobe does to a wallet. One appears over the word, turns
 * upside down, gets a shake, and the money falls out: bills flutter down
 * through the text, coins drop. About three seconds, once per hover.
 *
 * `word` is the word's box on screen when it was hovered.
 */
export default function Wallet({ word, onDone }: { word: DOMRect; onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);

  useLayoutEffect(() => {
    done.current = onDone;
  });

  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const wallet = root.querySelector<HTMLElement>(".wl-body")!;
    const peek = root.querySelector<SVGGElement>(".wl-peek")!;
    const bills = [...root.querySelectorAll<HTMLElement>(".wl-bill")];
    const coins = [...root.querySelectorAll<HTMLElement>(".wl-coin")];

    const line = word.height;
    const W = Math.round(Math.min(150, Math.max(84, line * 1.5)));
    const H = Math.round((W * 84) / 120);
    const x0 = Math.max(8, Math.min(word.left + word.width / 2 - W / 2, window.innerWidth - W - 8));
    const y0 = word.top - H + line * 0.12;
    const lift = -12;
    wallet.style.width = `${W}px`;
    wallet.style.height = `${H}px`;

    const at = (dy: number, r: number, s = 1) => `translate(${x0}px, ${y0 + dy}px) rotate(${r}deg) scale(${s})`;
    const out = "cubic-bezier(0.23, 1, 0.32, 1)";
    const inOut = "cubic-bezier(0.77, 0, 0.175, 1)";
    const anims: Animation[] = [];

    anims.push(
      wallet.animate(
        [
          { transform: at(18, -8, 0.9), opacity: 0, offset: 0, easing: out },
          { transform: at(0, 0), opacity: 1, offset: 0.07 },
          // Turned upside down...
          { transform: at(0, 0), opacity: 1, offset: 0.14, easing: inOut },
          { transform: at(lift, 180), opacity: 1, offset: 0.3, easing: "ease-in-out" },
          // ...and shaken.
          { transform: at(lift + 4, 170), opacity: 1, offset: 0.335, easing: "ease-in-out" },
          { transform: at(lift - 3, 190), opacity: 1, offset: 0.37, easing: "ease-in-out" },
          { transform: at(lift + 3, 172), opacity: 1, offset: 0.405, easing: "ease-in-out" },
          { transform: at(lift - 2, 187), opacity: 1, offset: 0.44, easing: "ease-in-out" },
          { transform: at(lift, 180), opacity: 1, offset: 0.475 },
          { transform: at(lift, 180), opacity: 1, offset: 0.82, easing: "ease-in" },
          { transform: at(lift - 20, 180, 0.96), opacity: 0, offset: 1 },
        ],
        { duration: T, fill: "both" },
      ),
    );
    // The bills sticking out of it go as the money starts to fall.
    anims.push(
      peek.animate(
        [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: 0.335 },
          { opacity: 0, offset: 0.345 },
          { opacity: 0, offset: 1 },
        ],
        { duration: T, fill: "both" },
      ),
    );

    // Upside down, the wallet's opening is along its bottom edge.
    const mouth = y0 + lift + H * 0.8;
    const start = T * 0.335;
    const STEPS = 12;

    bills.forEach((el, i) => {
      const w = Math.round(W * 0.58);
      const h = Math.round(w * 0.53);
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      const x = x0 + W * (0.22 + 0.56 * rnd(i, 1)) - w / 2;
      const y = mouth - h / 2;
      const fall = 220 + 200 * rnd(i, 3);
      const sway = (16 + 16 * rnd(i, 4)) * (rnd(i, 5) > 0.5 ? 1 : -1);
      const phase = rnd(i, 6) * Math.PI * 2;
      const r0 = (rnd(i, 7) - 0.5) * 60;
      const k: Keyframe[] = [];
      for (let s = 0; s <= STEPS; s++) {
        const f = s / STEPS;
        const dy = fall * (0.55 * f + 0.45 * f * f);
        const dx = sway * Math.sin(f * Math.PI * 2.2 + phase) * Math.min(1, f * 3);
        const r = r0 + 28 * Math.sin(f * Math.PI * 2 + phase);
        // A bill tumbling over shows its edge now and then.
        const sy = 0.35 + 0.65 * Math.abs(Math.cos(f * Math.PI * 2.4 + phase));
        const opacity = f < 0.05 ? f / 0.05 : f > 0.7 ? (1 - f) / 0.3 : 1;
        k.push({
          transform: `translate(${x + dx}px, ${y + dy}px) rotate(${r}deg) scale(1, ${sy})`,
          opacity,
          offset: f,
        });
      }
      anims.push(el.animate(k, { duration: 1500 + 500 * rnd(i, 2), delay: start + i * 70, fill: "both" }));
    });

    coins.forEach((el, j) => {
      const i = j + BILLS;
      const d = Math.round(W * 0.17);
      el.style.width = `${d}px`;
      el.style.height = `${d}px`;
      const x = x0 + W * (0.25 + 0.5 * rnd(i, 1)) - d / 2;
      const y = mouth - d / 2;
      const fall = 300 + 120 * rnd(i, 3);
      const drift = (rnd(i, 4) - 0.5) * 50;
      const spin = rnd(i, 5) > 0.5 ? 1 : -1;
      const k: Keyframe[] = [];
      for (let s = 0; s <= STEPS; s++) {
        const f = s / STEPS;
        // A coin edge-on, then face on, as it turns over on the way down.
        const sx = 0.3 + 0.7 * Math.abs(Math.cos(f * Math.PI * 3));
        const opacity = f < 0.04 ? f / 0.04 : f > 0.75 ? (1 - f) / 0.25 : 1;
        k.push({
          transform: `translate(${x + drift * f}px, ${y + fall * f * f}px) rotate(${spin * 200 * f}deg) scale(${sx}, 1)`,
          opacity,
          offset: f,
        });
      }
      anims.push(el.animate(k, { duration: 760 + 260 * rnd(i, 2), delay: start + 40 + j * 110, fill: "both" }));
    });

    Promise.all(anims.map((a) => a.finished))
      .then(() => done.current())
      .catch(() => {});
    return () => anims.forEach((a) => a.cancel());
  }, [word]);

  return createPortal(
    <div ref={box} className="wl" aria-hidden>
      <div className="wl-body">
        <svg viewBox="0 0 120 84" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round">
          <g className="wl-peek">
            <g transform="rotate(-7 44 16)">
              <rect className="wl-paper" x="18" y="2" width="56" height="30" rx="2" />
              <ellipse cx="46" cy="13" rx="6" ry="7" />
            </g>
            <g transform="rotate(5 72 14)">
              <rect className="wl-paper" x="46" y="0" width="56" height="30" rx="2" />
              <ellipse cx="74" cy="11" rx="6" ry="7" />
            </g>
          </g>
          <rect x="6" y="16" width="108" height="66" rx="9" fill="currentColor" />
          <rect className="wl-stitch" x="12" y="22" width="96" height="54" rx="5" />
          <path d="M86 36 H117 V58 H86 A11 11 0 0 1 86 36 Z" fill="currentColor" className="wl-edge" />
          <circle cx="90" cy="47" r="4" className="wl-snap" />
        </svg>
      </div>
      {Array.from({ length: BILLS }, (_, i) => (
        <div key={`b${i}`} className="wl-money wl-bill">
          <svg viewBox="0 0 60 32" fill="none" stroke="currentColor" strokeWidth="2">
            <rect className="wl-paper" x="1.5" y="1.5" width="57" height="29" rx="2" />
            <rect x="6" y="6" width="48" height="20" rx="1" strokeWidth="1.1" strokeDasharray="2 2" />
            <ellipse cx="30" cy="16" rx="6.5" ry="7.5" />
          </svg>
        </div>
      ))}
      {Array.from({ length: COINS }, (_, i) => (
        <div key={`c${i}`} className="wl-money wl-coin">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10.5" fill="currentColor" />
            <circle cx="12" cy="12" r="6" className="wl-edge" />
          </svg>
        </div>
      ))}
    </div>,
    document.body,
  );
}
