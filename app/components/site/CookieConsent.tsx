"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import { ANALYTICS_ENABLED, GA_ID } from "../../site";
import { ASK, askAgain, setConsent, useConsent, type Consent } from "./consent";

/**
 * The cookie question, as one of the About page's note cards: bottom left,
 * a moment after the page opens, on every page until it's answered. Yes and
 * no are the same size and one click each, and Google Analytics only loads
 * after a yes (and, as before, only on the live site).
 *
 * The "Cookies" links in the footers bring it back with the current answer
 * pressed, to change it or leave it.
 */
export default function CookieConsent() {
  const consent = useConsent();
  const [asked, setAsked] = useState(false);
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    const ask = () => setAsked(true);
    window.addEventListener(ASK, ask);
    return () => window.removeEventListener(ASK, ask);
  }, []);

  // Brought back from a footer: move focus into it, onto the current answer.
  useEffect(() => {
    if (!asked) return;
    const q = (s: string) => card.current?.querySelector<HTMLButtonElement>(s);
    (q("[aria-pressed=true]") ?? q("button"))?.focus();
  }, [asked]);

  const answer = (a: Consent) => {
    setConsent(a);
    setAsked(false);
  };
  const open = consent === null || (asked && consent !== undefined);

  return (
    <>
      {ANALYTICS_ENABLED && consent === "granted" && <GoogleAnalytics gaId={GA_ID} />}
      {open && (
        <section ref={card} className="cookie-card" aria-label="Cookies" data-again={asked ? "" : undefined}>
          <p className="note-head">
            <span>Cookies</span>
            <span className="serif-i">one quick question</span>
          </p>
          <p className="note-text">
            Can I count visits with Google Analytics? It sets a few cookies, and only if you say yes. You can change your
            mind under Cookies at the bottom of any page.
          </p>
          <div className="cookie-actions">
            <button type="button" className="pill" aria-pressed={consent === "granted"} onClick={() => answer("granted")}>
              Sure
            </button>
            <button type="button" className="pill" aria-pressed={consent === "denied"} onClick={() => answer("denied")}>
              No thanks
            </button>
          </div>
        </section>
      )}
    </>
  );
}

/** The footer link that brings the card back. */
export function CookieLink() {
  return (
    <button type="button" className="cookie-link ul" onClick={askAgain}>
      Cookies
    </button>
  );
}
