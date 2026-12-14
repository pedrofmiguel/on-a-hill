// The dust that words turn into, and that turns into drawings.
//
// Both ends of a morph are sampled into points: the words are drawn off
// screen in the page's own font, where the browser laid them out, and a
// drawing is rasterised at its size on screen. A canvas over the page then
// moves one grain per point from one shape to the other.

import type { Figure } from "./figures";

export type Pt = { x: number; y: number };

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
export const easeInSine = (t: number) => 1 - Math.cos((t * Math.PI) / 2);

/** How many grains: fewer on small screens. */
export const grainCount = () => (window.innerWidth < 700 ? 800 : 1500);

const GRAIN_MS = 720; // one grain's trip
const SPREAD_MS = 520; // from the first grain setting off to the last
const JITTER_MS = 120;

export function setGhost(el: Element | null, on: boolean) {
  el?.toggleAttribute("data-ghost", on);
}

/** The box round some text, on screen; and whether any of it is visible. */
export function textBox(text: HTMLElement) {
  const rs = [...text.getClientRects()];
  const left = Math.min(...rs.map((r) => r.left));
  const right = Math.max(...rs.map((r) => r.right));
  const top = Math.min(...rs.map((r) => r.top));
  const bottom = Math.max(...rs.map((r) => r.bottom));
  return { left, right, top, bottom, visible: bottom > 0 && top < window.innerHeight };
}

/** Where a W×H figure stands when it is the text: centred on it, on screen. */
export function homeOn(text: HTMLElement, W: number, H: number) {
  const b = textBox(text);
  return {
    ...b,
    x: clamp((b.left + b.right) / 2 - W / 2, 8, window.innerWidth - W - 8),
    y: clamp((b.top + b.bottom) / 2 - H / 2, 8, window.innerHeight - H - 8),
  };
}

function pixels(ctx: CanvasRenderingContext2D, w: number, h: number, step: number, ox: number, oy: number) {
  const data = ctx.getImageData(0, 0, w, h).data;
  const out: Pt[] = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 110) out.push({ x: x + ox, y: y + oy });
    }
  }
  return out;
}

/** The text of an element (one text node) as points, word by word. */
export function textPoints(text: HTMLElement): Pt[] {
  const node = text.firstChild;
  if (!(node instanceof Text)) return [];
  const cs = getComputedStyle(text);
  const size = parseFloat(cs.fontSize);
  const range = document.createRange();
  const words: { s: string; r: DOMRect }[] = [];
  for (const m of node.data.matchAll(/\S+/g)) {
    const at = m.index ?? 0;
    range.setStart(node, at);
    range.setEnd(node, at + m[0].length);
    const r = range.getClientRects()[0];
    if (r) words.push({ s: m[0], r });
  }
  if (!words.length) return [];

  const pad = Math.ceil(size * 0.4);
  const ox = Math.floor(Math.min(...words.map((w) => w.r.left))) - pad;
  const oy = Math.floor(Math.min(...words.map((w) => w.r.top))) - pad;
  const w = Math.ceil(Math.max(...words.map((x) => x.r.right))) + pad - ox;
  const h = Math.ceil(Math.max(...words.map((x) => x.r.bottom))) + pad - oy;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = cs.letterSpacing;
  ctx.textBaseline = "alphabetic";
  for (const { s, r } of words) {
    const m = ctx.measureText(s);
    const asc = m.fontBoundingBoxAscent || size * 0.9;
    const desc = m.fontBoundingBoxDescent || size * 0.25;
    // A text range's box is the font's content area, centred on its line.
    const baseline = r.top + (r.height - (asc + desc)) / 2 + asc;
    ctx.fillText(s, r.left - ox, baseline - oy);
  }
  return pixels(ctx, w, h, Math.max(1, Math.round(size / 36)), ox, oy);
}

/** A drawing as points, at W×H on screen, placed at (ox, oy). Down-stroke
 *  wings are left out: the dust always forms the first frame. */
export function figurePoints(fig: Figure, W: number, H: number, ox: number, oy: number): Pt[] {
  const c = document.createElement("canvas");
  c.width = Math.ceil(W);
  c.height = Math.ceil(H);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const [vx, vy, vw, vh] = fig.vb;
  const sx = W / vw;
  const sy = H / vh;
  ctx.setTransform(sx, 0, 0, sy, -vx * sx, -vy * sy);
  ctx.lineWidth = fig.stroke;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const part of fig.parts) {
    if (part.wing === "down" || part.kind === "under") continue;
    const p = new Path2D(part.d);
    if (part.kind === "ink") ctx.fill(p, "evenodd");
    else ctx.stroke(p);
  }
  return pixels(ctx, c.width, c.height, 1, ox, oy);
}

/** Exactly n points: a random pick when there are more, repeats when fewer. */
export function resample(pts: Pt[], n: number): Pt[] {
  if (!pts.length) return [];
  if (pts.length < n) {
    return Array.from({ length: n }, (_, i) => pts[i < pts.length ? i : Math.floor(Math.random() * pts.length)]);
  }
  const a = pts.slice();
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (a.length - i));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export const leftToRight = (pts: Pt[]) => pts.sort((a, b) => a.x - b.x);
/** Top to bottom, loosely, so the stream doesn't look ruled. */
export const topToBottom = (pts: Pt[]) =>
  pts
    .map((p) => ({ p, k: p.y + (Math.random() - 0.5) * 24 }))
    .sort((a, b) => a.k - b.k)
    .map((o) => o.p);

/**
 * Moves each grain from `from[i]` to `to[i]` on a curved path, setting off in
 * index order. Calls `nearEnd` about 300ms before the last grain lands, then
 * `done`. Returns a cancel function.
 */
export function morph(
  cv: HTMLCanvasElement,
  from: Pt[],
  to: Pt[],
  color: string,
  done: () => void,
  nearEnd?: () => void,
) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  cv.style.width = `${vw}px`;
  cv.style.height = `${vh}px`;
  cv.width = Math.round(vw * dpr);
  cv.height = Math.round(vh * dpr);
  const ctx = cv.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = color;

  const n = Math.min(from.length, to.length);
  const grains = Array.from({ length: n }, (_, i) => {
    const a = from[i];
    const b = to[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const bend = (Math.random() - 0.5) * 0.35;
    return {
      a,
      b,
      // A control point off to one side and a little up, so each grain arcs.
      cx: (a.x + b.x) / 2 - dy * bend,
      cy: (a.y + b.y) / 2 + dx * bend - Math.min(140, dist * 0.3),
      delay: (i / n) * SPREAD_MS + Math.random() * JITTER_MS,
    };
  });
  const total = SPREAD_MS + JITTER_MS + GRAIN_MS;
  let warned = false;
  let raf = 0;
  const t0 = performance.now();

  const frame = (now: number) => {
    const t = now - t0;
    ctx.clearRect(0, 0, vw, vh);
    for (const g of grains) {
      const k = clamp((t - g.delay) / GRAIN_MS, 0, 1);
      const e = easeInOutCubic(k);
      const u = 1 - e;
      const x = u * u * g.a.x + 2 * u * e * g.cx + e * e * g.b.x;
      const y = u * u * g.a.y + 2 * u * e * g.cy + e * e * g.b.y;
      const s = 1.5 + 1.3 * Math.sin(Math.PI * k);
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    if (!warned && t > total - 300) {
      warned = true;
      nearEnd?.();
    }
    if (t < total) {
      raf = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, vw, vh);
      done();
    }
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, vw, vh);
  };
}

/** A point on a Catmull-Rom curve through `pts`, at u in [0, 1]. */
export function along(pts: Pt[], u: number): Pt {
  const segs = pts.length - 1;
  const f = clamp(u, 0, 1) * segs;
  const i = Math.min(segs - 1, Math.floor(f));
  const t = f - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(pts.length - 1, i + 2)];
  const c = (a: number, b: number, c2: number, d: number) =>
    0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (-a + 3 * b - 3 * c2 + d) * t * t * t);
  return { x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y) };
}

/**
 * The curve through `pts`, walked by distance rather than by segment, so the
 * speed doesn't jump where one stretch is longer than the next. `at` takes the
 * share of the length travelled (0 to 1) and gives a point and the direction
 * of travel there, in degrees; `total` is the length in pixels.
 */
export function arcPath(pts: Pt[], samples = 600) {
  const P: Pt[] = [];
  const L: number[] = [0];
  for (let i = 0; i <= samples; i++) P.push(along(pts, i / samples));
  for (let i = 1; i <= samples; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y));
  const total = L[samples] || 1;
  const at = (s: number) => {
    const d = clamp(s, 0, 1) * total;
    let lo = 0;
    let hi = samples;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (L[mid] < d) lo = mid;
      else hi = mid;
    }
    const a = P[lo];
    const b = P[hi];
    const f = (d - L[lo]) / (L[hi] - L[lo] || 1);
    return {
      x: a.x + (b.x - a.x) * f,
      y: a.y + (b.y - a.y) * f,
      angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
    };
  };
  return { at, total };
}

/** Distance travelled by time t (both 0 to 1) when setting off slowly: the
 *  speed builds over the first `a` of the time, then holds. */
export function setOff(t: number, a = 0.25) {
  const v0 = 0.2;
  const total = v0 * a + ((1 - v0) * a) / 2 + (1 - a);
  const s = t < a ? v0 * t + ((1 - v0) * t * t) / (2 * a) : v0 * a + ((1 - v0) * a) / 2 + (t - a);
  return s / total;
}

/** The shortest turn from angle `from` to angle `to`, in degrees. */
export const turn = (from: number, to: number) => ((to - from + 540) % 360) - 180;

export function pose(fig: HTMLElement, body: HTMLElement, x: number, y: number, r: number) {
  fig.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  body.style.transform = `rotate(${r}deg)`;
}
