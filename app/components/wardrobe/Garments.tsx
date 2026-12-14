// The four pieces, drawn in the rail's local units: the hook at (0, 0), the
// shoulders around y = 50. Strokes take `currentColor` (the piece's line) and
// any path with class "f" takes the piece's fill, so an outfit change is a
// change of two CSS variables and nothing here re-renders.

/** The wire hanger the coat, tee and knit hang on. */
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
  { x: -4, y: 42, len: 53 },
  { x: -4, y: 42, len: 43 },
  { x: 14, y: 62, len: 33 },
  { x: -4, y: 42, len: 39 },
];

function Coat() {
  return (
    <>
      <path className="f" d="M-20 34 L-66 52 C-72 56 -74 64 -74 74 L-84 366 L84 366 L74 74 C74 64 72 56 66 52 L20 34 C12 41 -12 41 -20 34 Z" />
      <g strokeWidth={1.1}>
        <path d="M-20 34 L-36 48 L-24 70 L-38 78 L0 172 L38 78 L24 70 L36 48 L20 34" />
        <path d="M0 172 L0 366 M-62 292 L-36 284 M62 292 L36 284" />
        <path d="M-82 352 L82 352" strokeDasharray="3 4" />
        <circle cx={-16} cy={196} r={3.4} />
        <circle cx={16} cy={196} r={3.4} />
        <circle cx={-16} cy={230} r={3.4} />
        <circle cx={16} cy={230} r={3.4} />
      </g>
      <path className="f" d="M-79 250 L79 250 L79 264 L-79 264 Z" />
      <rect className="f" x={-14} y={246} width={24} height={22} rx={2} />
      <path className="f" d="M12 264 L16 306 L26 304 L22 264" />
      <path className="f" d="M-66 52 C-86 58 -93 82 -95 112 L-101 316 L-77 320 L-71 118 C-70 90 -69 68 -66 52 Z" />
      <path className="f" d="M66 52 C86 58 93 82 95 112 L101 316 L77 320 L71 118 C70 90 69 68 66 52 Z" />
      <path d="M-100 296 L-77 300 M100 296 L77 300 M-60 55 L-38 46 M60 55 L38 46" strokeWidth={1.1} />
    </>
  );
}

function Tee() {
  return (
    <>
      <path className="f" d="M-22 34 C-14 46 14 46 22 34 L60 48 L96 92 L74 112 L60 98 L62 240 L-62 240 L-60 98 L-74 112 L-96 92 L-60 48 Z" />
      <g strokeWidth={1.1}>
        <path d="M-28 37 C-18 54 18 54 28 37" />
        <path d="M90 86 L69 106 M-90 86 L-69 106 M-62 228 L62 228" strokeDasharray="3 4" />
        {/* The print: a hill, a flag on top, and the site's old name. */}
        <path d="M-24 172 C-12 150 12 150 24 172 Z" />
        <path d="M3 148 L3 155" />
        <circle cx={3} cy={145} r={2} />
        <text x={0} y={188} fontSize={8} textAnchor="middle" fill="currentColor" stroke="none">
          on a hill
        </text>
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
  if (i === 0) return <Coat />;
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
