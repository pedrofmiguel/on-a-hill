import type { PointerEvent as ReactPointerEvent } from "react";

// The rail's physics. Plain TypeScript, no React: it writes transforms straight
// onto the SVG and the garment links every frame, and sleeps when everything
// has settled so an idle page costs nothing.
//
// Units are the rig's own: the bar runs 0..1100, y grows downwards, and the
// whole rig is scaled to the window in `layout()`.

/** Where each garment's hook sits on the bar. */
export const PIV = [146, 392, 638, 884];
/**
 * Where the headphones hang over the bar, past the knit: not a page, a link
 * out. They swing like the clothes, on a shorter, quicker pendulum.
 */
export const PHONES_X = 1032;
const P_HALF = 36;
const P_LEN = 96;
const P_STIFF = 42;
/**
 * When the headphones start their drop on the entrance: after the clothes
 * have landed and the shoes have dropped onto the floor (globals.css,
 * `.shoes[data-drop]`), so they are the last thing in.
 */
const P_DROP = 2.95;
/** Half the garment's width, for brushing. */
const HALF = [94, 96, 58, 92];
/** Hook to hem, for brushing and for how far a piece lifts off. */
const LEN = [304, 244, 380, 240];
/** Pendulum stiffness: long trousers swing slowly, short knits quickly. */
const STIFF = [24, 32, 22, 30];
const N = PIV.length;

/** The bar's width in rig units. */
export const BAR = 1100;
/** Height the rig needs, in rig units, before the stage stretches to fill. */
const HL = 600;

type Rack = { x: number; vx: number; ax: number; y: number; vy: number; t0: number; caught: boolean };
type Cloth = "fall" | "spring" | "lift" | "gone";
type Garment = {
  th: number; om: number; // swing angle and speed
  tt: number; tv: number; // swing tag, a plumb pendulum of its own
  hOn: boolean; hy: number; hvy: number; ht: number; kick: number; // the hanger arriving
  cs: Cloth; cy: number; cv: number; ct: number; target: number; lt: number; // the cloth on it
  dir: number; off: number; inB: boolean;
};

export type RailEls = {
  wrap: HTMLElement;
  stage: HTMLElement;
  rig: HTMLElement;
  bar: SVGGElement;
  ropeA: SVGLineElement;
  ropeB: SVGLineElement;
  foot: HTMLElement | null;
  pieces: (HTMLElement | null)[];
  cloths: (SVGGElement | null)[];
  tags: (SVGGElement | null)[];
  /** The headphones' link, pivoting where the band rests on the bar. */
  phones: HTMLElement | null;
};

export type RailHooks = {
  /** The entrance started (true) or finished (false). */
  onIntro: (running: boolean) => void;
  /** The clothes are off the rail: now is the moment to recolour. */
  onApply: (outfit: number) => void;
};

export function createRail(els: RailEls, hooks: RailHooks, reduced: boolean) {
  let alive = true;
  let sleeping = true;
  let raf = 0;
  let last = 0;
  let calm = 0;
  let time = 0;
  let pending: number | null = null;
  let introDone = true;
  let introEnd = 0;
  let L = { k: 1, rigX: 0, rest: 132 };
  let pm: { x: number; y: number; t: number } | null = null;
  const R: Rack = { x: 0, vx: 0, ax: 0, y: 132, vy: 0, t0: 0.25, caught: true };
  let G: Garment[] = [];
  // The headphones: their swing, their drop onto the bar (y is how far above
  // it they are, falling at vy), and whether a brush is over them.
  const P = { th: 0, om: 0, inB: false, falling: false, y: 0, vy: 0, ft: 0 };

  function layout() {
    const W = els.wrap.clientWidth || 1280;
    const vh = window.innerHeight || 900;
    const narrow = W < 700;
    const k = narrow
      ? (W - 12) / 1110
      : Math.max(0.6, Math.min(1.6, W / 1260, (vh - 200) / HL));
    const SW = Math.max(W, BAR * k + 32);
    const rigX = (SW - BAR * k) / 2;
    // On a tall window the rail would leave an empty band under the clothes:
    // the stage takes the free height instead and the ropes get longer. Not on
    // a phone, where long ropes were just an empty box under the header: there
    // the rail hangs close to it, the stage keeps its own height, and the list
    // under it takes up the slack (globals.css, `.legend`).
    const top = els.wrap.getBoundingClientRect().top + window.scrollY;
    const foot = els.foot ? els.foot.offsetHeight : 120;
    const H = narrow ? HL * k : Math.max(HL * k, vh - top - foot);
    const extra = H / k - HL;
    const rest = narrow ? 104 : 132 + Math.min(260, Math.max(0, extra) * 0.42);
    L = { k, rigX, rest };
    els.stage.style.width = `${SW}px`;
    els.stage.style.height = `${Math.floor(H)}px`;
    els.rig.style.transform = `translate(${rigX.toFixed(1)}px,0) scale(${k.toFixed(4)})`;
    // A resize mid-swing moves the rest point; the spring carries the bar to it.
    for (let i = 0; i < G.length; i++) G[i].off = -(rest + LEN[i] + 120);
  }

  function start(skip: boolean) {
    time = 0;
    pending = null;
    calm = 0;
    const rest = L.rest;
    Object.assign(R, { x: 0, vx: 0, ax: 0, y: rest, vy: 0, t0: 0.25, caught: true });
    if (!skip) {
      R.y = -26;
      R.caught = false;
    }
    G = [];
    // Skipped, they are simply on the bar. Otherwise they wait out of sight
    // above the stage and drop last of all.
    Object.assign(P, { th: 0, om: 0, falling: !skip, y: -(rest + 300), vy: 0, ft: P_DROP });
    let lastFall = 0;
    for (let i = 0; i < N; i++) {
      const dir = i % 2 ? 1 : -1;
      const off = -(rest + LEN[i] + 120);
      const ct = 1.5 + i * 0.14 + Math.random() * 0.04;
      lastFall = Math.max(lastFall, ct);
      G.push({
        th: skip ? (Math.random() - 0.5) * 0.04 : 0, om: 0, tt: 0, tv: 0,
        hOn: skip, hy: 0, hvy: 0, ht: 0.95 + i * 0.08,
        kick: dir * (1.4 + Math.random() * 0.8),
        cs: skip ? "spring" : "fall", cy: skip ? 0 : off, cv: 0, ct, target: 0, lt: 0,
        dir, off, inB: false,
      });
    }
    introDone = skip;
    introEnd = Math.max(lastFall + 1.0, P_DROP + 1.0);
    hooks.onIntro(!skip);
    draw();
  }

  function step(h: number) {
    const t = time;
    if (t >= R.t0) {
      // Free fall until the ropes go taut, then a stiff spring that bounces.
      const ay = R.caught ? -640 * (R.y - L.rest) - 11 * R.vy : 2600;
      R.vy += ay * h;
      R.y += R.vy * h;
      if (!R.caught && R.y >= L.rest) {
        R.caught = true;
        R.vx += (Math.random() < 0.5 ? -1 : 1) * 55;
      }
    }
    R.ax = -8 * R.x - 1.1 * R.vx;
    R.vx += R.ax * h;
    R.x += R.vx * h;

    for (let i = 0; i < N; i++) {
      const g = G[i];
      if (!g.hOn && t >= g.ht) {
        g.hOn = true; g.hy = -44; g.hvy = 0; g.th = 0; g.om = g.kick;
      }
      if (g.hOn) {
        const a = -360 * g.hy - 19 * g.hvy;
        g.hvy += a * h; g.hy += g.hvy * h;
      }
      // The bar's sideways acceleration drags every hanger with it.
      const alpha = -STIFF[i] * Math.sin(g.th) - 1.35 * g.om + R.ax * 0.0034;
      g.om += alpha * h; g.th += g.om * h;

      if (g.cs === "fall") {
        if (t >= g.ct) {
          g.cv += 4200 * h; g.cy += g.cv * h;
          if (g.cy >= 0) {
            // Landing: the cloth stops dead, the hanger takes the blow and
            // swings, the tag flicks, and the whole bar dips.
            const v = g.cv;
            g.cy = 0; g.cv = v * 0.12; g.cs = "spring"; g.target = 0;
            g.om += g.dir * (0.45 + v * 0.0002);
            g.tv -= g.dir * 3;
            R.vy += 70;
          }
        }
      } else if (g.cs === "spring") {
        const a = -520 * (g.cy - g.target) - 17 * g.cv;
        g.cv += a * h; g.cy += g.cv * h;
      } else if (g.cs === "lift" && t >= g.lt) {
        g.cv -= 5600 * h; g.cy += g.cv * h;
        if (g.cy <= g.off) { g.cy = g.off; g.cv = 0; g.cs = "gone"; }
      }
      const ta = -60 * Math.sin(g.tt + g.th) - 2.6 * g.tv;
      g.tv += ta * h; g.tt += g.tv * h;
    }

    // The headphones: dropped onto the bar last, then dragged by it like
    // everything else on it. Landing, they bounce once, swing, and the bar dips.
    if (P.falling && t >= P.ft) {
      P.vy += 4200 * h; P.y += P.vy * h;
      if (P.y >= 0) {
        const v = P.vy;
        P.falling = false; P.y = 0; P.vy = -v * 0.12;
        P.om += (Math.random() < 0.5 ? -1 : 1) * (0.9 + v * 0.0004);
        R.vy += 60;
      }
    } else if (!P.falling) {
      const ay = -700 * P.y - 18 * P.vy;
      P.vy += ay * h; P.y += P.vy * h;
    }
    const pa = -P_STIFF * Math.sin(P.th) - 1.5 * P.om + R.ax * 0.0045;
    P.om += pa * h; P.th += P.om * h;
  }

  function after() {
    if (pending != null && G.every((g) => g.cs === "gone")) {
      const j = pending;
      pending = null;
      hooks.onApply(j);
      G.forEach((g, i) => {
        g.cs = "fall"; g.cy = g.off; g.cv = 0;
        g.ct = time + 0.25 + i * 0.1 + Math.random() * 0.03;
      });
    }
    if (!introDone && time > introEnd) {
      introDone = true;
      hooks.onIntro(false);
    }
  }

  function draw() {
    els.bar.setAttribute("transform", `translate(${R.x.toFixed(2)} ${R.y.toFixed(2)})`);
    const y2 = Math.max(12, R.y - 4).toFixed(2);
    els.ropeA.setAttribute("x2", (12 + R.x).toFixed(2));
    els.ropeA.setAttribute("y2", y2);
    els.ropeB.setAttribute("x2", (BAR - 12 + R.x).toFixed(2));
    els.ropeB.setAttribute("y2", y2);
    for (let i = 0; i < N; i++) {
      const g = G[i];
      const el = els.pieces[i];
      if (!g || !el) continue;
      el.style.visibility = g.hOn ? "visible" : "hidden";
      el.style.transform = `translate(${(PIV[i] + R.x - 110).toFixed(2)}px,${(R.y + g.hy - 10).toFixed(2)}px) rotate(${g.th.toFixed(4)}rad)`;
      els.cloths[i]?.setAttribute("transform", `translate(0 ${g.cy.toFixed(2)})`);
      els.tags[i]?.setAttribute("transform", `rotate(${(g.tt * 57.2958).toFixed(2)})`);
    }
    if (els.phones) {
      // The link's box is 120 x 260 with the pivot at (60, 20).
      els.phones.style.visibility = P.falling && time < P.ft ? "hidden" : "visible";
      els.phones.style.transform = `translate(${(PHONES_X + R.x - 60).toFixed(2)}px,${(R.y + P.y - 20).toFixed(2)}px) rotate(${P.th.toFixed(4)}rad)`;
    }
  }

  function settled() {
    if (!introDone || pending != null || Math.abs(R.vx) + Math.abs(R.vy) > 0.05) return false;
    if (P.falling || Math.abs(P.om) + Math.abs(P.th) + Math.abs(P.vy) + Math.abs(P.y) > 0.004) return false;
    return G.every(
      (g) =>
        g.cs === "spring" &&
        Math.abs(g.om) + Math.abs(g.tv) + Math.abs(g.cv) + Math.abs(g.hvy) < 0.02 &&
        Math.abs(g.cy - g.target) < 0.05,
    );
  }

  function tick(now: number) {
    if (!alive) return;
    try {
      // Small fixed substeps: a dropped frame keeps wall-clock timing instead
      // of stretching the entrance out on a slow device.
      const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
      last = now;
      const n = Math.max(2, Math.ceil(dt / 0.006));
      const h = dt / n;
      for (let s = 0; s < n; s++) {
        step(h);
        time += h;
      }
      after();
      draw();
      if (settled()) {
        if (++calm > 45) {
          sleeping = true;
          return;
        }
      } else calm = 0;
      raf = requestAnimationFrame(tick);
    } catch (err) {
      alive = false;
      console.error("wardrobe rail stopped:", err);
    }
  }

  function wake() {
    if (!alive || !sleeping) return;
    sleeping = false;
    calm = 0;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function inBand(e: ReactPointerEvent) {
    const rect = els.stage.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left - L.rigX) / L.k,
      y: (e.clientY - rect.top) / L.k,
    };
  }

  return {
    layout() {
      layout();
      draw();
      wake();
    },
    start(skip: boolean) {
      start(skip || reduced);
      wake();
    },
    /** A pointer sweeping across the rail knocks each piece it passes. */
    brush(e: ReactPointerEvent) {
      if (reduced || e.pointerType === "touch" || !G.length) return;
      const { x, y } = inBand(e);
      const now = performance.now();
      if (pm) {
        const vx = ((x - pm.x) / Math.max(8, now - pm.t)) * 1000;
        let hit = false;
        for (let i = 0; i < N; i++) {
          const g = G[i];
          const inB =
            g.cs === "spring" &&
            Math.abs(x - (PIV[i] + R.x)) < HALF[i] &&
            y > R.y + 30 &&
            y < R.y + LEN[i];
          if (inB && !g.inB) {
            const imp = Math.max(-2, Math.min(2, -vx * 0.0011));
            g.om += imp;
            g.tv -= imp * 0.8;
            hit = true;
          }
          g.inB = inB;
        }
        const inP =
          !P.falling && Math.abs(x - (PHONES_X + R.x)) < P_HALF && y > R.y - 12 && y < R.y + P_LEN;
        if (inP && !P.inB) {
          P.om += Math.max(-2.4, Math.min(2.4, -vx * 0.0016));
          hit = true;
        }
        P.inB = inP;
        if (hit) wake();
      }
      pm = { x, y, t: now };
    },
    unbrush() {
      pm = null;
      G.forEach((g) => (g.inB = false));
      P.inB = false;
    },
    /** A mouse arriving on the headphones sets them rocking. */
    phonesIn(pointerType: string) {
      if (reduced || pointerType !== "mouse" || P.falling) return;
      P.om += P.th > 0 ? -0.9 : 0.9;
      wake();
    },
    hoverIn(i: number, pointerType: string) {
      const g = G[i];
      if (!g || reduced || pointerType !== "mouse" || g.cs !== "spring") return;
      g.target = -7;
      wake();
    },
    hoverOut(i: number) {
      const g = G[i];
      if (!g || g.cs !== "spring") return;
      g.target = 0;
      wake();
    },
    press(i: number) {
      const g = G[i];
      if (!g || reduced || g.cs !== "spring") return;
      g.target = 4;
      g.cv += 90;
      wake();
    },
    /**
     * Take the clothes off, recolour, put them back. Returns false when the
     * colours were applied on the spot (reduced motion, or mid-entrance).
     */
    changeOutfit(j: number) {
      if (reduced || !introDone || !G.length) {
        pending = null;
        hooks.onApply(j);
        return false;
      }
      pending = j;
      G.forEach((g, i) => {
        if (g.cs === "gone") return;
        g.cs = "lift";
        if (g.cv > -260) g.cv = -260;
        g.lt = time + i * 0.04;
        g.om += g.dir * 0.4;
      });
      wake();
      return true;
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
    },
  };
}

export type Rail = ReturnType<typeof createRail>;
