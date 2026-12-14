"use client";

import Link from "next/link";
import { ViewTransition, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createRail, BAR, type Rail } from "./engine";
import { GarmentArt, Hanger, HangerFront, SwingTag, TAG } from "./Garments";
import { ShoeRow } from "./Shoes";
import { HeadphonesArt } from "./Headphones";
import { SPOTIFY_URL } from "../../site";
import { OUTFITS, PIECES, DEFAULT_OUTFIT, flipName, type OutfitId } from "./outfits";
import { hasSeenEntrance, markEntranceSeen, readOutfit, subscribeOutfit, writeOutfit } from "./outfit-dom";

const noop = () => () => {};

/**
 * The front page: a clothes rail hanging from the ceiling, and the clothes on
 * it are the menu. First visit, the rail drops on its ropes, the hangers swing
 * on and the clothes fall onto them; after that it is simply there, dressed.
 *
 * Each garment is a link wrapped in a <ViewTransition> that shares its name
 * with the page it opens, so following one grows the garment into the page,
 * its colour filling the screen (see THE FLIP in globals.css), and "Put it
 * back" shrinks the page into it again.
 */
export default function Wardrobe() {
  const [intro, setIntro] = useState(false);
  // What the site is wearing, and what the visitor last picked: they differ
  // for the second or so the clothes are off the rail.
  const applied = useSyncExternalStore(subscribeOutfit, readOutfit, () => DEFAULT_OUTFIT);
  const [picked, setPicked] = useState<OutfitId | null>(null);
  const chosen = picked ?? applied;
  const rail = useRef<Rail | null>(null);

  // True only while hydrating server HTML, never on a client navigation. The
  // rail fades in on a hard load; on a client navigation it must be there at
  // once, because the flip back from a page snapshots it immediately.
  const hydrating = useSyncExternalStore(noop, () => false, () => true);
  const firstLoad = useRef(hydrating);

  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const bar = useRef<SVGGElement>(null);
  const ropeA = useRef<SVGLineElement>(null);
  const ropeB = useRef<SVGLineElement>(null);
  const foot = useRef<HTMLElement>(null);
  const legend = useRef<HTMLElement>(null);
  const pieces = useRef<(HTMLAnchorElement | null)[]>([]);
  const cloths = useRef<(SVGGElement | null)[]>([]);
  const tags = useRef<(SVGGElement | null)[]>([]);
  const phones = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = createRail(
      {
        wrap: wrap.current!,
        stage: stage.current!,
        rig: rig.current!,
        bar: bar.current!,
        ropeA: ropeA.current!,
        ropeB: ropeB.current!,
        foot: foot.current,
        legend: legend.current,
        pieces: pieces.current,
        cloths: cloths.current,
        tags: tags.current,
        phones: phones.current,
      },
      {
        onIntro(running) {
          setIntro(running);
          if (!running) {
            markEntranceSeen();
            document.documentElement.removeAttribute("data-fresh");
          }
        },
        onApply(j) {
          writeOutfit(OUTFITS[j].id);
        },
      },
      reduced,
    );
    rail.current = r;
    r.layout();
    const replay = /[?&]intro(=|&|$)/.test(window.location.search);
    const play = replay || !hasSeenEntrance();
    r.start(!play);

    if (firstLoad.current && !play && !reduced) {
      stage.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 260,
        easing: "ease-out",
      });
    }

    const onResize = () => r.layout();
    window.addEventListener("resize", onResize);
    // The header's height changes once the fonts arrive.
    document.fonts?.ready.then(() => rail.current === r && r.layout());
    return () => {
      window.removeEventListener("resize", onResize);
      r.destroy();
      rail.current = null;
    };
  }, []);

  function pick(id: OutfitId) {
    if (id === chosen) return;
    setPicked(id);
    rail.current?.changeOutfit(OUTFITS.findIndex((o) => o.id === id));
  }

  function skip() {
    rail.current?.start(true);
  }

  function replay() {
    rail.current?.start(false);
  }

  const outfit = OUTFITS.find((o) => o.id === chosen)!;

  return (
    <div className="wr">
      <header className="wr-head">
        <div className="wr-id">
          <h1>Pedro Ferreira</h1>
          <p>Front-end developer in Porto</p>
        </div>
        <p className="wr-mid">Collection 2026 — four pieces</p>
        <div className="wr-outfits" role="group" aria-label="Outfit">
          <p aria-hidden>
            Outfit · <span>{outfit.name}</span>
          </p>
          {OUTFITS.map((o) => (
            <button
              key={o.id}
              type="button"
              className="sw"
              aria-label={o.name}
              aria-pressed={o.id === chosen}
              onClick={() => pick(o.id)}
            >
              <svg width="30" height="30" viewBox="-15 -15 30 30" aria-hidden>
                <circle className="hov" r="13" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <circle r="13" fill="none" stroke="currentColor" strokeWidth={o.id === chosen ? 1.6 : 0} />
                <circle r="9.5" fill={o.ink} stroke="currentColor" strokeWidth="0.8" />
                <circle cx="-2.6" cy="-2.6" r="1.4" fill={o.bg} />
                <circle cx="2.6" cy="-2.6" r="1.4" fill={o.bg} />
                <circle cx="-2.6" cy="2.6" r="1.4" fill={o.bg} />
                <circle cx="2.6" cy="2.6" r="1.4" fill={o.bg} />
              </svg>
            </button>
          ))}
        </div>
      </header>

      <main id="main" className="wr-main">
        <div ref={wrap} className="wr-wrap">
          <div
            ref={stage}
            className="wr-stage"
            onPointerMove={(e) => rail.current?.brush(e)}
            onPointerLeave={() => rail.current?.unbrush()}
          >
            <div ref={rig} className="wr-rig">
              <svg
                width={BAR}
                height={780}
                viewBox={`0 0 ${BAR} 780`}
                aria-hidden
                className="wr-rail"
                fill="none"
                stroke="currentColor"
              >
                <circle cx="12" cy="7" r="5" strokeWidth="1.6" />
                <circle cx={BAR - 12} cy="7" r="5" strokeWidth="1.6" />
                <line ref={ropeA} x1="12" y1="12" x2="12" y2="12" strokeWidth="2" />
                <line ref={ropeB} x1={BAR - 12} y1="12" x2={BAR - 12} y2="12" strokeWidth="2" />
                <g ref={bar} transform="translate(0 -40)">
                  <rect x="0" y="-4" width={BAR} height="8" rx="4" fill="currentColor" stroke="none" />
                  <ellipse cx="12" cy="0" rx="5" ry="8" strokeWidth="2" />
                  <ellipse cx={BAR - 12} cy="0" rx="5" ry="8" strokeWidth="2" />
                </g>
              </svg>

              {PIECES.map((p, i) => (
                <ViewTransition key={p.slug} name={flipName(p.slug)} share="flip-back" default="none">
                  <Link
                    href={p.href}
                    ref={(el) => {
                      pieces.current[i] = el;
                    }}
                    className="piece"
                    data-i={i}
                    aria-label={`${p.n}, ${p.label}`}
                    onPointerEnter={(e) => rail.current?.hoverIn(i, e.pointerType)}
                    onPointerLeave={() => rail.current?.hoverOut(i)}
                    onPointerCancel={() => rail.current?.hoverOut(i)}
                    onPointerDown={() => rail.current?.press(i)}
                  >
                    <svg
                      width="220"
                      height="440"
                      viewBox="-110 -10 220 440"
                      aria-hidden
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <Hanger i={i} />
                      <g
                        ref={(el) => {
                          cloths.current[i] = el;
                        }}
                        className="hit cloth"
                        transform="translate(0 -900)"
                      >
                        <GarmentArt i={i} />
                        <g className="tagg" transform={`translate(${TAG[i].x} ${TAG[i].y})`}>
                          <g
                            ref={(el) => {
                              tags.current[i] = el;
                            }}
                            className="tag"
                          >
                            <SwingTag i={i} n={p.n} label={p.label} />
                          </g>
                        </g>
                      </g>
                      <HangerFront i={i} />
                    </svg>
                  </Link>
                </ViewTransition>
              ))}

              <a
                ref={phones}
                href={SPOTIFY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="phones"
                aria-label="My soundtrack: open my Spotify profile (opens in a new tab)"
                onPointerEnter={(e) => rail.current?.phonesIn(e.pointerType)}
              >
                <svg
                  width="120"
                  height="260"
                  viewBox="-60 -20 120 260"
                  aria-hidden
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <HeadphonesArt />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* On a phone the tags are too small to read, so the pieces are
            listed under the rail as well. */}
        <nav ref={legend} className="legend" aria-label="Pieces">
          <ul>
            {PIECES.map((p) => (
              <li key={p.slug}>
                <Link href={p.href} className="lg">
                  <span className="lg-n">{p.n}</span>
                  <span className="lg-label">{p.label.toLowerCase()}</span>
                  <span className="lg-piece">{p.piece}</span>
                  <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden>
                    <path d="M0 5 L13 5 M8 1 L13 5 L8 9" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                </Link>
              </li>
            ))}
            {/* The headphones at the end of the rail, for the same reason. */}
            <li>
              <a href={SPOTIFY_URL} target="_blank" rel="noopener noreferrer" className="lg">
                <span className="lg-n" aria-hidden />
                <span className="lg-label">my soundtrack</span>
                <span className="lg-piece">Headphones</span>
                <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden>
                  <path d="M1 9 L12 1 M5 1 L12 1 L12 8" fill="none" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </a>
            </li>
          </ul>
        </nav>
      </main>

      <footer ref={foot} className="wr-foot">
        <div className="floor">
          <ShoeRow drop={intro} />
        </div>
        <div className="wr-foot-row">
          <p>
            Open for commissions in 2026 <span className="light">· building interfaces since 2019</span>
          </p>
          <div className="wr-foot-actions">
            <p className="light wr-hint">Brush the rail. Take a piece to open it.</p>
            {intro ? (
              <button type="button" className="pill" onClick={skip}>
                Skip intro
              </button>
            ) : (
              <button type="button" className="pill" onClick={replay}>
                Replay entrance
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
