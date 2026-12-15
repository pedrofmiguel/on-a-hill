// The drawings the about page's words turn into.
//
// The astronaut and the climber are Pedro's own vectors (from the entrance and
// the old about page). The dove and the paper plane are drawn here, in strokes
// of about the same weight, so the four sit together.

import { ART as ASTRONAUT_ART } from "../gate/FloatingFigure";
import { ART as CLIMBER_ART } from "../site/BoulderPortrait";

/**
 * - under: filled with the page colour, behind everything (a silhouette, so
 *   text doesn't show through the drawing's open shapes)
 * - shape: filled with the page colour and outlined in ink
 * - line: an ink stroke
 * - ink: filled in ink, even-odd (the traced vectors)
 * Wing parts alternate while the figure flies; the dust forms the "up" frame.
 */
export type FigurePart = { d: string; kind: "under" | "shape" | "line" | "ink"; wing?: "up" | "down" };
export type Figure = { vb: [number, number, number, number]; stroke: number; parts: FigurePart[] };

const subpaths = (art: string) => art.split(/(?=M)/).map((s) => s.trim());

function boundsOf(sub: string) {
  const n = (sub.match(/\d+/g) ?? []).map(Number);
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) {
    x0 = Math.min(x0, n[i]);
    x1 = Math.max(x1, n[i]);
    y0 = Math.min(y0, n[i + 1]);
    y1 = Math.max(y1, n[i + 1]);
  }
  return { x0, x1, y0, y1 };
}

/** The outer silhouette of a traced drawing: its widest-reaching subpath. */
function outlineOf(art: string) {
  let best = "";
  let area = 0;
  for (const sub of subpaths(art)) {
    const b = boundsOf(sub);
    const a = (b.x1 - b.x0) * (b.y1 - b.y0);
    if (a > area) {
      area = a;
      best = sub;
    }
  }
  return best;
}

export const ASTRONAUT: Figure = {
  vb: [164, 105, 829, 1032],
  stroke: 0,
  parts: [
    { d: outlineOf(ASTRONAUT_ART), kind: "under" },
    { d: ASTRONAUT_ART, kind: "ink" },
  ],
};

/**
 * The climber without the loose holds and chalk dots around him (the ones
 * under his hands and feet stay), so he can climb the text instead.
 */
const LOOSE = [
  "M 372,47", "M 635,72", "M 530,139", "M 450,215", "M 632,314", "M 533,347", "M 639,500",
  "M 494,631", "M 620,640", "M 581,745", "M 560,435", "M 583,212", "M 514,60",
  "M 548,419", "M 550,423", "M 564,201", "M 567,204", "M 508,48", "M 509,52",
];
const CLIMBER_ONLY = subpaths(CLIMBER_ART)
  .filter((s) => !LOOSE.some((l) => s.startsWith(l)))
  .join(" ");
const CB = boundsOf(CLIMBER_ONLY);

export const CLIMBER: Figure = {
  vb: [CB.x0 - 2, CB.y0 - 2, CB.x1 - CB.x0 + 4, CB.y1 - CB.y0 + 4],
  stroke: 0,
  parts: [
    { d: outlineOf(CLIMBER_ONLY), kind: "under" },
    { d: CLIMBER_ONLY, kind: "ink" },
  ],
};

/** A dove, flying right, with a letter in its beak. */
export const DOVE: Figure = {
  vb: [26, 2, 164, 110],
  stroke: 2.6,
  parts: [
    {
      kind: "shape",
      wing: "up",
      d: "M124 55 C122 33 105 16 80 5 C83 13 84 20 82 27 C77 25 71 25 66 27 C73 32 77 37 79 42 C74 42 69 44 65 48 C76 52 86 58 95 66 Z",
    },
    {
      kind: "shape",
      wing: "down",
      d: "M124 60 C121 80 106 98 82 110 C84 102 84 96 82 90 C77 93 71 94 66 93 C72 88 76 83 78 78 C73 78 68 76 64 73 C76 71 86 68 95 66 Z",
    },
    {
      kind: "shape",
      d: "M153 52 C151 42 141 37 132 41 C124 45 119 53 109 60 C97 68 82 71 68 71 L40 57 L48 66 L32 70 L47 75 L37 86 L70 82 C96 86 123 80 139 68 C147 62 153 58 153 52 Z",
    },
    { kind: "line", d: "M153 50 L165 53 L153 56" },
    { kind: "ink", d: "M143.7 47 A1.7 1.7 0 1 1 140.3 47 A1.7 1.7 0 1 1 143.7 47 Z" },
    { kind: "shape", d: "M157 53 L186 59 L181 81 L152 75 Z" },
    { kind: "line", d: "M157 53 L170 68 L186 59" },
  ],
};

/** A paper plane, nose up and to the right. */
export const PLANE: Figure = {
  vb: [2, 4, 96, 90],
  stroke: 2.4,
  parts: [
    { kind: "shape", d: "M6 44 L94 8 L64 90 L47 60 Z" },
    { kind: "line", d: "M94 8 L47 60" },
    { kind: "shape", d: "M47 60 L45 78 L56 69" },
  ],
};

/** The angle the plane's nose points at in the drawing, in degrees. */
export const PLANE_HEADING = (Math.atan2(8 - 50, 94 - 50) * 180) / Math.PI;

export function FigureSvg({ fig }: { fig: Figure }) {
  return (
    <svg viewBox={fig.vb.join(" ")} className="fig-svg" strokeLinecap="round" strokeLinejoin="round">
      {fig.parts.map((p, i) => {
        const cls = p.wing ? `wing-${p.wing}` : undefined;
        if (p.kind === "under") return <path key={i} d={p.d} fill="var(--o-bg)" className={cls} />;
        if (p.kind === "ink")
          return <path key={i} d={p.d} fill="currentColor" fillRule="evenodd" className={cls} />;
        return (
          <path
            key={i}
            d={p.d}
            fill={p.kind === "shape" ? "var(--o-bg)" : "none"}
            stroke="currentColor"
            strokeWidth={fig.stroke}
            className={cls}
          />
        );
      })}
    </svg>
  );
}
