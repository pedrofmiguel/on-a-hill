// The shoes on the wardrobe floor: two pairs of runners and a pair of loafers,
// drawn in the same line as the clothes. Generic shapes on purpose — no maker's
// marks — and named in SHOES below, so swapping the line-up is an edit to one
// array.
//
// Each shoe is drawn side-on, toe to the right, in local units with the heel
// on the floor at (0, 0). A pair is the same shoe twice, the far one nudged
// back and up so the near one overlaps it.

type ShoeKind = "chunky" | "runner" | "loafer";

export const SHOES: { kind: ShoeKind; name: string }[] = [
  { kind: "chunky", name: "Chunky runners" },
  { kind: "runner", name: "Runners" },
  { kind: "loafer", name: "Loafers" },
];

function Chunky() {
  return (
    <>
      <path className="sh-up" d="M8 -30 L6 -58 C6 -67 13 -72 22 -71 C32 -70 40 -66 46 -62 L50 -74 C52 -77 58 -77 60 -73 L64 -58 C80 -52 104 -44 126 -38 C144 -33 156 -28 157 -22 C120 -22 60 -28 8 -30 Z" />
      <path className="sh-sole" d="M4 -31 C40 -30 100 -25 134 -21 C150 -19 160 -15 161 -9 C162 -3 158 0 151 0 L12 0 C5 0 2 -4 2 -10 L2 -27 C2 -29 3 -31 4 -31 Z" />
      <g strokeWidth={1.1}>
        <path d="M12 -16 C30 -22 46 -12 64 -17 C80 -21 96 -13 112 -16 C124 -18 136 -14 146 -12" />
        <path d="M7 -44 C18 -46 30 -42 36 -31" />
        <path d="M118 -37 C126 -28 140 -24 157 -22" />
        <path d="M38 -31 C46 -44 60 -50 80 -48 C92 -46 100 -40 104 -34" />
        <path d="M57 -63 L66 -60 M60 -57 L70 -54 M64 -52 L74 -49 M68 -47 L78 -44" />
        <path d="M14 -68 C22 -65 34 -64 44 -60" />
        <path d="M7 -60 L2 -67 L7 -71 L11 -66" />
        <path d="M94 -40 L124 -32" strokeWidth={2} strokeDasharray="0.1 4.5" />
      </g>
    </>
  );
}

function Runner() {
  return (
    <>
      <path className="sh-up" d="M8 -27 L7 -50 C7 -58 12 -62 20 -62 C30 -62 38 -60 46 -56 L52 -66 C54 -69 59 -69 61 -66 L66 -54 C84 -46 108 -38 130 -32 C146 -28 157 -24 158 -19 C120 -20 60 -25 8 -27 Z" />
      <path className="sh-sole" d="M4 -28 C40 -27 100 -22 136 -18 C152 -16 161 -12 161 -7 C161 -2 157 0 151 0 L12 0 C5 0 2 -3 2 -8 L2 -24 C2 -26 3 -28 4 -28 Z" />
      <g strokeWidth={1.1}>
        <rect x={12} y={-20} width={22} height={9} rx={4} />
        <path d="M40 -12 C80 -11 120 -9 152 -8" />
        <path d="M7 -40 C16 -42 26 -38 30 -28" />
        <path d="M36 -28 C44 -40 50 -50 52 -60 M72 -25 C78 -34 82 -42 82 -49" />
        <path d="M120 -33 C128 -24 142 -21 158 -19" />
        <path d="M58 -61 L66 -58 M61 -56 L70 -53 M65 -51 L74 -48" />
        <path d="M98 -38 L122 -32" strokeWidth={2.4} />
      </g>
    </>
  );
}

function Loafer() {
  return (
    <>
      <path className="sh-heel" d="M2 -9 L2 -2 C2 -1 3 0 4 0 L30 0 L30 -6 L40 -6 C70 -5 120 -4 150 -4 C155 -4 158 -6 158 -9 Z" />
      <path className="sh-loafer" d="M4 -9 L5 -34 C6 -39 11 -40 16 -37 C30 -30 50 -30 70 -36 C84 -40 100 -38 114 -33 C134 -27 150 -20 156 -14 C158 -12 158 -10 158 -9 Z" />
      <g className="sh-stitch" strokeWidth={1.1}>
        <path d="M78 -37 C82 -28 96 -24 112 -24 C126 -24 140 -20 152 -15" strokeDasharray="2 3" />
        <path d="M60 -33 L96 -37 L97 -28 L61 -25 Z" />
        <path d="M72 -31 C77 -28 84 -28 89 -31" />
        <path d="M6 -18 L30 -16" />
      </g>
    </>
  );
}

function Shoe({ kind }: { kind: ShoeKind }) {
  if (kind === "chunky") return <Chunky />;
  if (kind === "runner") return <Runner />;
  return <Loafer />;
}

/**
 * The line-up, standing on whatever line sits under it. `drop` makes the pairs
 * fall into place after the rail's entrance (the clothes land first).
 */
export function ShoeRow({ drop = false }: { drop?: boolean }) {
  return (
    <ul className="shoes" data-drop={drop ? "" : undefined} aria-label="Shoes on the floor">
      {SHOES.map((s, i) => (
        <li key={s.kind} className="pair" style={{ ["--i" as string]: i }} title={s.name}>
          <svg
            viewBox="-6 -84 196 88"
            width={98}
            height={44}
            role="img"
            aria-label={s.name}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            data-kind={s.kind}
          >
            <g transform="translate(24 -6)" className="far">
              <Shoe kind={s.kind} />
            </g>
            <g>
              <Shoe kind={s.kind} />
            </g>
          </svg>
        </li>
      ))}
    </ul>
  );
}
