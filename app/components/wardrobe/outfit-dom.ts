import { DEFAULT_OUTFIT, isOutfit, type OutfitId } from "./outfits";

const KEY = "wardrobe:outfit";

/**
 * Runs during HTML parse, before first paint: puts the visitor's outfit on
 * <html> so no page ever flashes the default colours on its way to theirs.
 * Kept in sync with `writeOutfit` below by hand — it has to be a string.
 */
export const OUTFIT_PREPAINT = `try{var o=localStorage.getItem('${KEY}');if(o&&/^[a-z-]+$/.test(o))document.documentElement.setAttribute('data-outfit',o)}catch(e){}`;

/** The outfit the page is currently wearing. Client only. */
export function readOutfit(): OutfitId {
  const v = document.documentElement.getAttribute("data-outfit");
  return isOutfit(v) ? v : DEFAULT_OUTFIT;
}

/** Calls back whenever the outfit on <html> changes. */
export function subscribeOutfit(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-outfit"] });
  return () => mo.disconnect();
}

/** Recolours the whole site and remembers the choice for the next visit. */
export function writeOutfit(id: OutfitId) {
  document.documentElement.setAttribute("data-outfit", id);
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Private mode or storage disabled: the outfit still applies, it just
    // won't survive a reload.
  }
}

const SEEN = "wardrobe:seen";

/** Whether this browser has already watched the rail come down. */
export function hasSeenEntrance(): boolean {
  try {
    return localStorage.getItem(SEEN) === "1";
  } catch {
    return false;
  }
}

export function markEntranceSeen() {
  try {
    localStorage.setItem(SEEN, "1");
  } catch {}
}
