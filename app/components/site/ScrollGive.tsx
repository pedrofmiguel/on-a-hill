"use client";

import { useEffect } from "react";

/**
 * A little give while scrolling. The scroll itself stays the browser's own;
 * the blocks marked `data-give` trail it by a few pixels on a spring, the ones
 * lower on the screen a little more, and settle with a small bounce when the
 * page stops. It writes only `translate`, so it never touches layout, and it
 * sleeps whenever the page is still.
 *
 * Off for anyone asking for reduced motion, and on touch screens, which
 * already have their own momentum.
 */

/** Spring stiffness, and damping a touch under critical for a small bounce. */
const K = 170;
const C = 17;
/** Pixels of trail per px/s of scroll speed, and the most it may trail. */
const GAIN = 0.005;
const MAX = 8;
/** How much more the bottom of the screen trails than the top. */
const SPREAD = 1.2;

export default function ScrollGive() {
  useEffect(() => {
    const off = "(prefers-reduced-motion: reduce), (hover: none), (pointer: coarse)";
    if (window.matchMedia(off).matches) return;
    const els = [...document.querySelectorAll<HTMLElement>("[data-give]")];
    if (!els.length) return;

    const st = els.map(() => ({ x: 0, v: 0 }));
    let raf = 0;
    let lastT = 0;
    let lastY = window.scrollY;
    let vel = 0;

    const frame = (t: number) => {
      const dt = lastT ? Math.min((t - lastT) / 1000, 1 / 30) : 1 / 60;
      lastT = t;
      const y = window.scrollY;
      vel += ((y - lastY) / dt - vel) * 0.3;
      lastY = y;

      // Read every position first, then write, so the frame lays out once.
      const vh = window.innerHeight;
      const tops = els.map((el, i) => el.getBoundingClientRect().top - st[i].x);
      let moving = Math.abs(vel) > 2;
      els.forEach((el, i) => {
        const s = st[i];
        const reach = 1 + SPREAD * Math.min(1, Math.max(0, tops[i] / vh));
        const cap = MAX * reach;
        const target = Math.max(-cap, Math.min(cap, vel * GAIN * reach));
        s.v += (-K * (s.x - target) - C * s.v) * dt;
        s.x += s.v * dt;
        if (Math.abs(s.x) > 0.05 || Math.abs(s.v) > 0.5) moving = true;
        else s.x = s.v = 0;
        el.style.translate = s.x ? `0 ${s.x.toFixed(2)}px` : "";
      });

      if (moving) raf = requestAnimationFrame(frame);
      else {
        raf = 0;
        lastT = 0;
        vel = 0;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      els.forEach((el) => (el.style.translate = ""));
    };
  }, []);

  return null;
}
