"use client";

import { ViewTransition, startTransition, useEffect, useRef, useState } from "react";
import type { Project } from "../../data/projects";
import { setScrollLocked } from "../site/SmoothScroll";

/**
 * The projects as records in a cabinet: one cubby each, every sleeve in the
 * project's own colour. Pulling a record out slides its sleeve onto the
 * player (a shared view transition between the cubby and the player), the
 * disc slides out of the sleeve and spins at 33⅓, and the cubby stays empty
 * until the record goes back.
 */
export default function RecordCabinet({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const last = useRef<string | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  function play(slug: string) {
    last.current = slug;
    startTransition(() => setOpen(slug));
  }

  function shelve() {
    startTransition(() => setOpen(null));
  }

  useEffect(() => {
    if (open) {
      closeBtn.current?.focus({ preventScroll: true });
      setScrollLocked(true);
      document.documentElement.style.overflow = "hidden";
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") shelve();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
    setScrollLocked(false);
    document.documentElement.style.overflow = "";
    if (last.current) {
      document.getElementById(`rec-${last.current}`)?.focus({ preventScroll: true });
    }
  }, [open]);

  useEffect(
    () => () => {
      setScrollLocked(false);
      document.documentElement.style.overflow = "";
    },
    [],
  );

  const fill2 = projects.length % 2;
  const fill3 = (3 - (projects.length % 3)) % 3;
  const index = projects.findIndex((p) => p.slug === open);
  const current = index >= 0 ? projects[index] : null;

  return (
    <>
      <div className="cabinet rise" style={{ ["--d" as string]: 3 }} inert={!!current}>
        <ul className="cab-body">
          {projects.map((p, i) => (
            <li key={p.slug} className="cubby">
              {open !== p.slug && (
                <button
                  id={`rec-${p.slug}`}
                  type="button"
                  className="rec"
                  onClick={() => play(p.slug)}
                  aria-label={`Play ${p.title}`}
                  aria-haspopup="dialog"
                  style={{ ["--tilt" as string]: `${[-2.2, 1.4, -1, 2, -1.6, 1][i % 6]}deg` }}
                >
                  <Disc project={p} n={i + 1} />
                  <ViewTransition name={`record-${p.slug}`} share="record" default="none">
                    <Sleeve project={p} n={i + 1} />
                  </ViewTransition>
                </button>
              )}
            </li>
          ))}
          {/* Empty cubbies, so the last shelf is never missing a box: two
              columns on a phone, three from 640px, each counted on its own. */}
          {Array.from({ length: Math.max(fill2, fill3) }, (_, k) => (
            <li
              key={`empty-${k}`}
              className="cubby cubby-empty"
              aria-hidden
              data-two={k < fill2 ? "" : undefined}
              data-three={k < fill3 ? "" : undefined}
            />
          ))}
        </ul>
      </div>

      {current && (
        <div
          className="player"
          role="dialog"
          aria-modal="true"
          aria-labelledby="player-title"
          data-lenis-prevent
        >
          <div className="player-bar">
            <p className="label">
              Now playing · LP {String(index + 1).padStart(2, "0")}
            </p>
            <button ref={closeBtn} type="button" className="pill" onClick={shelve}>
              Back in the cabinet
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                <path d="M1 1 L9 9 M9 1 L1 9" stroke="currentColor" strokeWidth="1.4" fill="none" />
              </svg>
            </button>
          </div>

          <div className="player-grid">
            <div className="player-art">
              <div className="player-deck">
                <Disc project={current} n={index + 1} spinning />
                <ViewTransition name={`record-${current.slug}`} share="record" default="none">
                  <Sleeve project={current} n={index + 1} />
                </ViewTransition>
              </div>
            </div>

            <div className="player-info">
              <p className="label rise">
                {current.role} · {current.year}
              </p>
              <h2 id="player-title" className="player-title rise" style={{ ["--d" as string]: 1 }}>
                {current.title}
              </h2>
              <p className="player-summary rise" style={{ ["--d" as string]: 2 }}>
                {current.summary}
              </p>
              <div className="player-notes rise" style={{ ["--d" as string]: 3 }}>
                <p className="label">Liner notes</p>
                {current.body.map((para, k) => (
                  <p key={k}>{para}</p>
                ))}
              </div>
              <ul className="player-tags rise" style={{ ["--d" as string]: 4 }} aria-label="Built with">
                {current.tags.map((t) => (
                  <li key={t} className="sticker">
                    {t}
                  </li>
                ))}
              </ul>
              {current.url && (
                <p className="rise" style={{ ["--d" as string]: 5 }}>
                  <a className="ul player-link" href={current.url} target="_blank" rel="noreferrer">
                    {current.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} ↗
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** A different mark on each sleeve, in the sleeve's own line. */
function Motif({ n }: { n: number }) {
  const kind = (n - 1) % 6;
  return (
    <svg className="sl-motif" viewBox="0 0 100 100" aria-hidden fill="none" stroke="currentColor" strokeWidth="1">
      {kind === 0 && (
        <>
          <path d="M-4 80 C18 52 44 48 68 63 C82 72 94 70 104 66" />
          <path d="M57 54 L57 41 L66 44 L57 47" />
        </>
      )}
      {kind === 1 && [7, 13, 19, 25, 31].map((r) => <circle key={r} cx="72" cy="30" r={r} />)}
      {kind === 2 &&
        Array.from({ length: 36 }, (_, k) => (
          <circle key={k} cx={46 + (k % 6) * 9} cy={14 + Math.floor(k / 6) * 9} r="1.3" fill="currentColor" stroke="none" />
        ))}
      {kind === 3 &&
        [16, 24, 32, 40, 48, 56].map((y) => <path key={y} d={`M0 ${y} L100 ${y}`} strokeWidth="3.2" />)}
      {kind === 4 && (
        <>
          <path d="M22 72 A28 28 0 0 1 78 72" />
          {[-60, -30, 0, 30, 60].map((a) => (
            <path key={a} d="M50 36 L50 28" transform={`rotate(${a} 50 72)`} />
          ))}
        </>
      )}
      {kind === 5 && [0, 12, 24, 36, 48].map((o) => <path key={o} d={`M${o + 40} 0 L${o - 10} 100`} />)}
    </svg>
  );
}

function Sleeve({ project, n }: { project: Project; n: number }) {
  return (
    <span className="sleeve" style={{ background: project.accent }}>
      <Motif n={n} />
      <span className="sl-top">
        <span>LP {String(n).padStart(2, "0")}</span>
        <span>{project.year}</span>
      </span>
      <span className="sl-title">{project.title}</span>
    </span>
  );
}

function Disc({ project, n, spinning = false }: { project: Project; n: number; spinning?: boolean }) {
  return (
    <span className={spinning ? "disc disc-out" : "disc"} aria-hidden>
      <svg viewBox="-50 -50 100 100" className={spinning ? "disc-svg spin" : "disc-svg"}>
        <circle r="49.5" fill="#121216" />
        {[46.5, 44, 41.5, 39, 36.5, 34, 31.5, 29, 26.5, 24, 21.5].map((r) => (
          <circle key={r} r={r} fill="none" stroke="#fff" strokeOpacity="0.07" strokeWidth="0.5" />
        ))}
        <circle r="17" fill={project.accent} />
        <text y="-6.5" fontSize="3.6" textAnchor="middle" fill="#f6f5f1" fontFamily="var(--font-martian-mono)">
          LP {String(n).padStart(2, "0")} · 33⅓
        </text>
        <text y="5" fontSize="6" textAnchor="middle" fill="#f6f5f1" fontStyle="italic" fontFamily="var(--font-newsreader)">
          {project.title.length > 14 ? project.title.split(" ")[0] : project.title}
        </text>
        <circle r="1.5" fill="#f6f5f1" />
      </svg>
      <span className="disc-sheen" />
    </span>
  );
}
