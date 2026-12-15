// The about page: one long text, with something behind some of the words.
//
// A paragraph is a list of pieces: plain strings, a word with a note, a word
// with a link, or a word with a toy. A note shows in a card that follows the
// pointer (or under the word, on a tap or with the keyboard): text, a photo,
// a live preview of a website, or a little drawing. A toy is an effect on the
// word itself; a link can fly off, too (`fly`).

import { CONTACT_EMAIL, SOCIALS } from "../site";

export type AboutNote = {
  /** Read out with the word; when the note is a photo, describe the photo. */
  text: string;
  image?: { src: string; width: number; height: number };
  /**
   * A looping clip (an animated WebP, cut to the photo's frame) that takes
   * turns with the photo while the card is open. Loaded on the first open.
   */
  clip?: string;
  /**
   * A live, scaled-down look at a website, in a little browser window. It is
   * only loaded the first time someone opens the note. `poster` shows while
   * it loads (the site's own share image is a good one).
   */
  preview?: { url: string; poster?: string };
  /** A small looping drawing above the text: the cane and top hat. */
  scene?: "graduation";
  /** A portrait photo in a bigger card. */
  big?: boolean;
  /**
   * Something that also happens on the page, at the word:
   * - climber: Pedro's climber climbs up through the text, once per hover.
   * - cup: a cup of coffee sits on the word and steams while the note is open.
   * - wallet: a wallet turns upside down and the money falls out, once per hover.
   * - pan: a frying pan catches fire and a knife drops into the word, once per hover.
   * - dice: a d20 rolls in and comes up 20, then lightning blasts it off the screen, once per hover.
   */
  act?: "climber" | "cup" | "wallet" | "pan" | "dice";
};

/**
 * - source: the word turns into its own markup.
 * - app: the word gets a notification badge that counts every visit.
 * - astronaut: the words dissolve into the floating astronaut, who drifts
 *   around the page, thinking, and comes back to be the words again.
 */
export type AboutToy = "source" | "app" | "astronaut";

export type AboutPiece =
  | string
  | { word: string; note: AboutNote }
  | { word: string; href: string; fly?: "dove" | "plane" }
  | { word: string; toy: AboutToy };

const INSTAGRAM = SOCIALS.find((s) => s.label === "Instagram")!.href;

/** The portraits are 640 wide; a landscape one says its width. */
const photo = (name: string, height: number, width = 640) => ({ src: `/about/${name}.webp`, width, height });

export const ABOUT: AboutPiece[][] = [
  [
    "Hey, thanks for stopping by. I’m Pedro, a front-end developer based in ",
    {
      word: "Porto",
      note: {
        text: "A photo of a street in Porto, looking over rooftops and trees to a bridge in the haze, then a clip of the crowd at an FC Porto game, flags waving.",
        image: photo("porto", 480, 720),
        clip: "/about/porto-game.webp",
      },
    },
    ". I’ve been building for the web since ",
    { word: "2019", note: { text: "Graduated from ESMAD in 2019.", scene: "graduation" } },
    ", and right now I’m at ",
    {
      word: "Primer",
      note: {
        text: "Front-end developer at Primer since October 2026, working mainly on its internal app.",
        preview: {
          url: "https://primer.io/",
          poster:
            "https://cdn.prod.website-files.com/6acf46085080e16b51f92790/6ae21937b2312699c805c7b3_primer-og-1200x630.png",
        },
      },
    },
    ".",
  ],
  [
    "I’ve moved around the industry and tried a lot of it: ",
    { word: "websites", toy: "source" },
    ", ",
    { word: "web apps", toy: "app" },
    ", mobile apps. I’ve worked with doctors, engineers, ",
    {
      word: "artisans",
      note: {
        text: "Já Fui: handmade bags, wallets and backpacks from upcycled fabric. I built its shop; it’s in the record cabinet.",
        // The site has no share image, so the window stays plain until it loads.
        preview: { url: "https://www.jafui.store/" },
      },
    },
    " and ",
    {
      word: "chefs",
      note: {
        text: "bravio: a private chef from Porto with no restaurant to point at. It’s in the record cabinet.",
        preview: {
          url: "https://www.wearebravio.pt/",
          poster: "https://www.wearebravio.pt/opengraph-image",
        },
      },
    },
    ", and every one of them had something to teach me.",
  ],
  [
    "I love building things, and I can ",
    { word: "design, code and plan", toy: "astronaut" },
    " them, so a project never has to change hands halfway.",
  ],
  [
    "Away from the desk it’s ",
    {
      word: "climbing",
      note: { text: "A photo of me bouldering, hanging off an overhang.", image: photo("climbing", 1138), act: "climber" },
    },
    ", ",
    {
      word: "cooking",
      note: {
        text: "A photo of bowls of noodles with bok choy, lined up on a steel counter.",
        image: photo("cooking", 853),
        act: "pan",
      },
    },
    ", time with friends, ",
    {
      word: "fashion",
      note: {
        text: "A photo of me in a navy, red and white sailing jacket, flipping through records.",
        image: photo("fashion", 853),
        act: "wallet",
      },
    },
    ", good ",
    {
      word: "coffee",
      note: {
        text: "A photo of me outside Hicaru Coffee Roaster in Osaka, coffee in hand.",
        image: photo("coffee", 853),
        big: true,
        act: "cup",
      },
    },
    " and my ",
    { word: "nerd hobbies", note: { text: "Video games, mostly.", act: "dice" } },
    ".",
  ],
  [
    "Want to work together? Send me an ",
    { word: "email", href: `mailto:${CONTACT_EMAIL}`, fly: "dove" },
    " or a ",
    { word: "DM", href: INSTAGRAM, fly: "plane" },
    ", and we’ll talk your project through, end to end.",
  ],
];
