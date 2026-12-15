"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  head,
  leftHand,
  rightHand,
  shoulders,
  type PeekPiece,
} from "./peekArt";

/**
 * "Olá": Pedro peeks over the word. His hands come up and grab the top of
 * it, he pulls himself up between them, tilts his head and drums his fingers
 * hello, then ducks back down and lets go. It plays once when the page
 * opens, as a greeting, and again on every hover, tap or Enter.
 *
 * The drawing is his own (peekArt.ts), cut into pieces that move on their
 * own. It sits behind the paragraph's text and its box ends at the top of
 * the letters, so he comes up from behind the word the way someone looks
 * over a wall; the shoulders are also cut at the ledge, just above where his
 * fingers hang over it.
 *
 * With reduced motion it never plays on its own; a hover or tap shows him
 * there, still.
 */

/** The drawing's box (peekArt.ts units) and the ledge his fingers hang over. */
const W = 818;
const H = 700;
const LEDGE = 654;

function Piece({ piece }: { piece: PeekPiece }) {
  return (
    <>
      <path d={piece.under} className="th-under" />
      <path d={piece.ink} fill="currentColor" fillRule="evenodd" />
    </>
  );
}

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HelloWord({ word }: { word: string }) {
  // Bumped to replay: the drawing is keyed on it, so its animations restart.
  const [run, setRun] = useState(0);
  const [still, setStill] = useState(false);
  const playing = useRef(false);
  const pointer = useRef("");
  const timer = useRef(0);
  const id = useId().replace(/:/g, "");

  const play = () => {
    if (reducedMotion()) {
      clearTimeout(timer.current);
      setStill(true);
      timer.current = window.setTimeout(() => setStill(false), 1800);
      return;
    }
    if (playing.current) return;
    playing.current = true;
    setRun((n) => n + 1);
  };

  // Once on arrival, after the paragraph has risen in.
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (reducedMotion() || playing.current) return;
      playing.current = true;
      setRun((n) => n + 1);
    }, 1100);
    return () => {
      clearTimeout(t);
      clearTimeout(timer.current);
    };
  }, []);

  const shown = run > 0 || still;

  return (
    <button
      type="button"
      className="hw toy toy-hi"
      onPointerEnter={(e) => e.pointerType === "mouse" && play()}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onClick={(e) => {
        if (e.detail > 0 && pointer.current === "mouse") return;
        play();
      }}
    >
      {shown && (
        <span className="th-peek" aria-hidden>
          <svg
            key={run}
            viewBox={`0 0 ${W} ${H}`}
            className={still ? "th-still" : undefined}
            onAnimationEnd={(e) => {
              if (e.animationName !== "th-body") return;
              playing.current = false;
              setRun(0);
            }}
          >
            <defs>
              <clipPath id={`${id}-ledge`}>
                <rect width={W} height={LEDGE} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${id}-ledge)`}>
              <g className="th-body">
                <Piece piece={shoulders} />
                <g className="th-head">
                  <Piece piece={head} />
                </g>
              </g>
            </g>
            <g className="th-lh">
              <Piece piece={leftHand} />
            </g>
            <g className="th-rh">
              <g className="th-tap">
                <Piece piece={rightHand} />
              </g>
            </g>
          </svg>
        </span>
      )}
      {word}
    </button>
  );
}
