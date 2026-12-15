"use client";

import { useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  arcPath,
  clamp,
  figurePoints,
  grainCount,
  homeOn,
  leftToRight,
  morph,
  pose,
  resample,
  setGhost,
  setOff,
  textPoints,
  topToBottom,
  turn,
  type Pt,
} from "./dust";
import { DOVE, FigureSvg, PLANE, PLANE_HEADING, type Figure } from "./figures";

/**
 * A link whose word comes apart into dust and becomes something that carries
 * a message away: "email" a dove with a letter in its beak, "DM" a paper
 * plane that loops once and leaves. Once it is off the screen the word fills
 * back in. The link works as always meanwhile; a tap both plays it and opens
 * the link. With reduced motion it is just a link.
 */

export type Flight = "dove" | "plane";
type Phase = "home" | "leaving" | "flying";

/** Cruising speed in pixels a second; the time follows from the route. */
const FIGURES: Record<Flight, { fig: Figure; width: () => number; speed: number }> = {
  dove: { fig: DOVE, width: () => clamp(window.innerWidth * 0.1, 96, 160), speed: 420 },
  plane: { fig: PLANE, width: () => clamp(window.innerWidth * 0.065, 64, 110), speed: 520 },
};

/** Where it goes, as points for a smooth curve, from its centre at home. */
function route(flight: Flight, c: Pt): Pt[] {
  const vw = window.innerWidth;
  if (flight === "dove") {
    // Across and off the right edge; from near that edge, up and out the top
    // instead, so the flight isn't over before it starts.
    if (c.x > vw * 0.6) {
      return [c, { x: c.x + 70, y: c.y - 60 }, { x: c.x + 120, y: c.y - 200 }, { x: c.x + 150, y: c.y - 380 }, { x: c.x + 190, y: -260 }];
    }
    return [c, { x: c.x + 90, y: c.y - 60 }, { x: c.x + 250, y: c.y - 140 }, { x: c.x + 470, y: c.y - 200 }, { x: vw + 260, y: c.y - 330 }];
  }
  // The plane climbs up and right, loops the loop, and glides off, levelling.
  const r = 70;
  // Where the loop starts and ends: straight ahead along the nose, so it
  // leaves in the direction it was drawn facing.
  const e = { x: c.x + 100, y: c.y - 96 };
  const o = { x: e.x - r * Math.SQRT1_2, y: e.y - r * Math.SQRT1_2 }; // its centre
  const loop = [45, 0, -45, -90, -135, -180, -225, -270].map((deg) => ({
    x: o.x + r * Math.cos((deg * Math.PI) / 180),
    y: o.y + r * Math.sin((deg * Math.PI) / 180),
  }));
  return [
    c,
    { x: (c.x + e.x) / 2, y: (c.y + e.y) / 2 },
    ...loop,
    e,
    { x: e.x + 130, y: e.y - 100 },
    { x: e.x + 320, y: e.y - 160 },
    { x: Math.max(vw + 200, e.x + 520), y: e.y - 200 },
  ];
}

export default function FlyLink({ word, href, flight }: { word: string; href: string; flight: Flight }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("home");
  const link = useRef<HTMLAnchorElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const home = useRef({ x: 0, y: 0, W: 0, H: 0 });
  const { fig: figure, width, speed } = FIGURES[flight];

  useLayoutEffect(() => {
    const el = text.current;
    const cv = canvas.current;
    const f = fig.current;
    const b = body.current;
    if (phase === "home" || !el || !cv || !f || !b) return;

    if (phase === "leaving") {
      const W = Math.round(width());
      const H = Math.round((W * figure.vb[3]) / figure.vb[2]);
      const at = homeOn(el, W, H);
      home.current = { x: at.x, y: at.y, W, H };
      f.style.width = `${W}px`;
      f.style.height = `${H}px`;
      pose(f, b, at.x, at.y, 0);
      const ink = getComputedStyle(link.current?.parentElement ?? el).color;
      const n = Math.round(grainCount() * 0.7);
      const from = leftToRight(resample(textPoints(el), n));
      const to = topToBottom(resample(figurePoints(figure, W, H, at.x, at.y), n));
      setGhost(link.current, true);
      return morph(cv, from, to, ink, () => {
        f.dataset.show = "";
        setPhase("flying");
      });
    }

    // Flying: at an even speed along the route once it gets going. The plane
    // turns its nose towards where it is heading, easing round rather than
    // snapping; the dove flaps (CSS) and bobs.
    const { x, y, W, H } = home.current;
    const path = arcPath(route(flight, { x: x + W / 2, y: y + H / 2 }));
    // setOff() spends a little extra time getting going: allow for it.
    const ms = clamp((path.total / speed) * 1100, 2200, 5200);
    let heading = flight === "plane" ? PLANE_HEADING : 0;
    let raf = 0;
    let back = 0;
    const t0 = performance.now();
    let last = t0;
    const frame = (now: number) => {
      const t = clamp((now - t0) / ms, 0, 1);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = path.at(setOff(t));
      let r = 0;
      let bob = 0;
      if (flight === "plane") {
        // A light filter: the curve is smooth, this only takes the edge off.
        heading += turn(heading, p.angle) * (1 - Math.exp(-dt * 30));
        r = heading - PLANE_HEADING;
      } else {
        // Tilted a little towards where it's going, bobbing with the wingbeat.
        heading += turn(heading, p.angle) * (1 - Math.exp(-dt * 6));
        bob = Math.sin(t * Math.PI * 2 * 3.5) * 6;
        r = clamp(heading, -50, 15) * 0.45 + Math.sin(t * Math.PI * 2 * 3.5 + 1.2) * 3;
      }
      pose(f, b, p.x - W / 2, p.y - H / 2 + bob, r);
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        delete f.dataset.show;
        setGhost(link.current, false);
        back = window.setTimeout(() => setPhase("home"), 400);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(back);
    };
  }, [phase, flight, figure, width, speed]);

  function launch() {
    if (phase === "home" && !reduced) setPhase("leaving");
  }

  const external = /^https?:/.test(href);
  return (
    <>
      <a
        ref={link}
        href={href}
        className="about-link fly-link"
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        onPointerEnter={(e) => e.pointerType === "mouse" && launch()}
        onClick={launch}
      >
        <span ref={text}>{word}</span>
      </a>

      {phase !== "home" &&
        createPortal(
          <>
            <canvas ref={canvas} className="astro-dust" aria-hidden />
            <div ref={fig} className="astro flyer" data-flight={flight} aria-hidden>
              <div ref={body} className="astro-body">
                <FigureSvg fig={figure} />
              </div>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
