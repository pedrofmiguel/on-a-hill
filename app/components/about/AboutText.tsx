"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import type { AboutNote, AboutPiece } from "../../data/about";

type Active = { id: number; word: string; note: AboutNote } | null;

const CARD_W = 300;

/**
 * Big text with notes behind some words. With a mouse the note follows the
 * pointer on a spring; with a tap or the keyboard it opens under the word.
 * The card is decoration for sighted readers: every word also carries its
 * note through aria-describedby.
 */
export default function AboutText({ paragraphs }: { paragraphs: AboutPiece[][] }) {
  const [active, setActive] = useState<Active>(null);
  const lastPointer = useRef("");
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 520, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 520, damping: 40, mass: 0.5 });

  // A tap anywhere else closes a note opened by a tap.
  useEffect(() => {
    if (!active) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".hw")) setActive(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [active]);

  function place(px: number, py: number, jump: boolean) {
    const w = window.innerWidth;
    const left = px + 18 + CARD_W > w - 12 ? px - CARD_W - 18 : px + 18;
    const nx = Math.max(12, left);
    const ny = py + 22;
    x.set(nx);
    y.set(ny);
    if (jump || reduced) {
      sx.jump(nx);
      sy.jump(ny);
    }
  }

  function atWord(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    place(r.left, r.bottom - 12, true);
  }

  let n = 0;
  return (
    <>
      <div className="about-text">
        {paragraphs.map((para, pi) => (
          <p key={pi} className="rise" style={{ ["--d" as string]: pi + 1 }}>
            {para.map((piece, k) => {
              if (typeof piece === "string") return <Fragment key={k}>{piece}</Fragment>;
              const id = ++n;
              const on = active?.id === id;
              return (
                <Fragment key={k}>
                  <button
                    type="button"
                    className="hw"
                    data-on={on ? "" : undefined}
                    aria-describedby={`note-${id}`}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      place(e.clientX, e.clientY, !active);
                      setActive({ id, word: piece.word, note: piece.note });
                    }}
                    onPointerDown={(e) => (lastPointer.current = e.pointerType)}
                    onPointerMove={(e) => e.pointerType === "mouse" && place(e.clientX, e.clientY, false)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                    onClick={(e) => {
                      // Mouse users already see it; a tap or Enter toggles it.
                      if (e.detail > 0 && lastPointer.current === "mouse") return;
                      if (on) return setActive(null);
                      atWord(e.currentTarget);
                      setActive({ id, word: piece.word, note: piece.note });
                    }}
                    onFocus={(e) => {
                      if (!e.currentTarget.matches(":focus-visible")) return;
                      atWord(e.currentTarget);
                      setActive({ id, word: piece.word, note: piece.note });
                    }}
                    onBlur={() => setActive(null)}
                  >
                    {piece.word}
                    <sup aria-hidden>{String(id).padStart(2, "0")}</sup>
                  </button>
                  <span id={`note-${id}`} hidden>
                    {piece.note.text}
                  </span>
                </Fragment>
              );
            })}
          </p>
        ))}
      </div>

      <motion.div
        className="note-card"
        aria-hidden
        style={{ x: sx, y: sy, width: CARD_W }}
        initial={false}
        animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.96 }}
        transition={{ duration: active ? 0.16 : 0.12, ease: [0.23, 1, 0.32, 1] }}
      >
        {active && (
          <>
            <p className="note-head">
              <span>Note {String(active.id).padStart(2, "0")}</span>
              <span className="serif-i">{active.word}</span>
            </p>
            {active.note.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={active.note.image.src}
                width={active.note.image.width}
                height={active.note.image.height}
                alt={active.note.text}
              />
            ) : (
              <p className="note-text">{active.note.text}</p>
            )}
          </>
        )}
      </motion.div>
    </>
  );
}
