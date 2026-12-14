// The about page: one long text, and a note behind some of the words.
//
// A paragraph is a list of pieces: plain strings, or a word with a note. The
// note shows in a card that follows the pointer (or under the word, on a tap
// or with the keyboard). For now every note is text; give one an `image` and
// the card shows the picture instead, with the text as its alt.

export type AboutNote = {
  text: string;
  image?: { src: string; width: number; height: number };
};

export type AboutPiece = string | { word: string; note: AboutNote };

export const ABOUT: AboutPiece[][] = [
  [
    "Hi, I’m Pedro — a full-stack developer, mostly ",
    { word: "front-end", note: { text: "Full-stack on paper. Front-end at heart: the part people actually touch." } },
    ", based in ",
    { word: "Porto", note: { text: "Based in Porto, Portugal. Working anywhere." } },
    ".",
  ],
  [
    "I care about how an interface feels, not only how it looks: minimal, simple layouts, carried by ",
    { word: "motion and small details", note: { text: "Like this card, which follows your pointer on a spring instead of sticking to it." } },
    ".",
  ],
  [
    "Since ",
    { word: "2019", note: { text: "First job: Zalox. Custom WordPress themes from scratch, Barba.js transitions, SVG animation." } },
    " I’ve built everything from ",
    { word: "marketing sites", note: { text: "Pixelmatters: a Gatsby site on WordPress that grew into an internal component library." } },
    " to ",
    { word: "real-time fintech platforms", note: { text: "Devexperts: a fintech streaming platform in React and RxJS." } },
    ", a high-traffic prediction markets platform at ",
    { word: "Blip", note: { text: "Blip.pt, November 2025 to October 2026. React, Tailwind, React Query, and a lot of tests." } },
    ", and these days an internal app at ",
    { word: "Primer", note: { text: "Front-end developer at Primer since October 2026, working mainly on its internal app." } },
    ".",
  ],
  [
    "When I’m not writing code, you’ll find me ",
    { word: "climbing rocks", note: { text: "Bouldering, mostly. Short routes, long staring at them first." } },
    " or ",
    { word: "lifting weights", note: { text: "Small, boring increments, done often. The same thing that works for CSS." } },
    ". And I love ",
    { word: "clothes", note: { text: "Hence the rail. Change the outfit on the front page: the clothes come off before the colours change." } },
    ".",
  ],
];
