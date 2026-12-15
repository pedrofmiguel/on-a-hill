"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

const T = 4400;

/** One flame tongue, its base at (0, 0), and the hotter one inside it. */
const FLAME = "M0 0 C-17 -8 -20 -30 -9 -48 C-4 -57 -5 -66 -9 -76 C12 -64 22 -44 19 -24 C17 -10 11 -2 0 0 Z";
const CORE = "M0 -2 C-8 -6 -9 -18 -3 -28 C0 -33 -1 -38 -3 -43 C7 -36 11 -24 9 -14 C8 -7 5 -3 0 -2 Z";
/** Where each tongue stands in the pan, how big, and which way it leans. Back ones first. */
const TONGUES = [
  { x: 118, s: 0.8, flip: false },
  { x: 148, s: 0.86, flip: true },
  { x: 106, s: 1.12, flip: true },
  { x: 158, s: 1.24, flip: false },
  { x: 132, s: 1.62, flip: false },
];
const SPARKS = [-22, -10, 2, 12, 24, -4];

/** A steady "random" number in [0, 1) for piece `i`. */
const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * "cooking": a frying pan is set down by the word, tossed once, and catches
 * fire: a whoosh, a few sparks, flames that flicker and die down. Halfway
 * through, a chef's knife drops from the top of the screen and sticks in the
 * word, quivering. About four seconds, once per hover.
 *
 * The pan stands in the margin left of the word when there is room (the
 * paragraph is indented), otherwise on top of the word. `word` is the word's
 * box on screen when it was hovered.
 */
export default function PanFire({ word, onDone }: { word: DOMRect; onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);

  useLayoutEffect(() => {
    done.current = onDone;
  });

  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const pan = root.querySelector<HTMLElement>(".pf-pan")!;
    const fire = root.querySelector<SVGGElement>(".pf-fire")!;
    const sparks = [...root.querySelectorAll<SVGCircleElement>(".pf-spark")];
    const knife = root.querySelector<HTMLElement>(".pf-knife")!;
    const thunk = root.querySelector<HTMLElement>(".pf-thunk")!;

    const line = word.height;
    const vw = window.innerWidth;
    const anims: Animation[] = [];
    const out = "cubic-bezier(0.23, 1, 0.32, 1)";

    // The pan: its picture is 200 × 180, the pan's bottom 1 unit off the foot.
    const W = Math.round(Math.min(210, Math.max(120, line * 1.9)));
    const H = Math.round((W * 180) / 200);
    pan.style.width = `${W}px`;
    pan.style.height = `${H}px`;
    const inMargin = word.left - line * 0.25 - W >= 12;
    const px = inMargin
      ? word.left - line * 0.25 - W
      : Math.max(8, Math.min(word.left + word.width / 2 - W * 0.66, vw - W - 8));
    const floor = inMargin ? word.top + line * 0.74 : word.top + line * 0.22;
    const py = floor - H * (179 / 180);
    const at = (dx: number, dy: number, r: number) => `translate(${px + dx}px, ${py + dy}px) rotate(${r}deg)`;

    anims.push(
      pan.animate(
        [
          { transform: at(-24, 0, -4), opacity: 0, offset: 0, easing: out },
          { transform: at(0, 0, 0), opacity: 1, offset: 0.07 },
          // A toss, then down again as it catches.
          { transform: at(0, 0, 0), opacity: 1, offset: 0.14, easing: "ease-in-out" },
          { transform: at(4, -4, -7), opacity: 1, offset: 0.19, easing: "ease-in" },
          { transform: at(0, 1, 1), opacity: 1, offset: 0.215, easing: "ease-out" },
          { transform: at(0, 0, 0), opacity: 1, offset: 0.24 },
          { transform: at(0, 0, 0), opacity: 1, offset: 0.86, easing: "ease-in" },
          { transform: at(0, 4, 0), opacity: 0, offset: 1 },
        ],
        { duration: T, fill: "both" },
      ),
    );

    // The fire: a whoosh up from the pan, a long flicker (CSS), then down.
    anims.push(
      fire.animate(
        [
          { transform: "scale(0.3, 0)", opacity: 0, offset: 0 },
          { transform: "scale(0.3, 0)", opacity: 0, offset: 0.2, easing: out },
          { transform: "scale(1.12, 1.4)", opacity: 1, offset: 0.25, easing: "ease-in-out" },
          { transform: "scale(1, 1)", opacity: 1, offset: 0.31 },
          { transform: "scale(1, 1)", opacity: 1, offset: 0.68, easing: "ease-in" },
          { transform: "scale(0.5, 0.08)", opacity: 0, offset: 0.8 },
          { transform: "scale(0.5, 0.08)", opacity: 0, offset: 1 },
        ],
        { duration: T, fill: "both" },
      ),
    );
    sparks.forEach((el, i) => {
      const dx = (rnd(i, 1) - 0.5) * 60;
      const dy = -(70 + 70 * rnd(i, 2));
      anims.push(
        el.animate(
          [
            { transform: "translate(0, 0)", opacity: 0 },
            { transform: `translate(${dx * 0.3}px, ${dy * 0.25}px)`, opacity: 1, offset: 0.15 },
            { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 },
          ],
          { duration: 700 + 300 * rnd(i, 3), delay: T * 0.22 + i * 60, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)", fill: "both" },
        ),
      );
    });

    // The knife: 40 × 200, its tip at (8, 200). It falls from above the
    // screen and its tip goes into the word, below the tops of the letters.
    const KH = Math.round(Math.min(260, Math.max(140, line * 2.1)));
    const KW = Math.round((KH * 40) / 200);
    knife.style.width = `${KW}px`;
    knife.style.height = `${KH}px`;
    const tipX = inMargin ? word.left + word.width * 0.62 : word.left + word.width * 0.86;
    const surface = word.top + line * 0.36;
    const sunk = 0.1;
    const tipY = surface + KH * sunk;
    const kx = tipX - KW * 0.2;
    const ky = tipY - KH;
    const k = (dy: number, r: number) => `translate(${kx}px, ${ky + dy}px) rotate(${r}deg)`;
    const drop = -(tipY + 30);
    const land = 0.41;
    anims.push(
      knife.animate(
        [
          { transform: k(drop, -25), opacity: 1, offset: 0 },
          { transform: k(drop, -25), opacity: 1, offset: 0.3, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" },
          // Thunk, and it quivers about its tip.
          { transform: k(0, 4), opacity: 1, offset: land, easing: "ease-out" },
          { transform: k(0, 12), opacity: 1, offset: 0.43, easing: "ease-in-out" },
          { transform: k(0, -1), opacity: 1, offset: 0.45, easing: "ease-in-out" },
          { transform: k(0, 8), opacity: 1, offset: 0.47, easing: "ease-in-out" },
          { transform: k(0, 2.5), opacity: 1, offset: 0.49, easing: "ease-in-out" },
          { transform: k(0, 6), opacity: 1, offset: 0.51, easing: "ease-in-out" },
          { transform: k(0, 4), opacity: 1, offset: 0.53 },
          { transform: k(0, 4), opacity: 1, offset: 0.86, easing: "ease-in" },
          { transform: k(0, 4), opacity: 0, offset: 1 },
        ],
        { duration: T, fill: "both" },
      ),
    );
    // Once it is in, the part of the blade inside the word is hidden.
    anims.push(
      knife.animate(
        [
          { clipPath: "inset(0 0 0 0)", offset: 0 },
          { clipPath: "inset(0 0 0 0)", offset: land - 0.001 },
          { clipPath: `inset(0 0 ${sunk * 100}% 0)`, offset: land },
          { clipPath: `inset(0 0 ${sunk * 100}% 0)`, offset: 1 },
        ],
        { duration: T, fill: "both" },
      ),
    );
    const TS = Math.round(line * 0.9);
    thunk.style.width = `${TS}px`;
    thunk.style.height = `${TS}px`;
    const tt = `translate(${tipX - TS / 2}px, ${surface - TS / 2}px)`;
    anims.push(
      thunk.animate(
        [
          { transform: `${tt} scale(0.6)`, opacity: 0, offset: 0 },
          { transform: `${tt} scale(0.6)`, opacity: 0, offset: land },
          { transform: `${tt} scale(1)`, opacity: 1, offset: land + 0.02 },
          { transform: `${tt} scale(1.25)`, opacity: 0, offset: land + 0.09 },
          { transform: `${tt} scale(1.25)`, opacity: 0, offset: 1 },
        ],
        { duration: T, fill: "both" },
      ),
    );

    Promise.all(anims.map((a) => a.finished))
      .then(() => done.current())
      .catch(() => {});
    return () => anims.forEach((a) => a.cancel());
  }, [word]);

  return createPortal(
    <div ref={box} className="pf" aria-hidden>
      <div className="pf-pan">
        <svg viewBox="0 -110 200 180" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round">
          <g className="pf-fire">
            {TONGUES.map((t, i) => (
              <g key={i} transform={`translate(${t.x} 44) scale(${t.flip ? -t.s : t.s} ${t.s})`}>
                <g className="pf-flame" style={{ ["--i" as string]: i }}>
                  <path className="pf-bg" d={FLAME} strokeWidth={2.6 / t.s} />
                  <path d={CORE} fill="currentColor" stroke="none" />
                </g>
              </g>
            ))}
            {SPARKS.map((dx, i) => (
              <circle key={i} className="pf-spark" cx={132 + dx} cy={4} r="2.4" fill="currentColor" stroke="none" />
            ))}
          </g>
          {/* The handle, then the pan over the flames' feet */}
          <path d="M72 47 L10 39" strokeWidth="9" strokeLinecap="round" />
          <circle className="pf-bg" cx="17" cy="40" r="2.4" stroke="none" />
          <path d="M64 40 H200 L192 60 C189 67 184 69 176 69 H90 C82 69 77 67 74 60 Z" fill="currentColor" />
          <path d="M62 40 H202" strokeWidth="4" strokeLinecap="round" />
          <path className="pf-shine" d="M84 51 H180" />
        </svg>
      </div>
      <div className="pf-thunk">
        <svg viewBox="-20 -20 40 40" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M-9 -4 L-17 -9" />
          <path d="M-8 4 L-17 6" />
          <path d="M9 -4 L17 -9" />
          <path d="M8 4 L17 6" />
        </svg>
      </div>
      <div className="pf-knife">
        <svg viewBox="0 0 40 200" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
          {/* Blade (spine on the left, the edge curving into the tip), bolster, handle */}
          <path className="pf-bg" d="M8 64 L31 64 C31 118 28 166 8 200 Z" />
          <path d="M12 74 L12 150" strokeWidth="1.2" strokeDasharray="2 3" />
          <rect x="6" y="57" width="28" height="8" rx="2" fill="currentColor" />
          <path d="M10 57 V6 C10 2 12 0 16 0 H24 C28 0 30 2 30 6 V57 Z" fill="currentColor" />
          <circle className="pf-bg" cx="20" cy="16" r="2.2" stroke="none" />
          <circle className="pf-bg" cx="20" cy="31" r="2.2" stroke="none" />
          <circle className="pf-bg" cx="20" cy="46" r="2.2" stroke="none" />
        </svg>
      </div>
    </div>,
    document.body,
  );
}
