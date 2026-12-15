"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * The die, face on, in a 108-unit square round (0, 0): the outline is a
 * hexagon whose corners are 50 out, the face toward us a triangle, and the
 * nine edges that run from it to the outline. Twenty is next to 2, 8 and 14.
 */
const HEX = "M0 -50 L43.3 -25 L43.3 25 L0 50 L-43.3 25 L-43.3 -25 Z";
const FACE = "M0 -27 L23.4 13.5 L-23.4 13.5 Z";
const EDGES =
  "M0 -27 L0 -50 M0 -27 L43.3 -25 M0 -27 L-43.3 -25 M23.4 13.5 L43.3 -25 M23.4 13.5 L43.3 25 M23.4 13.5 L0 50 M-23.4 13.5 L0 50 M-23.4 13.5 L-43.3 25 M-23.4 13.5 L-43.3 -25";
const SIDES = [
  { n: "8", x: 22.2, y: -9.6 },
  { n: "14", x: 0, y: 29 },
  { n: "2", x: -22.2, y: -9.6 },
];
/** From the top of the picture down to the bottom corner, as a share of it. */
const FOOT = 104 / 108;

/** Thrown in until it settles; the bolt lands; then it is gone. */
const ROLL = 1150;
const STRIKE = 1850;
const OUT = 640;

const PUFFS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const RAYS = [0, 1, 2, 3, 4, 5, 6, 7];

/** A steady "random" number in [0, 1) for piece `i`. */
const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * "rolling dice": a d20 is thrown in from the side of the screen, bounces
 * along the line and rolls to a stop on 20. A beat later lightning strikes it
 * and blasts it off the screen, leaving a puff of smoke. Under three seconds,
 * once per hover.
 *
 * `word` is the word's box on screen when it was hovered. With `free` (no
 * words after it on its line) the die lands just after it, on the baseline;
 * otherwise, or without the room, on top of the word.
 */
export default function D20({ word, free, onDone }: { word: DOMRect; free: boolean; onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);

  useLayoutEffect(() => {
    done.current = onDone;
  });

  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const die = root.querySelector<HTMLElement>(".dz-die")!;
    const hop = root.querySelector<HTMLElement>(".dz-hop")!;
    const spin = root.querySelector<SVGSVGElement>(".dz-spin")!;
    const face = root.querySelector<SVGGElement>(".dz-face")!;
    const num = root.querySelector<SVGTextElement>(".dz-num")!;
    const glint = root.querySelector<SVGSVGElement>(".dz-glint")!;
    const zap = root.querySelector<SVGPathElement>(".dz-zap")!;
    const bolt = root.querySelector<SVGSVGElement>(".dz-bolt")!;
    const strokes = [...bolt.querySelectorAll<SVGPathElement>("path")];
    const flash = root.querySelector<HTMLElement>(".dz-flash")!;
    const smoke = root.querySelector<SVGSVGElement>(".dz-smoke")!;
    const puffs = [...smoke.querySelectorAll<SVGCircleElement>(".dz-puff")];
    const burst = smoke.querySelector<SVGGElement>(".dz-burst")!;

    const line = word.height;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const anims: Animation[] = [];
    const out = "cubic-bezier(0.23, 1, 0.32, 1)";

    // Where it comes to rest.
    const D = Math.round(Math.min(150, Math.max(72, line * 1.25)));
    die.style.width = `${D}px`;
    die.style.height = `${D}px`;
    const after = free && word.right + line * 0.35 + D <= vw - 12;
    const cx = after
      ? word.right + line * 0.35 + D / 2
      : Math.max(D / 2 + 8, Math.min(word.left + word.width / 2, vw - D / 2 - 8));
    const base = after ? word.top + line * 0.74 : word.top + line * 0.22;
    const x1 = cx - D / 2;
    const y1 = base - D * FOOT;
    const at = (x: number) => `translate(${x}px, ${y1}px)`;

    // The throw: in from off the left edge, a high bounce, a low one, a skip,
    // spinning clockwise as it goes right and rocking still at the end.
    const H = Math.min(220, line * 1.5);
    const fall = "cubic-bezier(0.55, 0, 1, 0.45)";
    const rise = "cubic-bezier(0, 0.55, 0.45, 1)";
    anims.push(
      die.animate([{ transform: at(-D * 1.4) }, { transform: at(x1) }], {
        duration: ROLL,
        easing: "cubic-bezier(0.25, 0.65, 0.4, 1)",
        fill: "both",
      }),
      hop.animate(
        [
          { transform: `translateY(${-H}px)`, offset: 0, easing: fall },
          { transform: "translateY(0)", offset: 0.34, easing: rise },
          { transform: `translateY(${-H * 0.4}px)`, offset: 0.52, easing: fall },
          { transform: "translateY(0)", offset: 0.68, easing: rise },
          { transform: `translateY(${-H * 0.12}px)`, offset: 0.77, easing: fall },
          { transform: "translateY(0)", offset: 0.85 },
          { transform: "translateY(0)", offset: 1 },
        ],
        { duration: ROLL, fill: "both" },
      ),
      spin.animate(
        [
          { transform: "rotate(-1020deg)", offset: 0, easing: "cubic-bezier(0.3, 0.5, 0.4, 1)" },
          { transform: "rotate(8deg)", offset: 0.86, easing: "ease-in-out" },
          { transform: "rotate(-4deg)", offset: 0.93, easing: "ease-in-out" },
          { transform: "rotate(0deg)", offset: 1 },
        ],
        { duration: ROLL, fill: "both" },
      ),
      // 20: the face pops and glints.
      face.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.22)", offset: 0.35 }, { transform: "scale(1)" }],
        { duration: 380, delay: ROLL - 40, easing: "ease-out" },
      ),
      glint.animate(
        [
          { transform: "scale(0.7)", opacity: 0 },
          { transform: "scale(1)", opacity: 1, offset: 0.3 },
          { transform: "scale(1.25)", opacity: 0 },
        ],
        { duration: 460, delay: ROLL - 40, easing: out, fill: "both" },
      ),
    );

    // The numbers flick past while it rolls, slowing, and it comes up 20.
    const timers: number[] = [];
    for (let t = 0, step = 48, i = 0; t < ROLL - 140; t += step, step *= 1.14, i++) {
      const n = String(1 + Math.floor(rnd(i, 4) * 19));
      timers.push(window.setTimeout(() => (num.textContent = n), t));
    }
    timers.push(window.setTimeout(() => (num.textContent = "20"), ROLL - 60));

    // The bolt: from above the screen, a little to the left, jagged all the
    // way down to the die's top corner, with two forks.
    const top = y1 + D * 0.05;
    const x0 = cx - Math.min(vw * 0.12, 170);
    const sway = Math.min(110, line * 1.1);
    const pts: [number, number][] = [];
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      const j = i === 0 || i === 8 ? 0 : (rnd(i, 7) - 0.5) * sway * (1 - f * 0.5);
      pts.push([x0 + (cx - x0) * f + j, -12 + (top + 12) * f]);
    }
    const seg = (top + 12) / 8;
    const fork = (p: [number, number], dir: number) =>
      `M${p[0]} ${p[1]} L${p[0] + dir * sway * 0.45} ${p[1] + seg * 0.9} L${p[0] + dir * sway * 0.3} ${p[1] + seg * 1.5} L${p[0] + dir * sway * 0.8} ${p[1] + seg * 2.3}`;
    const main = `M${pts.map((p) => `${p[0]} ${p[1]}`).join(" L")}`;
    const d = [main, fork(pts[3], 1), fork(pts[5], -1)];
    bolt.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
    const thick = Math.min(12, Math.max(6, line * 0.11));
    strokes.forEach((p, i) => {
      p.setAttribute("d", d[i % 3]);
      // Three outer strokes in ink, three cores in the page colour; forks thinner.
      const w = (i < 3 ? thick : thick * 0.16) * (i % 3 === 0 ? 1 : 0.6);
      p.setAttribute("stroke-width", String(w));
      anims.push(
        p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: 90,
          delay: STRIKE - 90 + (i % 3 === 0 ? 0 : 30),
          easing: "linear",
          fill: "both",
        }),
      );
    });
    anims.push(
      bolt.animate(
        [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: 0.25 },
          { opacity: 0.1, offset: 0.33 },
          { opacity: 1, offset: 0.42 },
          { opacity: 1, offset: 0.7 },
          { opacity: 0, offset: 1 },
        ],
        { duration: 440, delay: STRIKE - 90, fill: "forwards" },
      ),
      // A soft flash, twice, not a strobe.
      flash.animate(
        [
          { opacity: 0 },
          { opacity: 0.13, offset: 0.12 },
          { opacity: 0.03, offset: 0.3 },
          { opacity: 0.09, offset: 0.42 },
          { opacity: 0 },
        ],
        { duration: 380, delay: STRIKE, fill: "forwards" },
      ),
      // The die lights up, then it is blasted up and off to the right.
      zap.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.2, offset: 0.55 }, { opacity: 1 }], {
        duration: 150,
        delay: STRIKE,
        fill: "forwards",
      }),
      die.animate([{ transform: at(x1) }, { transform: at(vw + D * 1.5) }], {
        duration: OUT,
        delay: STRIKE + 70,
        easing: "cubic-bezier(0.3, 0.6, 0.5, 1)",
        fill: "forwards",
      }),
      hop.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-(y1 + D * 2)}px)` }], {
        duration: OUT,
        delay: STRIKE + 70,
        easing: "cubic-bezier(0.15, 0.85, 0.4, 1)",
        fill: "forwards",
      }),
      spin.animate([{ transform: "rotate(0deg) scale(1)" }, { transform: "rotate(1080deg) scale(1.2)" }], {
        duration: OUT,
        delay: STRIKE + 70,
        easing: "cubic-bezier(0.2, 0.6, 0.4, 1)",
        fill: "forwards",
      }),
    );

    // Smoke where it stood, and a crack of light.
    smoke.style.width = `${D * 2}px`;
    smoke.style.height = `${D * 2}px`;
    smoke.style.transform = `translate(${cx - D}px, ${y1 + D / 2 - D}px)`;
    puffs.forEach((el, i) => {
      const a = (i / puffs.length) * Math.PI * 2 + rnd(i, 1);
      const r = 34 + 30 * rnd(i, 2);
      anims.push(
        el.animate(
          [
            { transform: "translate(0, 0) scale(0.3)", opacity: 0 },
            { transform: `translate(${Math.cos(a) * r * 0.4}px, ${Math.sin(a) * r * 0.4}px) scale(0.9)`, opacity: 1, offset: 0.2 },
            { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r - 26}px) scale(1.3)`, opacity: 0 },
          ],
          { duration: 760 + 200 * rnd(i, 3), delay: STRIKE + 40 + i * 25, easing: out, fill: "both" },
        ),
      );
    });
    anims.push(
      burst.animate(
        [
          { transform: "scale(0.7)", opacity: 0 },
          { transform: "scale(1)", opacity: 1, offset: 0.25 },
          { transform: "scale(1.35)", opacity: 0 },
        ],
        { duration: 360, delay: STRIKE + 20, easing: out, fill: "both" },
      ),
    );

    Promise.all(anims.map((a) => a.finished))
      .then(() => done.current())
      .catch(() => {});
    return () => {
      anims.forEach((a) => a.cancel());
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [word, free]);

  return createPortal(
    <div ref={box} className="dz" aria-hidden>
      <div className="dz-flash" />
      <svg className="dz-smoke" viewBox="-100 -100 200 200" fill="none" stroke="currentColor" strokeWidth="3">
        <g className="dz-burst" strokeLinecap="round">
          {RAYS.map((i) => {
            const a = (i / RAYS.length) * Math.PI * 2;
            return (
              <path
                key={i}
                d={`M${Math.cos(a) * 62} ${Math.sin(a) * 62} L${Math.cos(a) * 84} ${Math.sin(a) * 84}`}
              />
            );
          })}
        </g>
        {PUFFS.map((i) => (
          <circle key={i} className="dz-puff dz-bg" cx={0} cy={0} r={18 + 12 * rnd(i, 5)} />
        ))}
      </svg>
      <div className="dz-die">
        <div className="dz-hop">
          <svg className="dz-spin" viewBox="-54 -54 108 108" fill="none" stroke="currentColor" strokeLinejoin="round">
            <path className="dz-bg" d={HEX} strokeWidth="3.4" />
            <path d={EDGES} strokeWidth="2.2" />
            {SIDES.map((s) => (
              <text key={s.n} className="dz-side" x={s.x} y={s.y} stroke="none">
                {s.n}
              </text>
            ))}
            <g className="dz-face">
              <path d={FACE} fill="currentColor" strokeWidth="2.2" />
              <text className="dz-num" x={0} y={7.6} stroke="none">
                7
              </text>
            </g>
            <path className="dz-zap" d={HEX} fill="currentColor" stroke="none" />
          </svg>
          <svg className="dz-glint" viewBox="-54 -54 108 108" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M0 -60 L0 -72 M52 -30 L62 -36 M52 30 L62 36 M-52 30 L-62 36 M-52 -30 L-62 -36" />
          </svg>
        </div>
      </div>
      <svg className="dz-bolt" fill="none" strokeLinejoin="miter" strokeMiterlimit={6}>
        {/* the outer strokes in ink, then their cores in the page colour */}
        <path pathLength={1} strokeDasharray="1 1" stroke="currentColor" />
        <path pathLength={1} strokeDasharray="1 1" stroke="currentColor" />
        <path pathLength={1} strokeDasharray="1 1" stroke="currentColor" />
        <path pathLength={1} strokeDasharray="1 1" className="dz-core" />
        <path pathLength={1} strokeDasharray="1 1" className="dz-core" />
        <path pathLength={1} strokeDasharray="1 1" className="dz-core" />
      </svg>
    </div>,
    document.body,
  );
}
