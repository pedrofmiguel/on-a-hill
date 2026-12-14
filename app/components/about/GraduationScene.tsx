/**
 * 2019: a top hat getting hit with a cane, the way Portuguese students mark
 * the end of their degree. A loop: the cane winds up, comes down on the hat,
 * the crown squashes and springs back. Drawn here, in the page's ink; still
 * (the cane resting on the hat) with reduced motion.
 *
 * The cane pivots on the hand, off the top right of the frame; the crown
 * squashes from its brim. Both use view-box coordinates (see the CSS).
 */
export default function GraduationScene() {
  return (
    <svg
      viewBox="18 -46 200 200"
      className="grad"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {/* The brim, turned up at the sides, behind the crown */}
      <path
        className="grad-fill"
        d="M30 109 C26 101 30 96 37 99 C52 105 70 107 88 107 C106 107 124 105 139 99 C146 96 150 101 146 109 C140 120 118 126 88 126 C58 126 36 120 30 109 Z"
      />
      <g className="grad-crown">
        <path className="grad-fill" d="M60 110 C65 86 63 58 55 34 A34 7 0 0 1 121 34 C113 58 111 86 116 110 C108 114 68 114 60 110 Z" />
        <ellipse className="grad-fill" cx="88" cy="34" rx="33" ry="6.5" />
        <path d="M62 95 Q88 101 114 95 L115.5 107 Q88 114 60.5 107 Z" fill="currentColor" />
      </g>
      {/* The brim's front edge, over the crown's foot */}
      <path d="M37 108 C50 115 68 118 88 118 C108 118 126 115 139 108" />
      <g className="grad-bonk">
        <path d="M48 38 L39 31" />
        <path d="M44 50 L33 49" />
        <path d="M48 62 L40 69" />
      </g>
      <g className="grad-cane">
        <path d="M240 0 L60 0 C49 0 42 -7 42 -15 C42 -21 46 -25 52 -25" />
      </g>
    </svg>
  );
}
