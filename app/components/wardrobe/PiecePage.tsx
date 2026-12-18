import Link from "next/link";
import { ViewTransition } from "react";
import { ShoeRow } from "./Shoes";
import { ThisYear } from "../site/now";
import { CookieLink } from "../site/CookieConsent";
import { PIECES, flipName, getPiece, type PieceSlug } from "./outfits";

/**
 * The page a garment turns into. It is painted in that garment's fabric for
 * the current outfit (`.piece-page[data-piece]` in globals.css), and it shares
 * the garment's view-transition name, so the browser flips one into the other.
 * "Put it back" goes home, and the same pair flips the other way.
 */
export default function PiecePage({
  slug,
  children,
}: {
  slug: PieceSlug;
  children: React.ReactNode;
}) {
  const piece = getPiece(slug);
  const next = PIECES[(piece.index + 1) % PIECES.length];

  return (
    <ViewTransition name={flipName(slug)} share="flip" default="none">
      <div className="piece-page" data-piece={piece.index}>
        <header className="pp-head">
          <p className="pp-crumb">
            <span className="tnum">{piece.n} / 0{PIECES.length}</span> · {piece.piece}
          </p>
          <Link href="/" className="pill">
            Put it back
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
              <path d="M1 1 L9 9 M9 1 L1 9" stroke="currentColor" strokeWidth="1.4" fill="none" />
            </svg>
          </Link>
        </header>

        <main id="main" className="pp-main">
          {children}
        </main>

        <footer className="pp-foot">
          <div className="floor">
            <ShoeRow />
          </div>
          <div className="pp-foot-row">
            <p>
              Pedro Ferreira <span className="light">· Collection <ThisYear /></span>
            </p>
            <div className="pp-foot-actions">
              <Link href={next.href} className="pp-next ul">
                Next on the rail: <span className="serif-i">{next.label.toLowerCase()}</span> →
              </Link>
              <CookieLink />
            </div>
          </div>
        </footer>
      </div>
    </ViewTransition>
  );
}
