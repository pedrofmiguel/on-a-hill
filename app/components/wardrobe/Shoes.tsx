// The shoes on the wardrobe floor: a pair of chunky runners, a pair of lighter
// runners, a pair of penny loafers and a pair of climbing shoes, drawn in the
// same line as the clothes.
// Generic shapes on purpose — no maker's marks, no brand stripes — and named in
// SHOES below, so swapping the line-up is an edit to one array.
//
// Each shoe is drawn side-on, toe to the right, in local units with the heel
// on the floor at (0, 0). It is built up in layers like the real thing: sole,
// upper, then the panels stitched over it, so a panel's fill hides whatever is
// under it and nothing needs clipping. A pair is the same shoe twice, the far
// one nudged forward and up; the near one carries a halo in the page colour
// (`.sh-cut`) so its edge still reads where it crosses the far one.

type ShoeKind = "chunky" | "runner" | "loafer" | "climbing";

export const SHOES: { kind: ShoeKind; name: string }[] = [
  { kind: "chunky", name: "Chunky runners" },
  { kind: "runner", name: "Runners" },
  { kind: "loafer", name: "Penny loafers" },
  { kind: "climbing", name: "Climbing shoes" },
];

/** A row of perforations: round caps on a dash of zero length. */
function Dots({ d, gap = 3.6 }: { d: string; gap?: number }) {
  return <path d={d} strokeWidth={1.5} strokeDasharray={`0 ${gap}`} />;
}

/** A dad shoe: a deep wavy midsole, a perforated toe, a pull tab. */
function Chunky() {
  return (
    <>
      <path
        className="sh-cut"
        d="M2 -10 C1 -22 2 -30 4 -31 C2 -44 3 -60 7 -70 C6 -74 6.4 -79 9 -81 C12 -82.6 15 -80.6 14.6 -77 L14 -70.6 C24 -69 36 -64 47 -63 C50 -66 52 -73 55 -76 C59 -79 65 -78 69 -75 C78 -70 88 -64 99 -58 C117 -48 135 -40 151 -35 C165 -31 173 -26 176 -21 C179 -16 179 -11 177 -8"
      />
      {/* outsole and midsole */}
      <path className="sh-ink" d="M10 0 L160 0 C168 0 174 -3 177 -8 C171 -7.5 166 -7 160 -7 L10 -7 C6 -7 3 -6 2.4 -4.5 C3.5 -1.5 6 0 10 0 Z" />
      <path className="sh-sole" d="M4 -31 C60 -30 120 -27 176 -21 C179 -16 179 -11 177 -8 C171 -7.5 166 -7 160 -7 L10 -7 C5 -7 2 -8 2 -13 C1 -22 2 -28 4 -31 Z" />
      {/* upper */}
      <path className="sh-up" d="M4 -31 C2 -44 3 -60 7 -70 C18 -70 32 -64 47 -63 C50 -66 52 -73 55 -76 C59 -79 65 -78 69 -75 C78 -70 88 -64 99 -58 C117 -48 135 -40 151 -35 C165 -31 173 -26 176 -21 C120 -27 60 -30 4 -31 Z" />
      {/* the pull tab, the dark collar, the heel counter */}
      <path className="sh-up" d="M7 -70 C6 -74 6.4 -79 9 -81 C12 -82.6 15 -80.6 14.6 -77 L14 -70.4 Z" />
      <path d="M10 -71 L10.6 -77" strokeWidth={1.1} />
      <path className="sh-ink" d="M7 -70 C17 -70 26 -67 34 -64.6 C27 -58 17 -55 5.4 -54 C5 -60 5.6 -66 7 -70 Z" />
      <path className="sh-up" d="M4 -31 C3 -38 4 -46 6 -52 C20 -50 34 -42 42 -30.3 C30 -30.6 16 -30.9 4 -31 Z" />
      {/* side panel, eyestay and toe cap, stitched over the upper */}
      <path className="sh-up" d="M34 -64.6 C44 -56 52 -48 68 -45 C86 -42 100 -38 112 -28.3 C90 -29.2 64 -30 42 -30.3 C40 -38 36 -46 28 -52 C30 -56 32 -60 34 -64.6 Z" />
      <path className="sh-up" d="M60 -71 C66 -75 70 -74 74 -72 C84 -66 94 -60 104 -55 C112 -51 120 -47 128 -44 L125 -37 C114 -42 100 -48 90 -54 C80 -60 70 -66 60 -71 Z" />
      <path className="sh-up" d="M122 -26 C130 -32 140 -36.4 151 -35 C165 -31 173 -26 176 -21 C158 -23 140 -24.6 122 -26 Z" />
      <g strokeWidth={1.1}>
        {/* the midsole's waves */}
        <path d="M8 -22 C18 -27 28 -16 40 -20 C52 -24 60 -15 74 -17 C88 -19 96 -14 110 -15" />
        <path d="M5 -13.5 C50 -14.5 110 -13 172 -12.5" />
        {/* tread */}
        <path d="M22 0 L22 -3 M38 0 L38 -3 M54 0 L54 -3 M70 0 L70 -3 M86 0 L86 -3 M102 0 L102 -3 M118 0 L118 -3 M134 0 L134 -3 M150 0 L150 -3" className="sh-on-ink" />
        {/* stitching */}
        <path d="M9 -48 C22 -46 34 -39 39 -32" strokeDasharray="2 2.4" />
        <path d="M126 -28 C134 -32.6 142 -34.6 150 -33" strokeDasharray="2 2.4" />
        <path d="M65 -42 C82 -39.6 96 -36 106 -29.6" strokeDasharray="2 2.4" />
        {/* the tongue's edge and the collar padding */}
        <path d="M47 -63 C50 -62 54 -63 58 -66" />
        <path d="M14 -64 C20 -63 26 -62 31 -60.6" className="sh-on-ink" />
      </g>
      {/* perforations */}
      <Dots d="M132 -29 C140 -32 148 -32.6 156 -31" />
      <Dots d="M140 -26 C148 -28 156 -28 164 -26" />
      <Dots d="M74 -51 C86 -49 98 -45 106 -39" />
      <Dots d="M70 -56 C82 -54 94 -50 102 -44" />
      {/* eyelets and laces */}
      <g strokeWidth={1.1}>
        <circle cx={70} cy={-68.6} r={1.5} />
        <circle cx={83} cy={-61.6} r={1.5} />
        <circle cx={96} cy={-54.6} r={1.5} />
        <circle cx={109} cy={-48.4} r={1.5} />
        <circle cx={122} cy={-42.8} r={1.5} />
      </g>
      <path d="M66 -75 C70 -79 76 -76 77 -71 M79 -68 C83 -72 89 -69 90 -64 M92 -61 C96 -65 102 -62 103 -57 M105 -54 C109 -58 114 -55 115 -51 M117 -48 C121 -51 126 -49 126 -45" strokeWidth={1.3} />
    </>
  );
}

/** A lighter runner: a stacked midsole with a heel window, a mesh upper. */
function Runner() {
  return (
    <>
      <path
        className="sh-cut"
        d="M2 -9 C1 -18 2 -25 3 -30 C2 -42 3 -54 8 -62 C9 -65 13 -66 16 -64 C26 -58 36 -54 45 -54 C47 -60 49 -66 52 -69 C55 -71 60 -71 63 -69 C74 -62 90 -54 106 -47 C124 -39 144 -33 160 -29 C170 -26 176 -22 177 -17 C178 -12 177 -9 175 -7"
      />
      {/* outsole: lugs under a thin band */}
      <path className="sh-ink" d="M10 0 L158 0 C167 0 173 -3 175 -7 C169 -6.5 164 -6 158 -6 L10 -6 C6 -6 3 -5 2.4 -4 C3.5 -1.5 6 0 10 0 Z" />
      {/* midsole, two layers */}
      <path className="sh-sole" d="M3 -30 C60 -28 120 -24 176 -18 C178 -13 177 -9 175 -7 C169 -6.5 164 -6 158 -6 L10 -6 C5 -6 2 -7 2 -12 C1 -20 2 -26 3 -30 Z" />
      <path className="sh-tint" d="M3 -30 C60 -28 120 -24 176 -18 C176 -16.6 176 -15.4 176 -14.4 C150 -16 126 -18 104 -18 C84 -18 70 -14 54 -14 C38 -14 22 -18 2.3 -19 C2.3 -23 2.6 -27 3 -30 Z" />
      {/* the heel window */}
      <path className="sh-sole" d="M12 -13.4 C16 -16.6 26 -17.4 32 -15.6 C36 -14.4 37 -12 34 -10.4 C28 -8.6 18 -8.8 13 -10.2 C10.6 -11 10.6 -12.4 12 -13.4 Z" />
      {/* upper: mesh */}
      <path className="sh-tint" d="M3 -30 C2 -42 3 -54 8 -62 C9 -65 13 -66 16 -64 C26 -58 36 -54 45 -54 C47 -60 49 -66 52 -69 C55 -71 60 -71 63 -69 C74 -62 90 -54 106 -47 C124 -39 144 -33 160 -29 C170 -26 175 -22 176 -18 C120 -24 60 -28 3 -30 Z" />
      <Dots d="M120 -35 C134 -31 150 -28 166 -24" gap={3.2} />
      <Dots d="M112 -30 C128 -27 146 -24 162 -21" gap={3.2} />
      <Dots d="M40 -48 C52 -46 62 -46 72 -48" gap={3.2} />
      {/* panels: heel counter, saddle, toe bumper, eyestay */}
      <path className="sh-up" d="M3 -30 C2 -38 3 -46 6 -54 C10 -52 14 -50 18 -48 C26 -44 30 -38 32 -29.4 C22 -29.6 12 -29.8 3 -30 Z" />
      <path className="sh-up" d="M58 -28.2 C62 -38 72 -48 84 -54 L98 -49 C88 -42 80 -34 76 -27.4 C70 -27.6 64 -27.9 58 -28.2 Z" />
      <path className="sh-up" d="M134 -23 C140 -28 148 -31 160 -29 C170 -26 175 -22 176 -18 C162 -19.6 148 -21.4 134 -23 Z" />
      <path className="sh-up" d="M56 -67 C60 -69 62 -69 64 -68 C76 -61 90 -54 104 -48 C112 -44.6 120 -41.4 128 -38.6 L124 -33 C112 -37 98 -43 86 -49 C74 -55 64 -61 56 -67 Z" />
      <g strokeWidth={1.1}>
        <path d="M9 -40 C16 -38 22 -34 25 -29.5" strokeDasharray="2 2.4" />
        <path d="M138 -24 C146 -28 154 -29 162 -27" strokeDasharray="2 2.4" />
        <path d="M45 -54 C48 -53 52 -54 56 -57" />
        {/* the heel tab */}
        <path d="M8 -62 C7 -58 6.4 -54 6 -50" />
        <path d="M24 0 L24 -2.6 M36 0 L36 -2.6 M48 0 L48 -2.6 M60 0 L60 -2.6 M72 0 L72 -2.6 M84 0 L84 -2.6 M96 0 L96 -2.6 M108 0 L108 -2.6 M120 0 L120 -2.6 M132 0 L132 -2.6 M144 0 L144 -2.6" className="sh-on-ink" />
      </g>
      {/* laces: loops standing up off the eyestay */}
      <g strokeWidth={1.1}>
        <circle cx={66} cy={-62.6} r={1.4} />
        <circle cx={80} cy={-55.6} r={1.4} />
        <circle cx={94} cy={-48.8} r={1.4} />
        <circle cx={108} cy={-42.6} r={1.4} />
      </g>
      <path d="M58 -70 C60 -76 68 -76 70 -66 M72 -63 C75 -69 82 -68 84 -59 M86 -56 C89 -62 96 -61 98 -52 M100 -49 C103 -54 110 -53 111 -46" strokeWidth={1.3} />
    </>
  );
}

/** A penny loafer: moccasin toe, a strap with its slot, a low stacked heel. */
function Loafer() {
  return (
    <>
      <path
        className="sh-cut"
        d="M3 -6 C1 -16 2 -28 6 -36 C8 -39 11 -40 14 -39 C30 -37 46 -36 60 -37 C66 -42 72 -46 80 -47 C88 -48 94 -46 98 -43 C120 -37 146 -29 164 -23 C172 -20 176 -15 176 -10 C176 -8 175 -6 173 -5"
      />
      {/* sole: a stacked heel, a thin forepart with a welt above it */}
      <path className="sh-ink" d="M4 0 L32 0 L32 -4 C60 -5 120 -4 160 -3.4 C170 -3.2 175 -4 176 -7 L5 -9 C3.6 -6 3.6 -3 4 0 Z" />
      <path className="sh-up" d="M5 -9 L176 -7 C176 -8.4 176 -9.4 176 -10 L5 -12.6 C4.8 -11.4 4.8 -10.2 5 -9 Z" />
      {/* upper */}
      <path className="sh-tint" d="M5 -12.6 C3 -20 3 -30 6 -36 C8 -39 11 -40 14 -39 C30 -37 46 -36 60 -37 C66 -42 72 -46 80 -47 C88 -48 94 -46 98 -43 C120 -37 146 -29 164 -23 C172 -20 176 -15 176 -10 Z" />
      {/* the apron, raised along its moc seam */}
      <path className="sh-up" d="M84 -29.6 C86 -36 90 -42 98 -43 C120 -37 146 -29 164 -23 C170 -21 173 -19 174.4 -16.6 C150 -19 118 -25 84 -29.6 Z" />
      {/* the strap across the vamp, and its slot */}
      <path className="sh-up" d="M58 -36.4 C64 -42 72 -46.4 80 -47 L95 -44.4 C91 -39 89 -33 88.6 -27.6 C80 -29 70 -30 61 -30.4 C60 -32.4 59 -34.4 58 -36.4 Z" />
      <path className="sh-ink" d="M67 -37 C71 -40 77 -41 84 -40 C82 -36.6 76 -35.4 69 -36 Z" />
      <g strokeWidth={1.1}>
        <path d="M61.4 -32.6 C70 -33 80 -32.4 89 -30.6" strokeDasharray="1.6 2" />
        {/* the topline's binding and the side slots */}
        <path d="M8 -35 C22 -34 40 -33 57 -33.4" />
        <path d="M20 -27.2 C24 -28.2 30 -28.2 34 -27.6 M40 -27.4 C44 -28.2 50 -28.2 54 -27.6" strokeWidth={2.4} />
        {/* stitches over the moc seam */}
        <path d="M96 -31.6 L95 -25.8 M102 -31 L101 -25 M108 -30.2 L107 -24.2 M114 -29.4 L113 -23.4 M120 -28.6 L119 -22.6 M126 -27.6 L125 -21.6 M132 -26.6 L131 -20.6 M138 -25.6 L137 -19.6 M144 -24.4 L143 -18.6 M150 -23.2 L149 -17.6 M156 -22 L155 -16.8 M162 -20.6 L161 -15.8" />
        {/* the back seam, and creases over the toes */}
        <path d="M10 -37 C9 -30 9 -22 10.4 -14" />
        <path d="M104 -21 C106 -18 107 -16 108 -13.4 M118 -19.6 C119 -17 120 -15 120.4 -12.8" />
      </g>
    </>
  );
}

/**
 * A climbing shoe: the toe curls down and the sole lifts under the arch, a
 * rubber cup round the heel and a cap over the toe joined by a dark rand, one
 * velcro strap across the instep and a short pull loop at the heel.
 */
function Climbing() {
  return (
    <>
      <path
        className="sh-cut"
        d="M5 -6.6 C3 -11 0 -17 -1 -24 C-2 -31 0 -38 3 -43 C4.6 -46 6 -49 7 -51 C16 -49 28 -48 40 -50 C44 -51 47 -54 50 -57 C54 -59 60 -59 64 -57 C84 -51 108 -41 130 -31 C146 -24 160 -17 168 -10.6 C173 -6.6 175 -3 172 -1.4 M6.6 -50 C5.8 -56 6.2 -61 8.6 -63.6 C11 -65.6 14.6 -64.6 15 -61 C15.4 -57 15 -53 14.6 -49.4"
      />
      {/* outsole: thin, and off the floor under the arch */}
      <path className="sh-ink" d="M6 0 C20 0.4 34 -1.4 48 -4.8 C70 -10 100 -11.6 124 -9 C142 -7 156 -2.2 166 -0.6 C169 -0.2 171.4 -0.4 172 -1.4 C162 -4.6 144 -11 124 -13.6 C100 -16.4 68 -15.6 44 -11.6 C28 -8.8 14 -6.8 5 -6.6 C3.4 -4.6 3.6 -1.4 6 0 Z" />
      {/* the pull loop, behind the collar */}
      <path className="sh-ink" d="M6.6 -50 C5.8 -56 6.2 -61 8.6 -63.6 C11 -65.6 14.6 -64.6 15 -61 C15.4 -57 15 -53 14.6 -49.4 Z" />
      <path d="M10.8 -60.6 L11 -53" className="sh-on-ink" strokeWidth={1.1} />
      {/* upper: the heel, the collar, the tongue, the instep down to the toe */}
      <path className="sh-up" d="M5 -6.6 C3 -11 0 -17 -1 -24 C-2 -31 0 -38 3 -43 C4.6 -46 6 -49 7 -51 C16 -49 28 -48 40 -50 C44 -51 47 -54 50 -57 C54 -59 60 -59 64 -57 C84 -51 108 -41 130 -31 C146 -24 160 -17 168 -10.6 C173 -6.6 175 -3 172 -1.4 C162 -4.6 144 -11 124 -13.6 C100 -16.4 68 -15.6 44 -11.6 C28 -8.8 14 -6.8 5 -6.6 Z" />
      {/* the rand, then the rubber over the heel and the toe */}
      <path d="M26 -10 C32 -11.4 38 -12.6 44 -14.2 C68 -18.2 100 -19 124 -16.2 C134 -15 142 -13.2 150 -11" strokeWidth={4.4} strokeLinecap="butt" />
      <path className="sh-tint" d="M5 -6.6 C3 -11 0 -17 -1 -24 C-2 -31 0 -37 2.6 -41 C12 -39 22 -32 28 -22 C30.6 -18 32.6 -13 33.4 -9.8 C24 -7.6 14 -6.8 5 -6.6 Z" />
      <path className="sh-tint" d="M130 -31 C146 -24 160 -17 168 -10.6 C173 -6.6 175 -3 172 -1.4 C162 -4.6 144 -11 126 -13.4 C123 -19 124.4 -26 130 -31 Z" />
      {/* the strap, slanting back from the instep to the rand */}
      <path className="sh-ink" d="M67.6 -56 C73 -54.4 78 -52.6 83.4 -50.4 C78 -38 74 -26 72.4 -15 L55 -13.2 C58 -27 62 -42 67.6 -56 Z" />
      <g strokeWidth={1.1}>
        {/* the strap's velcro */}
        <path d="M65 -45.6 L80.4 -41.4 M61.8 -34.6 L77 -30.6 M58.6 -23.6 L73.6 -19.8" className="sh-on-ink" strokeDasharray="1.4 1.8" />
        {/* the tongue's edge */}
        <path d="M44.6 -51.4 C49 -47.6 56 -46.4 64 -47" />
        {/* stitching: the collar, the heel cup, the toe cap, a seam down the side */}
        <path d="M9 -46.4 C20 -44.8 30 -44.4 40 -46.4" strokeDasharray="2 2.4" />
        <path d="M5 -36.6 C13 -34.6 20 -28.6 24.6 -20" strokeDasharray="2 2.4" />
        <path d="M133.6 -27.4 C129.6 -23 128.6 -18.6 129.6 -14" strokeDasharray="2 2.4" />
        <path d="M84 -29 C98 -28.6 112 -26 124 -22" strokeDasharray="2 2.4" />
      </g>
      <Dots d="M90 -38.4 C100 -35.6 110 -31.6 118 -27.8" />
    </>
  );
}

function Shoe({ kind }: { kind: ShoeKind }) {
  if (kind === "chunky") return <Chunky />;
  if (kind === "runner") return <Runner />;
  if (kind === "climbing") return <Climbing />;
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
            viewBox="-6 -96 210 100"
            width={105}
            height={50}
            role="img"
            aria-label={s.name}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            data-kind={s.kind}
          >
            <g transform="translate(22 -8)" className="far">
              <Shoe kind={s.kind} />
            </g>
            <g className="near">
              <Shoe kind={s.kind} />
            </g>
          </svg>
        </li>
      ))}
    </ul>
  );
}
