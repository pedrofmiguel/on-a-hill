// The single source of truth for the work shown on /projects.
//
// Add, remove, or reorder entries here — the carousel, the modal, the full
// project pages, and the sitemap all read from this list. Keep `slug` stable
// once a project is live, since it's the shareable URL (/projects/<slug>).

export type Project = {
  slug: string;
  title: string;
  /** e.g. "Code", "Design + Code" — mirrors the label style in the reference. */
  role: string;
  year: string;
  /** One or two sentences. Shown on the card and at the top of the modal. */
  summary: string;
  /** Longer prose for the detail view. Each string is a paragraph. */
  body: string[];
  /** Short technology / discipline tags rendered as pills. */
  tags: string[];
  /** Optional live link. */
  url?: string;
  /**
   * Optional hero shot for the detail view, as a path under `public/`.
   * Without one the write-up simply runs straight from the summary into the
   * prose — there is no placeholder. A flat block of the accent colour used to
   * stand in here, and it read as a broken image rather than as a choice.
   */
  image?: { src: string; alt: string; width: number; height: number };
  /**
   * The project's colour. Backs the folder tab on hover — and permanently on
   * touch, where there is no hover to trigger it.
   */
  accent: string;
};

export const PROJECTS: Project[] = [
  {
    // Slug kept as "on-a-hill" even though the title now reads plainly: the
    // URL has been shared, and the file header asks for slugs to stay put.
    slug: "on-a-hill",
    title: "Personal Website",
    role: "Design + Code",
    year: "2026",
    summary:
      "This site. Paper, ink, one typeface — and a short trip to orbit on the way in.",
    body: [
      "Built with Next.js, and mostly left alone. Everything is monospace on paper: one typeface, hairlines instead of boxes, and no colour anywhere except the block each project gets to itself.",
      "The exception is the way in. The entrance is a line drawing — the top of a wireframe globe too big for the frame, two satellites crossing on dashed tracks, the odd meteor, and a drawing of me floating above it all in a spacesuit. Press Enter and nothing fades: the satellites climb away, I drift off, and the globe lifts off the page one line at a time.",
      "None of it is WebGL. It is SVG and Motion; the globe turns because its twelve meridians are recomputed every frame, since no 2D transform can rotate a sphere. The only thing the intro waits for is the font.",
    ],
    tags: ["Next.js", "SVG", "Motion", "Tailwind", "Lenis"],
    url: "https://github.com/pedrofmiguel/on-a-hill",
    accent: "oklch(0.66 0.2 34)",
  },
  {
    slug: "digi",
    title: "digi",
    role: "Code",
    year: "2026",
    summary:
      "The digidestined, put to work. A crew of named agents living inside Claude Code, each summoned by a slash command, each owning one job.",
    body: [
      "A personal agent system: Joe searches the Obsidian vault, Matt researches the web, Tai reviews code, Sora argues about design, Izzy keeps projects moving. Digi coordinates the rest.",
      "The cast is the Digimon one, and that is doing more work than a joke. Names you already know carry a temperament with them, so knowing which agent to reach for costs nothing — where a single general-purpose assistant makes you re-explain the job every time.",
      "Shell installers for macOS and Windows, wired into Obsidian, Slack, and Atlassian so the agents work against real day-to-day tools rather than a sandbox.",
    ],
    tags: ["Claude Code", "Agents", "Obsidian", "Slack", "Shell"],
    url: "https://github.com/pedroferreira4/digi",
    accent: "oklch(0.6 0.17 300)",
  },
  {
    slug: "skills-bag",
    title: "Skills Bag",
    role: "Design + Code",
    year: "2026",
    summary:
      "A native desktop app for the folder of Claude skills you would otherwise be editing by hand.",
    body: [
      "Browse, search, create, and edit the skills in ~/.claude/skills without opening a file manager. Disabling a skill moves it aside rather than deleting it, so turning something off is never a decision you have to be sure about.",
      "Skills can be imported from anywhere on disk as symlinks, and deletion is symlink-aware — it removes the link and leaves the source where it is.",
      "React 19 and Tailwind v4 over a Rust backend, packaged with Tauri. macOS installs in one command; Windows builds the installer.",
    ],
    tags: ["Tauri", "Rust", "React", "TypeScript", "Tailwind"],
    url: "https://github.com/pedrofmiguel/skills-bag",
    accent: "oklch(0.55 0.13 75)",
  },
  {
    slug: "diff-erent",
    title: "diff-erent",
    role: "Code",
    year: "2026",
    summary:
      "A git diff view built for reviewing rather than reading — hunks that summarise themselves, and a rail showing what each change puts at risk.",
    body: [
      "An extension for VS Code and Cursor that replaces the side-by-side diff for review work. Every hunk carries a summary of what it actually changed — behaviour, imports, exports, styles — so a long diff can be triaged before it is read line by line.",
      "Token-level inline diffing for word changes, filtering by file name or status, and an impact rail built from the static import graph that flags which files a change reaches into.",
      "The analysis engine is deliberately separate from the extension layer: the core modules run under plain Node, with no editor attached.",
    ],
    tags: ["TypeScript", "VS Code", "Node.js", "Git"],
    url: "https://github.com/pedrofmiguel/diff-erent",
    accent: "oklch(0.55 0.12 240)",
  },
  {
    slug: "rocksteady-barbershop",
    title: "Rocksteady Barbearia",
    role: "Design + Code",
    year: "2026",
    summary:
      "A barbershop on Av. Vasco da Gama, and the booking system it runs on. One deep green, one enormous word, and a chair you can actually reserve.",
    body: [
      "The shop needed bookings more than it needed a brochure, so the whole site is built around one path: pick your barber, pick your slot, done. Vitinho or Marcondes, chosen by face rather than from a dropdown — in a barbershop you are booking a person, not a service.",
      "The homepage spends everything on one gesture. ROCKSTEADY set at the full width of the screen in white on #015136, with a dotted halftone drifting underneath the type, and a single button below it. There is no scrolling tour of the premises and no stock photography of scissors.",
      "WordPress underneath, with PHP and hand-written CSS over the top rather than a page builder — the shop can change its own hours and prices without calling me, which is the only reason to be on WordPress at all.",
    ],
    tags: ["WordPress", "PHP", "HTML", "CSS", "Booking System"],
    url: "https://www.rocksteady-barbearia.com/",
    image: {
      src: "/projects/rocksteady-barbearia.png",
      alt: "The Rocksteady Barbearia homepage: ROCKSTEADY set across the full width of the screen in white on deep green, a dotted halftone drifting behind the type, and a single Marcações button below it.",
      width: 3200,
      height: 2000,
    },
    /* Sampled from the live stylesheet, not matched by eye: #015136. */
    accent: "oklch(0.385 0.083 162)",
  },
  {
    slug: "bravio",
    title: "bravio",
    role: "Design + Code",
    year: "2026",
    summary:
      "A private chef from Porto with no restaurant to point at. No fixed address, so the site has to do the work a dining room would.",
    body: [
      "bravio cooks in other people's kitchens — private dinners, weddings and baptisms, a chef who stays for the weekend or the season. There is no room to photograph and no menu to post, so the site sells the idea instead: \"Sem morada. Cozinha sem limites.\" No fixed address, cooking without limits.",
      "One deep fig, a cream the colour of linen, and a hand-cut mark spreading out behind the headline like something between a sea creature and a set of hands. Outfit for the display type, DM Sans for everything that has to be read.",
      "Everything ends at the enquiry form: the date, the number of people, the occasion, the place. That is what a chef needs to answer, so it is all the form asks. Bilingual in Portuguese and English, built in Next.js and Tailwind.",
    ],
    tags: ["Next.js", "Tailwind", "TypeScript", "i18n", "Brand"],
    url: "https://www.wearebravio.pt/",
    image: {
      src: "/projects/bravio.png",
      alt: "The bravio homepage: \"Sem morada. Cozinha sem limites.\" in large cream type on deep fig, over a muted hand-cut mark that spreads out behind the headline, with a Reserve a sua data button below.",
      width: 3200,
      height: 2000,
    },
    /* Sampled from the live stylesheet, not matched by eye: #341114. */
    accent: "oklch(0.235 0.057 17)",
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
