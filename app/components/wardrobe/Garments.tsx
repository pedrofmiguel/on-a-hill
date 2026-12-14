// The four pieces, drawn in the rail's local units: the hook at (0, 0), the
// shoulders around y = 50. Strokes take `currentColor` (the piece's line) and
// any path with class "f" takes the piece's fill, so an outfit change is a
// change of two CSS variables and nothing here re-renders.

/** The wire hanger the shirt, tee and knit hang on. */
function WireHanger() {
  return (
    <g strokeWidth={1.8}>
      <path d="M0 30 L0 20 C0 14 7 12 7 4 C7 -2 3 -5 -1 -5 C-5 -5 -7 -2 -7 1" />
      <path d="M-3 21 L3 25 M-3 25 L3 29" />
      <path d="M0 30 L-62 54 Q-69 58 -63 61 L63 61 Q69 58 62 54 Z" />
    </g>
  );
}

/** The trouser hanger: a bar with two clips, which close over the waistband. */
function ClipHanger() {
  return (
    <g strokeWidth={1.8}>
      <path d="M0 30 L0 20 C0 14 7 12 7 4 C7 -2 3 -5 -1 -5 C-5 -5 -7 -2 -7 1" />
      <path d="M0 30 L-12 40 M0 30 L12 40" />
      <rect x={-66} y={38} width={132} height={6} rx={3} fill="currentColor" />
    </g>
  );
}

export function Hanger({ i }: { i: number }) {
  return i === 2 ? <ClipHanger /> : <WireHanger />;
}

/** Drawn over the cloth, so the clips bite the waistband. */
export function HangerFront({ i }: { i: number }) {
  if (i !== 2) return null;
  return (
    <g fill="currentColor" stroke="none">
      <rect x={-50} y={42} width={12} height={20} rx={2} />
      <rect x={38} y={42} width={12} height={20} rx={2} />
    </g>
  );
}

/** Where each swing tag is tied on, and how long its string is. */
export const TAG = [
  { x: 0, y: 124, len: 26 },
  { x: -4, y: 42, len: 43 },
  { x: 14, y: 62, len: 33 },
  { x: -4, y: 42, len: 39 },
];

/** A dress shirt: point collar, button placket, a chest pocket, long sleeves
 * with buttoned cuffs, and a curved tail. */
function Shirt() {
  return (
    <>
      <path className="f" d="M-18 34 L-62 52 C-68 56 -70 64 -70 74 L-68 272 C-62 290 -36 300 -4 302 L4 302 C36 300 62 290 68 272 L70 74 C70 64 68 56 62 52 L18 34 C10 39 -10 39 -18 34 Z" />
      <g strokeWidth={1.1}>
        {/* the placket and its buttons */}
        <path d="M-6 52 L-6 301 M6 52 L6 301" />
        <circle cx={0} cy={84} r={2.6} />
        <circle cx={0} cy={124} r={2.6} />
        <circle cx={0} cy={164} r={2.6} />
        <circle cx={0} cy={204} r={2.6} />
        <circle cx={0} cy={244} r={2.6} />
        <circle cx={0} cy={282} r={2.6} />
        {/* the chest pocket */}
        <path d="M20 92 L46 92 L46 120 L33 127 L20 120 Z M20 98 L46 98" />
        {/* the hem's stitching */}
        <path d="M-66 266 C-60 283 -36 292 -7 294 M7 294 C36 292 60 283 66 266" strokeDasharray="3 4" />
      </g>
      {/* the collar: the stand inside the neck, then the two points */}
      <path className="f" d="M-19 35 C-15 27 15 27 19 35 C11 40 -11 40 -19 35 Z" />
      <path className="f" d="M-20 33 C-26 44 -24 58 -16 70 L-1 53 C-5 46 -11 40 -20 33 Z" />
      <path className="f" d="M20 33 C26 44 24 58 16 70 L1 53 C5 46 11 40 20 33 Z" />
      {/* sleeves, hanging straight, with a cuff and a button each */}
      <path className="f" d="M-62 52 C-80 58 -86 80 -88 108 L-91 262 L-69 264 L-67 112 C-67 88 -66 68 -62 52 Z" />
      <path className="f" d="M62 52 C80 58 86 80 88 108 L91 262 L69 264 L67 112 C67 88 66 68 62 52 Z" />
      <path className="f" d="M-91 262 L-69 264 L-69.6 290 L-92.4 288 Z" />
      <path className="f" d="M91 262 L69 264 L69.6 290 L92.4 288 Z" />
      <g strokeWidth={1.1}>
        <path d="M-80 263 L-79 240 M80 263 L79 240" />
        <path d="M-86 262.6 L-85.4 256 M86 262.6 L85.4 256" />
        <circle cx={-76} cy={276} r={2.2} />
        <circle cx={76} cy={276} r={2.2} />
        <path d="M-62 52 C-58 58 -56 66 -56 74 M62 52 C58 58 56 66 56 74" />
      </g>
    </>
  );
}

/** A plain tee: nothing printed on it. */
function Tee() {
  return (
    <>
      <path className="f" d="M-22 34 C-14 46 14 46 22 34 L60 48 L96 92 L74 112 L60 98 L62 240 L-62 240 L-60 98 L-74 112 L-96 92 L-60 48 Z" />
      <g strokeWidth={1.1}>
        <path d="M-28 37 C-18 54 18 54 28 37" />
        <path d="M90 86 L69 106 M-90 86 L-69 106 M-62 228 L62 228" strokeDasharray="3 4" />
      </g>
    </>
  );
}

function Trousers() {
  return (
    <>
      <path className="f" d="M-52 56 L52 56 L58 378 L10 378 L3 150 L-3 150 L-10 378 L-58 378 Z" />
      <g strokeWidth={1.1}>
        <path d="M-52 70 L52 70 M-42 56 L-42 72 M-16 56 L-16 72 M16 56 L16 72 M42 56 L42 72" />
        <path d="M7 70 L7 124 C7 134 2 138 -2 141 M-52 82 C-40 84 -34 96 -32 110 M52 82 C40 84 34 96 32 110" />
        <path d="M-58 364 L-10 364 M10 364 L58 364" />
        <path d="M-31 150 L-34 360 M31 150 L34 360" strokeDasharray="3 4" />
        <circle cx={0} cy={63} r={2.6} />
      </g>
    </>
  );
}

/** A Breton knit: stripes, ribbed cuffs and hem. */
function Knit() {
  const body = "M-20 34 C-12 44 12 44 20 34 L62 50 C68 54 70 62 70 72 L68 236 L-68 236 L-70 72 C-70 62 -68 54 -62 50 Z";
  const left = "M-62 50 C-80 56 -87 78 -89 106 L-92 228 L-70 230 L-69 108 C-69 84 -66 64 -62 50 Z";
  const right = "M62 50 C80 56 87 78 89 106 L92 228 L70 230 L69 108 C69 84 66 64 62 50 Z";
  return (
    <>
      <path className="f" d={body} stroke="none" />
      <path className="f" d={left} stroke="none" />
      <path className="f" d={right} stroke="none" />
      <path
        d="M-80 74 L80 74 M-86 92 L86 92 M-88 110 L88 110 M-89 128 L89 128 M-89 146 L89 146 M-90 164 L90 164 M-90 182 L90 182 M-91 200 L91 200"
        strokeWidth={6}
        strokeLinecap="butt"
      />
      <path d={body} />
      <path d={left} />
      <path d={right} />
      <path d="M-67 227 L67 227" strokeWidth={15} strokeDasharray="1.2 5" strokeLinecap="butt" />
      <path d="M-91 222 L-70 223.5 M91 222 L70 223.5" strokeWidth={12} strokeDasharray="1.2 4.5" strokeLinecap="butt" />
      <path d="M-68 218 L68 218 M-91 214 L-70 216 M91 214 L70 216 M-26 37 C-16 52 16 52 26 37" strokeWidth={1.1} />
    </>
  );
}

export function GarmentArt({ i }: { i: number }) {
  if (i === 0) return <Shirt />;
  if (i === 1) return <Tee />;
  if (i === 2) return <Trousers />;
  return <Knit />;
}

/**
 * The swing tag: the piece's number and its name, on a string. It hangs plumb
 * whatever the hanger is doing, so it is rotated on its own every frame.
 */
export function SwingTag({ i, n, label }: { i: number; n: string; label: string }) {
  const L = TAG[i].len;
  return (
    <>
      <path d={`M0 0 L0 ${L}`} strokeWidth={1} />
      <rect className="ring" x={-17} y={L - 14} width={122} height={62} rx={5} strokeWidth={1.6} />
      <rect className="tag-card" x={-12} y={L - 9} width={112} height={52} rx={3} strokeWidth={1.2} />
      <circle cx={0} cy={L} r={3} strokeWidth={1} />
      <text x={10} y={L + 6} fontSize={9} fill="currentColor" stroke="none">
        {n}
      </text>
      <path className="go" d={`M78 ${L + 2} L92 ${L + 2} M87 ${L - 2} L92 ${L + 2} L87 ${L + 6}`} strokeWidth={1.2} />
      <text className="tag-label" x={-1} y={L + 32} fill="currentColor" stroke="none">
        {label.toLowerCase()}
      </text>
    </>
  );
}
