import { SPOTIFY_URL } from "../../site";

// Over-ear headphones standing on their cups at the left end of the floor, in
// the same line and fabrics as the shoes. They are the link to what Pedro
// builds to: hover (or focus) and the cord runs out of the left cup across the
// floor to its jack, with a tag reading "my soundtrack". On a touch screen
// there is no hover to ask for it, so the cord is simply out.
//
// Local units match the shoes (heel on the floor at y = 0), so the two rows
// share one scale; the cord's run is part of the drawing's box, so drawing it
// never pushes anything along the floor.

/** The cable, from the left cup's port to the jack, with one loop in it. */
const CORD =
  "M3.4 -9 C-2 -8.4 -3.6 -1.4 -11 -1.4 C-18 -1.4 -22 -2.4 -26 -6.4 C-32 -12.6 -29.6 -24 -21.6 -22.4 C-14 -20.8 -17 -9 -28.6 -3.6 C-35 -0.8 -41 -1.4 -48 -1.4";

export default function Headphones({ index }: { index: number }) {
  return (
    <li className="pair phones" style={{ ["--i" as string]: index }}>
      <a
        href={SPOTIFY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="ph-link"
        aria-label="My soundtrack: open my Spotify profile (opens in a new tab)"
      >
        <span className="ph-label" aria-hidden>
          my soundtrack <span className="ph-arrow">↗</span>
        </span>
        <svg
          viewBox="-76 -96 176 100"
          width={82}
          height={47}
          aria-hidden
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* the cord and its jack, out only on hover */}
          <g className="ph-cord">
            <path d={CORD} pathLength={1} className="ph-wire" strokeWidth={1.8} strokeLinecap="butt" />
            <g className="ph-jack">
              <rect className="sh-ink" x={-52} y={-4.2} width={5} height={4} rx={1.4} />
              <rect className="sh-ink" x={-63} y={-5.4} width={11.4} height={5.4} rx={1.8} />
              <path d="M-63 -2.7 L-71.4 -2.7" strokeWidth={1.8} />
              <path d="M-67 -4 L-67 -1.4" className="sh-on-ink" strokeWidth={1} />
            </g>
          </g>

          <g className="ph-set">
            {/* sliders, behind the cups */}
            <rect className="sh-up" x={10.6} y={-62} width={5} height={18} rx={2} />
            <rect className="sh-up" x={84.4} y={-62} width={5} height={18} rx={2} />
            <path d="M10.8 -56 L15.4 -56 M84.6 -56 L89.2 -56" strokeWidth={1} />
            {/* the band, and its pad on the inside of the crown */}
            <path className="sh-ink" d="M8.4 -60 C8.4 -99 91.6 -99 91.6 -60 L84.4 -60 C84.4 -89 15.6 -89 15.6 -60 Z" />
            <path className="sh-tint" d="M27.6 -75.4 C36 -83 64 -83 72.4 -75.4 L70.6 -71 C62.6 -77.4 37.4 -77.4 29.4 -71 Z" />
            {/* cushions, then the shells over them */}
            <rect className="sh-up" x={18} y={-45} width={11.4} height={42} rx={5.6} />
            <rect className="sh-up" x={70.6} y={-45} width={11.4} height={42} rx={5.6} />
            <path d="M23.6 -41 L23.6 -7 M76.4 -41 L76.4 -7" strokeWidth={1} strokeDasharray="0 3.4" />
            <rect className="sh-ink" x={3} y={-49} width={19} height={49} rx={9.5} />
            <rect className="sh-ink" x={78} y={-49} width={19} height={49} rx={9.5} />
            <g className="sh-on-ink" strokeWidth={1.1}>
              <path d="M8.4 -38 L8.4 -12 M91.6 -38 L91.6 -12" />
              <circle cx={12.5} cy={-44} r={1.2} />
            </g>
          </g>
        </svg>
      </a>
    </li>
  );
}
