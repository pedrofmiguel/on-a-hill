"use client";

import { useState } from "react";
import type { Job } from "../../data/experience";
import { JobLength } from "../site/now";

/**
 * The work history as a list you open one row at a time, newest first. Each
 * row unfolds in place (grid rows 0fr → 1fr), so the page never jumps to a
 * modal and the order stays readable as a timeline.
 */
export default function ExperienceList({ jobs }: { jobs: Job[] }) {
  const [open, setOpen] = useState<string | null>(jobs[0]?.slug ?? null);

  return (
    <ol className="xp">
      {jobs.map((job, i) => {
        const on = open === job.slug;
        const hasMore = job.body.length > 0 || job.stack.length > 0;
        return (
          <li key={job.slug} className="xp-row rise" data-give style={{ ["--d" as string]: Math.min(i, 6) + 2 }}>
            <div className="xp-row-in reveal">
              <button
                type="button"
                className="xp-head"
                aria-expanded={on}
                aria-controls={`xp-${job.slug}`}
                onClick={() => setOpen(on ? null : job.slug)}
              >
                <span className="xp-years tnum">{job.years}</span>
                <span className="xp-company">{job.company}</span>
                <span className="xp-role">{job.role}</span>
                <span className="xp-plus" aria-hidden />
              </button>
              <div id={`xp-${job.slug}`} className="xp-panel" data-open={on ? "" : undefined} inert={!on}>
                <div className="xp-panel-in">
                  <p className="xp-meta">
                    {job.period} · <JobLength length={job.length} />
                    {job.location ? ` · ${job.location}` : ""}
                  </p>
                  {job.body.map((para, k) => (
                    <p key={k} className="xp-body">
                      {para}
                    </p>
                  ))}
                  {hasMore && (
                    <ul className="xp-stack" aria-label="Stack">
                      {job.stack.map((s) => (
                        <li key={s} className="sticker">
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
