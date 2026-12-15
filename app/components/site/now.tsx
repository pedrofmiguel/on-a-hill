"use client";

import { useSyncExternalStore } from "react";
import type { Job } from "../../data/experience";

/**
 * The visitor's "now", for the few words on the site that depend on the date:
 * the collection's year, and how long Pedro has been at his current job.
 *
 * The pages are built ahead of time, so their HTML says whatever was true the
 * month they were built in (`BUILT_AT`, baked in by next.config). While a page
 * hydrates, React renders that same answer, so the two agree, then renders
 * again with the visitor's own date if it differs. So the year turns over on
 * the first of January without a redeploy.
 */
function thisMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
const BUILT = process.env.BUILT_AT ?? thisMonth();
const subscribe = () => () => {};

/** The month it is for the visitor, "YYYY-MM" (the build month, before hydration). */
export function useMonth() {
  return useSyncExternalStore(subscribe, thisMonth, () => BUILT);
}

/** This year, as text. */
export function ThisYear() {
  return <>{useMonth().slice(0, 4)}</>;
}

/** "2 years 7 months", from one "YYYY-MM" to another, counting both, the way a CV does. */
export function lengthBetween(from: string, to: string) {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  const months = Math.max(1, (ty - fy) * 12 + (tm - fm) + 1);
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} year${y > 1 ? "s" : ""}`, m && `${m} month${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}

/** How long a job lasted, as written; for the current one, counted up to now. */
export function JobLength({ length }: { length: Job["length"] }) {
  const now = useMonth();
  return <>{typeof length === "string" ? length : lengthBetween(length.since, now)}</>;
}
