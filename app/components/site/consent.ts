import { useSyncExternalStore } from "react";
import { GA_ID } from "../../site";

/**
 * The visitor's answer to the cookie question (CookieConsent.tsx).
 *
 * Google Analytics is the only thing on the site that sets cookies, so the
 * question is just about that, and nothing loads until it's answered yes. The
 * answer itself is kept in localStorage, which never leaves the browser, with
 * a copy in memory for browsers that refuse storage, so the card doesn't keep
 * coming back within a visit there.
 */
export type Consent = "granted" | "denied";

const KEY = "cookies:analytics";
const CHANGE = "cookies:change";
/** Fired by the "Cookies" links in the footers to bring the card back. */
export const ASK = "cookies:ask";

let memory: Consent | null = null;

function read(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "granted" || v === "denied") return v;
  } catch {}
  return memory;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * The answer, or null before there is one. Undefined while rendering on the
 * server and hydrating, when it can't be known yet: nothing depending on it
 * renders until the browser has read it.
 */
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}

export function setConsent(answer: Consent) {
  memory = answer;
  try {
    localStorage.setItem(KEY, answer);
  } catch {}
  // gtag checks this before every hit, so a no stops it straight away even
  // when the script already loaded earlier in the visit.
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = answer === "denied";
  if (answer === "denied") clearAnalyticsCookies();
  window.dispatchEvent(new Event(CHANGE));
}

export function askAgain() {
  window.dispatchEvent(new Event(ASK));
}

/** GA's own cookies, on this host and on each domain above it. */
function clearAnalyticsCookies() {
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => n === "_ga" || n.startsWith("_ga_") || n === "_gid" || n.startsWith("_gat"));
  const parts = location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const name of names) {
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
}
