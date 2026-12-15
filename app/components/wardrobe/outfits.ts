// The wardrobe's two lists: the outfits the site can wear, and the pieces on
// the rail. Colours themselves live in globals.css (one block per outfit, keyed
// by <html data-outfit>), so the server can render any page without knowing
// which outfit the visitor picked: the pre-paint script in layout.tsx sets the
// attribute before anything is drawn.

export type OutfitId =
  | "indigo"
  | "brown-sky"
  | "espresso-tan"
  | "amethyst-gold"
  | "pink-jet"
  | "blush-cherry"
  | "petal-blackberry";

/**
 * Indigo is the house colour and comes first. The rest are pairings you would
 * actually wear, mostly around brown: each one dresses the whole rail as an
 * outfit (see the notes beside each block in globals.css).
 */
export const OUTFITS: { id: OutfitId; name: string; bg: string; ink: string }[] = [
  { id: "indigo", name: "Indigo", bg: "#F6F5F1", ink: "#1E3FCC" },
  { id: "brown-sky", name: "Brown & sky", bg: "#DCE7F0", ink: "#4A2D1F" },
  { id: "espresso-tan", name: "Espresso & tan", bg: "#2A1D16", ink: "#D9B58B" },
  // Trials, from Coolors palettes.
  { id: "amethyst-gold", name: "Amethyst & gold", bg: "#240B36", ink: "#F2DC5D" },
  { id: "pink-jet", name: "Pink & jet", bg: "#F9B9F2", ink: "#2B3D41" },
  { id: "blush-cherry", name: "Blush & cherry", bg: "#F6E8EA", ink: "#5A0001" },
  { id: "petal-blackberry", name: "Petal & blackberry", bg: "#E8D6CB", ink: "#5D2E46" },
];

export const DEFAULT_OUTFIT: OutfitId = "indigo";

export function isOutfit(value: unknown): value is OutfitId {
  return OUTFITS.some((o) => o.id === value);
}

/**
 * The menu. Each piece is a page; `index` ties it to its colour role in every
 * outfit (`--p0-fill` … `--p3-line` in globals.css) and to its shape on the
 * rail. The page a piece opens is painted in that piece's fabric, so the flip
 * from garment to page reads as one object turning over.
 */
export const PIECES = [
  { index: 0, n: "01", slug: "projects", href: "/projects", label: "Projects", piece: "Shirt" },
  { index: 1, n: "02", slug: "about", href: "/about", label: "About", piece: "Tee" },
  { index: 2, n: "03", slug: "experience", href: "/experience", label: "Experience", piece: "Trousers" },
  { index: 3, n: "04", slug: "contact", href: "/contact", label: "Contact", piece: "Knit" },
] as const;

export type Piece = (typeof PIECES)[number];
export type PieceSlug = Piece["slug"];

export function getPiece(slug: PieceSlug): Piece {
  return PIECES.find((p) => p.slug === slug)!;
}

/** The view-transition name a garment and its page share. */
export const flipName = (slug: PieceSlug) => `piece-${slug}`;
