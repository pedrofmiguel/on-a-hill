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
  /**
   * Optional drawing for the record sleeve, in place of the pattern it would
   * otherwise get from its place on the shelf.
   */
  cover?: "handbag";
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
      "A website that looks like the person it belongs to: clothes, records and a bit of chaos, with something to play with everywhere.",
    body: [
      "The front page is a clothes rail, and the clothes on it are the menu. On a first visit the rail drops in on its ropes and the clothes fall onto their hangers; pick a garment and it turns into its page. Change the outfit and the whole site changes colour with it.",
      "Music gets the projects: each one is a record in a cabinet, out of its sleeve and onto the turntable. A pair of headphones hangs on the rail, plugged into my Spotify.",
      "The chaos is on the about page, where half the words do something. One turns into me in a spacesuit and floats off round the page, an email becomes a dove, a climber climbs the text and a wallet empties itself over the word wardrobe. All of it SVG, Motion and view transitions, no WebGL.",
    ],
    tags: ["Next.js", "View Transitions", "SVG", "Motion", "Tailwind"],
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
  {
    slug: "ja-fui",
    title: "Já Fui",
    role: "Design + Code",
    year: "2026",
    summary:
      "A shop for handmade bags, wallets and backpacks sewn from upcycled fabric. The first line says it: \"Já fui sofá, lençol e cortina. Agora sou tua.\"",
    body: [
      "Já Fui makes bags, wallets and backpacks out of fabric that had a life before: sofas, sheets, curtains. The name means \"I used to be\", and the home page finishes the sentence in the client's own drawings: I used to be a sofa, a sheet and a curtain. Now I'm yours.",
      "Behind the shop is a backoffice the client runs themselves: products with their colours and photos, collections, coupons, shipping prices, the shops that resell the bags and the calendar of markets, with accounts for admins and editors. Orders wait for approval, and a piece can be swapped or taken off before one goes out.",
      "Customers pay online, or collect by hand at a market they pick in the checkout. The site and every email, from the order to the parcel's tracking link, come in Portuguese or English. Built with Next.js, Supabase and Tailwind.",
    ],
    tags: ["Next.js", "Supabase", "Tailwind", "E-commerce", "i18n"],
    url: "https://www.jafui.store/",
    /* The shop's own olive, from its stylesheet: #6B7D37. */
    accent: "oklch(0.559 0.098 122)",
    /* The shop sells bags, so its record comes in one. */
    cover: "handbag",
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
