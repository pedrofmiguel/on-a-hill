"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import type { AboutNote, AboutPiece } from "../../data/about";
import AstronautWord from "./AstronautWord";
import Climber from "./Climber";
import CoffeeCup, { cupSpot } from "./CoffeeCup";
import D20 from "./D20";
import FlyLink from "./FlyLink";
import GraduationScene from "./GraduationScene";
import HelloWord from "./HelloWord";
import PanFire from "./PanFire";
import { AppWord, SourceWord } from "./Toys";
import Wallet from "./Wallet";

type Active = { id: number; word: string; note: AboutNote } | null;
/** A word's box when it was hovered, and whether its line is clear after it. */
type Spot = { word: DOMRect; free: boolean };
type Preview = NonNullable<AboutNote["preview"]>;

const NOTE_W = 300;
const PHOTO_W = 260;
/** A portrait photo that asks to be big. */
const BIG_PHOTO_W = 340;
/** A landscape photo gets a wider card, so it weighs about the same. */
const WIDE_PHOTO_W = 360;
/** How long the photo and its clip each stay up. */
const CLIP_TURN_MS = 2600;
const PREVIEW_W = 440;
/** The card's padding and its "Note 01 / word" line. */
const HEAD_H = 64;
/** The graduation drawing gets a wider card, with the drawing square across it. */
const SCENE_W = 340;
const SCENE_H = SCENE_W - 32;
/** A tall photo is cropped to this share of the screen (as in the CSS). */
const PHOTO_MAX = 0.6;
/** The size a previewed site is laid out at before it is scaled down. */
const SITE_W = 1280;
const SITE_H = 800;
/** The card's padding and the frame's border, so the site fills it exactly. */
const FRAME_W = PREVIEW_W - 34;
const SCALE = FRAME_W / SITE_W;

/**
 * Whether more words follow `el` on its line (a full stop does not count), so
 * nothing can stand just after it there.
 */
function wordsFollow(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  for (let n = el.nextSibling; n; n = n.nextSibling) {
    if (n instanceof HTMLElement && n.hidden) continue;
    const text = n.textContent ?? "";
    const i = text.search(/[\p{L}\p{N}]/u);
    if (i < 0) continue;
    let first: DOMRect | undefined;
    if (n.nodeType === Node.TEXT_NODE) {
      const range = document.createRange();
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      first = range.getClientRects()[0];
    } else if (n instanceof Element) first = n.getClientRects()[0];
    return !!first && Math.abs(first.top - r.top) < r.height / 2;
  }
  return false;
}

/**
 * Big text with notes behind some words. With a mouse the note follows the
 * pointer on a spring; with a tap or the keyboard it opens under the word.
 * The card is decoration for sighted readers: every word also carries its
 * note through aria-describedby.
 *
 * A note with a `preview` shows a live, scaled-down copy of a website in a
 * small browser window. Each site's frame is created the first time its note
 * opens and then kept, hidden, so later hovers don't load it again.
 *
 * The card leans a little the way it is being dragged, on a spring, like a
 * photo held by one corner.
 */
export default function AboutText({ paragraphs }: { paragraphs: AboutPiece[][] }) {
  const [active, setActive] = useState<Active>(null);
  /** The last note opened: still drawn while the card fades out. */
  const [shown, setShown] = useState<Active>(null);
  /** Where the climber starts, while he is climbing. */
  const [climbFrom, setClimbFrom] = useState<DOMRect | null>(null);
  /** Where the wallet empties, while it does; and where the coffee cup sits. */
  const [walletAt, setWalletAt] = useState<DOMRect | null>(null);
  const [cupAt, setCupAt] = useState<Spot | null>(null);
  /** Whether the cup stands just right of its word, so its card opens left. */
  const cupAfter = useRef(false);
  /** Where the d20 lands, while it rolls and is blasted away. */
  const [diceAt, setDiceAt] = useState<Spot | null>(null);
  /** Where the pan catches fire, while it does. */
  const [panAt, setPanAt] = useState<DOMRect | null>(null);
  /** Every site previewed so far, each kept loaded; and those that finished. */
  const [frames, setFrames] = useState<Preview[]>([]);
  const [loaded, setLoaded] = useState<string[]>([]);
  /** A note's clip, once it has loaded; and whether it is the one showing. */
  const [clipReady, setClipReady] = useState<string | null>(null);
  const [turn, setTurn] = useState(false);
  const lastPointer = useRef("");
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 520, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 520, damping: 40, mass: 0.5 });
  const lean = useSpring(useTransform(useVelocity(sx), [-2400, 2400], [-5, 5], { clamp: true }), {
    stiffness: 260,
    damping: 24,
  });

  // Fetch the photos once the page is idle, so the first hover isn't empty.
  useEffect(() => {
    const srcs = paragraphs.flat().flatMap((p) => (typeof p === "object" && "note" in p && p.note.image ? [p.note.image.src] : []));
    const load = () =>
      srcs.forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(load, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(load, 800);
    return () => clearTimeout(id);
  }, [paragraphs]);

  // A photo with a clip: the two take turns while the card is open.
  const clip = active?.note.clip;
  useEffect(() => {
    if (!clip || clip !== clipReady || reduced) return;
    const id = setInterval(() => setTurn((t) => !t), CLIP_TURN_MS);
    return () => clearInterval(id);
  }, [clip, clipReady, reduced]);

  // A tap anywhere else closes a note opened by a tap.
  useEffect(() => {
    if (!active) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.("[data-note]")) setActive(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [active]);

  const photoW = (note: AboutNote, img: NonNullable<AboutNote["image"]>) =>
    img.width > img.height ? WIDE_PHOTO_W : note.big ? BIG_PHOTO_W : PHOTO_W;
  const widthOf = (note: AboutNote) =>
    note.preview ? PREVIEW_W : note.image ? photoW(note, note.image) : note.scene ? SCENE_W : NOTE_W;

  /** Roughly how tall the card will be, to keep it on screen. */
  function heightOf(note: AboutNote) {
    if (note.image) {
      const h = (photoW(note, note.image) * note.image.height) / note.image.width;
      return HEAD_H + Math.min(h, window.innerHeight * PHOTO_MAX);
    }
    if (note.preview) return HEAD_H + 22 + Math.round(SITE_H * SCALE) + 14 + 64;
    if (note.scene) return HEAD_H + SCENE_H + 10 + 21 * Math.ceil(note.text.length / 40);
    return HEAD_H + 21 * Math.ceil(note.text.length / 40);
  }

  /** Below and right of (px, py); above `flipY` when there is no room below. */
  function place(px: number, py: number, jump: boolean, note: AboutNote, flipY = py) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const width = widthOf(note);
    const height = heightOf(note);
    // When the coffee cup sits just right of its word, that card opens on the left.
    const toLeft = note.act === "cup" && cupAfter.current ? px - width - 18 >= 12 : px + 18 + width > w - 12;
    const left = toLeft ? px - width - 18 : px + 18;
    const nx = Math.max(12, Math.min(left, w - width - 12));
    const below = py + 22;
    const top = below + height > h - 12 ? flipY - height - 14 : below;
    const ny = Math.max(12, Math.min(top, h - height - 12));
    x.set(nx);
    y.set(ny);
    if (jump || reduced) {
      sx.jump(nx);
      sy.jump(ny);
    }
  }

  function show(id: number, word: string, note: AboutNote, el?: HTMLElement) {
    if (el && !reduced && note.act === "climber") setClimbFrom((c) => c ?? el.getBoundingClientRect());
    if (el && !reduced && note.act === "wallet") setWalletAt((c) => c ?? el.getBoundingClientRect());
    if (el && !reduced && note.act === "pan") setPanAt((c) => c ?? el.getBoundingClientRect());
    if (el && !reduced && note.act === "dice")
      setDiceAt((c) => c ?? { word: el.getBoundingClientRect(), free: !wordsFollow(el) });
    if (el && note.act === "cup") {
      const spot = { word: el.getBoundingClientRect(), free: !wordsFollow(el) };
      cupAfter.current = cupSpot(spot.word, spot.free).after;
      setCupAt(spot);
    }
    if (active?.id !== id) setTurn(false);
    setActive({ id, word, note });
    setShown({ id, word, note });
    const preview = note.preview;
    if (preview) setFrames((fs) => (fs.some((f) => f.url === preview.url) ? fs : [...fs, preview]));
  }

  function atWord(el: HTMLElement, note: AboutNote) {
    const r = el.getBoundingClientRect();
    place(r.left, r.bottom - 12, true, note, r.top + 8);
  }

  let n = 0;
  return (
    <>
      <div className="about-text">
        {paragraphs.map((para, pi) => (
          // The wrapper reveals on scroll; the paragraph keeps its entrance
          // and takes the trail while scrolling (two animations on one
          // element's opacity would fight).
          <div key={pi} className="reveal">
            <p className="rise" data-give style={{ ["--d" as string]: pi + 1 }}>
              {para.map((piece, k) => {
                if (typeof piece === "string") return <Fragment key={k}>{piece}</Fragment>;
                if ("toy" in piece) {
                  if (piece.toy === "astronaut") return <AstronautWord key={k} word={piece.word} />;
                  if (piece.toy === "hello") return <HelloWord key={k} word={piece.word} />;
                  if (piece.toy === "app") return <AppWord key={k} word={piece.word} />;
                  return <SourceWord key={k} word={piece.word} />;
                }
                if ("href" in piece) {
                  if (piece.fly) return <FlyLink key={k} word={piece.word} href={piece.href} flight={piece.fly} />;
                  const external = /^https?:/.test(piece.href);
                  return (
                    <a
                      key={k}
                      href={piece.href}
                      className="about-link"
                      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                    >
                      {piece.word}
                    </a>
                  );
                }
                const id = ++n;
                const on = active?.id === id;
                return (
                  <Fragment key={k}>
                    <button
                      type="button"
                      className="hw"
                      data-note
                      data-on={on ? "" : undefined}
                      aria-describedby={`note-${id}`}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "mouse") return;
                        show(id, piece.word, piece.note, e.currentTarget);
                        place(e.clientX, e.clientY, !active, piece.note);
                      }}
                      onPointerDown={(e) => (lastPointer.current = e.pointerType)}
                      onPointerMove={(e) => e.pointerType === "mouse" && place(e.clientX, e.clientY, false, piece.note)}
                      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                      onClick={(e) => {
                        // Mouse users already see it; a tap or Enter toggles it.
                        if (e.detail > 0 && lastPointer.current === "mouse") return;
                        if (on) return setActive(null);
                        atWord(e.currentTarget, piece.note);
                        show(id, piece.word, piece.note, e.currentTarget);
                      }}
                      onFocus={(e) => {
                        if (!e.currentTarget.matches(":focus-visible")) return;
                        atWord(e.currentTarget, piece.note);
                        show(id, piece.word, piece.note);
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
          </div>
        ))}
      </div>

      <motion.div
        className="note-card"
        aria-hidden
        style={{ x: sx, y: sy, rotate: reduced ? 0 : lean, width: shown ? widthOf(shown.note) : NOTE_W }}
        initial={false}
        animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.96 }}
        transition={{ duration: active ? 0.16 : 0.12, ease: [0.23, 1, 0.32, 1] }}
      >
        {shown && (
          <p className="note-head">
            <span>Note {String(shown.id).padStart(2, "0")}</span>
            <span className="serif-i">{shown.word}</span>
          </p>
        )}

        {/* Kept mounted once created, so each site loads once per visit. */}
        {frames.map((frame) => (
          <div
            key={frame.url}
            className="note-browser"
            hidden={shown?.note.preview?.url !== frame.url}
            data-loaded={loaded.includes(frame.url) ? "" : undefined}
          >
            <div className="nb-bar">
              <span className="nb-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="nb-url">{frame.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>
            </div>
            <div
              className="nb-view"
              style={{
                height: Math.round(SITE_H * SCALE),
                backgroundImage: frame.poster ? `url(${frame.poster})` : undefined,
              }}
            >
              <iframe
                src={frame.url}
                title={`A live preview of ${frame.url}`}
                tabIndex={-1}
                referrerPolicy="no-referrer"
                sandbox="allow-scripts allow-same-origin"
                onLoad={() => setLoaded((l) => (l.includes(frame.url) ? l : [...l, frame.url]))}
                style={{ width: SITE_W, height: SITE_H, transform: `scale(${SCALE})` }}
              />
            </div>
          </div>
        ))}

        {shown?.note.scene === "graduation" && <GraduationScene />}

        {shown &&
          (shown.note.image ? (
            <div className="note-media" data-turn={turn && shown.note.clip ? "" : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shown.note.image.src}
                width={shown.note.image.width}
                height={shown.note.image.height}
                alt={shown.note.text}
                decoding="async"
              />
              {shown.note.clip && !reduced && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="note-clip"
                  src={shown.note.clip}
                  alt=""
                  decoding="async"
                  onLoad={() => setClipReady(shown.note.clip ?? null)}
                />
              )}
            </div>
          ) : (
            <p className="note-text">{shown.note.text}</p>
          ))}
      </motion.div>

      {climbFrom && <Climber word={climbFrom} onDone={() => setClimbFrom(null)} />}
      {walletAt && <Wallet word={walletAt} onDone={() => setWalletAt(null)} />}
      {panAt && <PanFire word={panAt} onDone={() => setPanAt(null)} />}
      {diceAt && <D20 word={diceAt.word} free={diceAt.free} onDone={() => setDiceAt(null)} />}
      {cupAt && (
        <CoffeeCup
          word={cupAt.word}
          free={cupAt.free}
          on={active?.note.act === "cup"}
          onGone={() => setCupAt(null)}
        />
      )}
    </>
  );
}
