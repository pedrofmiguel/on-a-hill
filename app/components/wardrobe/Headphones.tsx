// Over-ear headphones hung over the right end of the rail, past the knit:
// the link to what Pedro builds to. Hover (or focus) and the cord drops out of
// the left cup and dangles, jack down, with "playlists" beside it. On a
// touch screen there is no hover to ask for it, so the cord is simply out.
//
// Drawn in the rail's units with the pivot at (0, 0): the middle of the bar,
// where the band rests on it. The band's inside sits on the bar's top edge, so
// the bar shows through the arc and the headphones read as hung over it. The
// engine (`PHONES_X` in engine.ts) swings them like the clothes, and on the
// entrance drops them onto the bar last, after the clothes and the shoes.

/** The cable, from the left cup's port down to the jack, with a kink in it. */
const CORD = "M-27.5 94 C-27.5 110 -16 116 -17 132 C-18 148 -36 150 -33 166 C-31 177 -24 182 -24 192";

export function HeadphonesArt() {
  return (
    <>
      <g className="ph-cord">
        {/* Wider than it looks, so the pointer can follow it down. */}
        <path d={CORD} className="ph-grab" strokeWidth={16} stroke="transparent" />
        <rect className="ph-grab" x={-34} y={186} width={100} height={36} fill="transparent" stroke="none" />
        <path d={CORD} pathLength={1} className="ph-wire" strokeWidth={1.8} strokeLinecap="butt" />
        <g className="ph-jack">
          <rect className="ph-ink" x={-26.4} y={191.6} width={4.8} height={6} rx={1.4} />
          <rect className="ph-ink" x={-27.6} y={197} width={7.2} height={12.4} rx={2} />
          <path d="M-24 209.4 L-24 218.4" strokeWidth={1.8} />
          <path d="M-25.4 213.6 L-22.6 213.6" className="ph-on-ink" strokeWidth={1} />
        </g>
        <text className="ph-label" x={-12} y={209} fill="currentColor" stroke="none">
          playlists <tspan className="ph-arrow">↗</tspan>
        </text>
      </g>

      <g className="ph-hit">
        {/* sliders, then the band over the bar */}
        <rect className="ph-bg" x={-29.4} y={40} width={5} height={16} rx={2} />
        <rect className="ph-bg" x={24.4} y={40} width={5} height={16} rx={2} />
        <path className="ph-ink" d="M-30 46 C-30 -28 30 -28 30 46 L24 46 C24 -20 -24 -20 -24 46 Z" />
        <path d="M-27 15 C-24 2 -14 -6 0 -6.6 C14 -6 24 2 27 15" className="ph-on-ink" strokeWidth={1} strokeDasharray="0 3.2" />
        {/* cushions, then the shells over them */}
        <rect className="ph-bg" x={-22.4} y={55} width={10.4} height={36} rx={5.2} />
        <rect className="ph-bg" x={12} y={55} width={10.4} height={36} rx={5.2} />
        <rect className="ph-ink" x={-36.4} y={52} width={17} height={42} rx={8.5} />
        <rect className="ph-ink" x={19.4} y={52} width={17} height={42} rx={8.5} />
        <path d="M-31.6 61 L-31.6 85 M31.6 61 L31.6 85" className="ph-on-ink" strokeWidth={1.1} />
      </g>
    </>
  );
}
