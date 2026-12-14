"use client";

import { useEffect, useRef, useState } from "react";

/** "web apps" → "WebApps", for the word written as a component. */
const pascal = (s: string) =>
  s
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * "websites": the word turns into its own markup, `<Websites />`, with a
 * caret after it. A mouse shows it while hovering; a tap or Enter shows it
 * for a moment.
 */
export function SourceWord({ word }: { word: string }) {
  const [on, setOn] = useState(false);
  const pointer = useRef("");
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className="hw toy toy-src"
      data-flip={on ? "" : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setOn(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOn(false)}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onClick={(e) => {
        if (e.detail > 0 && pointer.current === "mouse") return;
        clearTimeout(timer.current);
        setOn(true);
        timer.current = window.setTimeout(() => setOn(false), 1800);
      }}
      onBlur={() => setOn(false)}
    >
      <span className="ts-word">{word}</span>
      <span className="ts-code" aria-hidden>
        <i>&lt;</i>
        {pascal(word)}
        <i> /&gt;</i>
        <b className="ts-caret" />
      </span>
    </button>
  );
}

/**
 * "web apps": an app keeps state, so this word does too. Every visit (a
 * hover, a click, a tap) adds a notification to its badge, which bumps.
 */
export function AppWord({ word }: { word: string }) {
  const [count, setCount] = useState(0);
  const [on, setOn] = useState(false);
  const badge = useRef<HTMLSpanElement>(null);
  const pointer = useRef("");
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Each new notification gives the badge a little bump.
  useEffect(() => {
    if (!count || reducedMotion()) return;
    badge.current?.animate(
      [{ transform: "scale(0.55)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }],
      { duration: 420, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
    );
  }, [count]);

  function ping() {
    clearTimeout(timer.current);
    setCount((c) => c + 1);
    setOn(true);
  }
  function hideIn(ms: number) {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOn(false), ms);
  }

  return (
    <button
      type="button"
      className="hw toy toy-app"
      data-ping={on ? "" : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && ping()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hideIn(900)}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onClick={(e) => {
        ping();
        if (!(e.detail > 0 && pointer.current === "mouse")) hideIn(1800);
      }}
      onBlur={() => hideIn(0)}
    >
      {word}
      <span ref={badge} className="ta-badge" aria-hidden>
        {count > 99 ? "99+" : count || 1}
      </span>
    </button>
  );
}
