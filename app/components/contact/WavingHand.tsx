// A hand that hops out beside the email on hover and waves, like 👋, out of a
// knitted cuff (the contact page is the knit). Pure CSS: the outer span sits at
// the end of the email's last line, the svg does the hop, the hand inside it
// does the wave around the wrist. Hidden from assistive tech; the link's name
// stays the address.
//
// Drawn the way the shoes are: one layer in ink a little fatter than the
// shapes, then the shapes again in the page colour, so the palm and fingers
// read as one outlined silhouette without any path union.

const PALM = { x: 30, y: 50, width: 44, height: 42, rx: 17 };
const FINGERS = "M37 58 L35 24 M48.5 56 L48.5 16 M60 57 L61.5 20 M70.5 62 L73 34 M34 78 L17 60";
const FINGER_W = 12;
const LINE = 2.4;

export default function WavingHand() {
  return (
    <span className="ct-hi" aria-hidden="true">
      <svg viewBox="0 0 110 116" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g className="ct-hi-hand">
          <g className="hi-ink">
            <rect {...PALM} strokeWidth={LINE * 2} />
            <path d={FINGERS} strokeWidth={FINGER_W + LINE * 2} />
          </g>
          <g className="hi-fill">
            <rect {...PALM} strokeWidth={0} />
            <path d={FINGERS} strokeWidth={FINGER_W} />
          </g>
          {/* where the fingers part, and the thumb's crease */}
          <path className="hi-line" d="M42.6 33 L42.8 52 M54.6 29 L54.4 51 M66.4 42 L65.6 56 M28.4 64 C32 67 35 71 36.4 75" strokeWidth={LINE} />
          {/* the cuff, ribbed */}
          <rect className="hi-ink" x={36} y={88} width={34} height={24} rx={5} strokeWidth={0} />
          <path className="hi-rib" d="M42 92.5 V107.5 M48 92.5 V107.5 M54 92.5 V107.5 M60 92.5 V107.5 M66 92.5 V107.5" strokeWidth={1.8} />
        </g>
        <path className="ct-hi-marks hi-line" d="M86 20 C92 27 94 36 91 45 M97 12 C105 23 107 37 103 50" strokeWidth={LINE + 0.4} />
      </svg>
    </span>
  );
}
