"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  along,
  clamp,
  easeInOutCubic,
  easeInOutSine,
  figurePoints,
  grainCount,
  homeOn,
  leftToRight,
  morph,
  pose,
  resample,
  setGhost,
  textPoints,
  topToBottom,
  type Pt,
} from "./dust";
import { ASTRONAUT, FigureSvg } from "./figures";

/**
 * "spacing out": the words come apart into dust, the dust becomes the
 * astronaut from the entrance, and he drifts once around the page with a
 * thought bubble (… then a pencil, code, a checklist: the good ideas). Then he floats back,
 * comes apart again, and the dust settles into the words.
 *
 * While he is out the words stay as an outline, so the sentence still reads.
 * A click, a tap, Enter or Escape calls him back early.
 *
 * The dust (see dust.ts) runs the words' points left to right and his top to
 * bottom, so the start of the phrase becomes his helmet and the end of it his
 * boots.
 *
 * With reduced motion none of that happens: he just appears, still, by the
 * words while they are hovered or tapped.
 */

type Phase = "home" | "leaving" | "out" | "returning" | "still";
const LAP_MS = 15000;
const FLY_HOME_MS = 900;

/** The drawing's box (see FloatingFigure). */
const [, , VB_W, VB_H] = ASTRONAUT.vb;

/** His width on screen; the height follows the drawing. */
function sizeOf() {
  const W = Math.round(clamp(window.innerWidth * 0.11, 96, 168));
  return { W, H: Math.round((W * VB_H) / VB_W) };
}

/** The room he has: his bubble sits above his helmet and a little right. */
function room(W: number, H: number) {
  return {
    x0: 12,
    x1: Math.max(12, window.innerWidth - W * 1.3 - 12),
    y0: H * 0.5 + 12,
    y1: Math.max(H * 0.5 + 12, window.innerHeight - H - 12),
  };
}

/** Out to three corners of the screen, in order round it, and home again. */
function lap(home: Pt, W: number, H: number): Pt[] {
  const b = room(W, H);
  const corners = [
    [0.1, 0.12],
    [0.9, 0.1],
    [0.88, 0.9],
    [0.12, 0.86],
  ];
  const start = Math.floor(Math.random() * 4);
  const dir = Math.random() < 0.5 ? 1 : 3;
  const stops = [0, 1, 2].map((k) => {
    const [fx, fy] = corners[(start + k * dir) % 4];
    return {
      x: b.x0 + (b.x1 - b.x0) * clamp(fx + (Math.random() - 0.5) * 0.12, 0, 1),
      y: b.y0 + (b.y1 - b.y0) * clamp(fy + (Math.random() - 0.5) * 0.12, 0, 1),
    };
  });
  return [home, ...stops, home];
}

/** What he thinks about, in turn, on a 24-unit grid. */
const THOUGHTS = [
  <g key="dots" fill="currentColor" stroke="none">
    <circle cx="6" cy="12" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="18" cy="12" r="1.7" />
  </g>,
  <g key="design">
    <path d="M5 19.5l1-4.2L16.3 5a1.6 1.6 0 0 1 2.3 0l.4.4a1.6 1.6 0 0 1 0 2.3L8.7 18z" />
    <path d="M14.5 6.8l2.7 2.7" />
  </g>,
  <g key="code">
    <path d="M8 7.5L3.5 12 8 16.5" />
    <path d="M16 7.5l4.5 4.5-4.5 4.5" />
    <path d="M13.6 5.5l-3.2 13" />
  </g>,
  <g key="plan">
    <path d="M3.5 6.5l1.6 1.6L8 5.2" />
    <path d="M11 7h9.5" />
    <path d="M3.5 12.5l1.6 1.6L8 11.2" />
    <path d="M11 13h9.5" />
    <rect x="4" y="16.8" width="3.6" height="3.6" rx="0.6" />
    <path d="M11 18.6h6.5" />
  </g>,
];

/** The cloud: every circle stroked, then every circle filled over the
 *  strokes, which leaves a single outline round the whole shape. */
const PUFFS = [
  [36, 38, 16],
  [52, 26, 18],
  [70, 30, 15],
  [77, 46, 12],
  [59, 52, 14],
  [40, 52, 12],
  [20, 66, 5],
  [10, 76, 3],
];

export default function AstronautWord({ word }: { word: string }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("home");
  const btn = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const me = useRef({ W: 0, H: 0, x: 0, y: 0, r: 0, color: "" });
  const lastPointer = useRef("");

  // Each phase runs one animation and hands over to the next when it ends.
  useLayoutEffect(() => {
    const el = text.current;
    const cv = canvas.current;
    const f = fig.current;
    const b = body.current;
    if (phase === "home" || !el || !cv || !f || !b) return;
    const m = me.current;

    if (phase === "still" || phase === "leaving") {
      const { W, H } = sizeOf();
      const home = homeOn(el, W, H);
      const ink = getComputedStyle(btn.current?.parentElement ?? el).color;
      Object.assign(m, { W, H, x: home.x, y: home.y, r: 0, color: ink });
      f.style.width = `${W}px`;
      f.style.height = `${H}px`;

      if (phase === "still") {
        // Above the words if there is room, otherwise below them.
        const y = home.top - H - 12 > H * 0.5 ? home.top - H - 12 : home.bottom + 12;
        pose(f, b, home.x, clamp(y, 8, window.innerHeight - H - 8), 0);
        f.dataset.show = "still";
        f.dataset.think = "";
        return;
      }

      pose(f, b, home.x, home.y, 0);
      const n = grainCount();
      const from = leftToRight(resample(textPoints(el), n));
      const to = topToBottom(resample(figurePoints(ASTRONAUT, W, H, home.x, home.y), n));
      setGhost(btn.current, true);
      return morph(cv, from, to, ink, () => {
        f.dataset.show = "";
        setPhase("out");
      });
    }

    if (phase === "out") {
      f.dataset.think = "";
      const path = lap({ x: m.x, y: m.y }, m.W, m.H);
      const bx = room(m.W, m.H);
      const swing = Math.random() * Math.PI * 2;
      let raf = 0;
      const t0 = performance.now();
      const frame = (now: number) => {
        const t = clamp((now - t0) / LAP_MS, 0, 1);
        const p = along(path, easeInOutSine(t));
        const env = Math.sin(Math.PI * t);
        // Kept in the room, except near home, which may sit outside it.
        const x = env > 0.2 ? clamp(p.x, bx.x0, bx.x1) : p.x;
        const y = (env > 0.2 ? clamp(p.y, bx.y0, bx.y1) : p.y) + env * 7 * Math.sin(Math.PI * 8 * t);
        const r = env * (9 * Math.sin(Math.PI * 3.2 * t + swing) + 4 * Math.sin(Math.PI * 1.4 * t));
        Object.assign(m, { x, y, r });
        pose(f, b, x, y, r);
        if (t < 1) raf = requestAnimationFrame(frame);
        else setPhase("returning");
      };
      raf = requestAnimationFrame(frame);
      return () => cancelAnimationFrame(raf);
    }

    if (phase === "returning") {
      delete f.dataset.think;
      const home = homeOn(el, m.W, m.H);
      if (!home.visible) {
        // The words have scrolled away: he fades out and they come back.
        f.dataset.show = "fading";
        setGhost(btn.current, false);
        const id = window.setTimeout(() => setPhase("home"), 280);
        return () => clearTimeout(id);
      }
      let cancelMorph = () => {};
      let raf = 0;
      const from = { x: m.x, y: m.y, r: m.r };
      const dist = Math.hypot(home.x - from.x, home.y - from.y);
      const ms = dist < 4 ? 0 : clamp(dist * 1.4, 400, FLY_HOME_MS);
      const t0 = performance.now();
      const land = () => {
        delete f.dataset.show;
        const n = grainCount();
        const src = topToBottom(resample(figurePoints(ASTRONAUT, m.W, m.H, home.x, home.y), n));
        const dst = leftToRight(resample(textPoints(el), n));
        cancelMorph = morph(
          cv,
          src,
          dst,
          m.color,
          () => setPhase("home"),
          () => setGhost(btn.current, false),
        );
      };
      const frame = (now: number) => {
        const t = ms ? clamp((now - t0) / ms, 0, 1) : 1;
        const e = easeInOutCubic(t);
        const x = from.x + (home.x - from.x) * e;
        const y = from.y + (home.y - from.y) * e;
        const r = from.r * (1 - e);
        Object.assign(m, { x, y, r });
        pose(f, b, x, y, r);
        if (t < 1) raf = requestAnimationFrame(frame);
        else land();
      };
      raf = requestAnimationFrame(frame);
      return () => {
        cancelAnimationFrame(raf);
        cancelMorph();
      };
    }
  }, [phase]);

  function launch() {
    if (phase === "home") setPhase(reduced ? "still" : "leaving");
  }
  function recall() {
    if (phase === "out") setPhase("returning");
    else if (phase === "still") setPhase("home");
  }

  // Escape calls him back; so does a tap anywhere else, when he is still.
  useEffect(() => {
    if (phase !== "out" && phase !== "still") return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPhase((p) => (p === "out" ? "returning" : p === "still" ? "home" : p));
    };
    const tap = (e: PointerEvent) => {
      if (!btn.current?.contains(e.target as Node)) setPhase((p) => (p === "still" ? "home" : p));
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", tap);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", tap);
    };
  }, [phase]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="hw toy-astro"
        onPointerEnter={(e) => e.pointerType === "mouse" && launch()}
        onPointerLeave={(e) => e.pointerType === "mouse" && phase === "still" && setPhase("home")}
        onPointerDown={(e) => (lastPointer.current = e.pointerType)}
        onClick={() => (phase === "home" ? launch() : recall())}
        onBlur={() => phase === "still" && setPhase("home")}
      >
        <span ref={text}>{word}</span>
      </button>

      {phase !== "home" &&
        createPortal(
          <>
            <canvas ref={canvas} className="astro-dust" aria-hidden />
            <div ref={fig} className="astro" aria-hidden>
              <div className="astro-think">
                <svg viewBox="0 0 100 80" className="astro-cloud">
                  <g fill="none" stroke="currentColor" strokeWidth="3">
                    {PUFFS.map(([cx, cy, r]) => (
                      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
                    ))}
                  </g>
                  <g fill="var(--o-bg)">
                    {PUFFS.map(([cx, cy, r]) => (
                      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
                    ))}
                  </g>
                </svg>
                {THOUGHTS.map((g, i) => (
                  <svg
                    key={i}
                    viewBox="0 0 24 24"
                    className="astro-glyph"
                    style={{ ["--i" as string]: i }}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {g}
                  </svg>
                ))}
              </div>
              <div ref={body} className="astro-body">
                <FigureSvg fig={ASTRONAUT} />
              </div>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
