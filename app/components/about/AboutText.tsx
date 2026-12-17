"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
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
/** A tall photo is cropped to this share of the screen (as in the CSS). */
const PHOTO_MAX = 0.6;
/** The size a previewed site is laid out at before it is scaled down. */
const SITE_W = 1280;
const SITE_H = 800;
/** The card's padding and the frame's border, so the site fills it exactly. */
const FRAME_INSET = 34;
/** A card never comes closer than this to the sides of the screen. */
const EDGE = 12;
/** The least a photo, or a site preview, is shrunk to, to keep a tapped word in sight. */
const MIN_PHOTO_H = 160;
const MIN_VIEW_H = 80;
/** Nor is a drawing's card narrowed past this. */
const MIN_SCENE_W = 220;
/** The note text: its line height, and about how wide a character is. */
const LINE_H = 21;
const CHAR_W = 7.8;
/** What the height estimates below leave out (line heights, the head's rule), measured. */
const SNUG = 16;

function subscribeResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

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
  /** A cap on the photo's (or the preview's) height, when a tapped card has to fit beside its word. */
  const [fitMax, setFitMax] = useState<number | null>(null);
  /** And a narrower card for a drawing, which can't be cropped. */
  const [fitW, setFitW] = useState<number | null>(null);
  /** Where a tapped card has to fit: the room below its word, or above it. */
  const slot = useRef<{ top: number; bottom: number; below: boolean } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const lastPointer = useRef("");
  const reduced = useReducedMotion();
  // Cards are sized for a desktop and narrowed to fit a phone. Only read once
  // a note opens, which never happens on the server.
  const screenW = useSyncExternalStore(subscribeResize, () => window.innerWidth, () => SITE_W);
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
    Math.min(
      note.preview ? PREVIEW_W : note.image ? photoW(note, note.image) : note.scene ? SCENE_W : NOTE_W,
      screenW - EDGE * 2,
    );
  /** How far a previewed site is scaled down to fill its (maybe narrowed) card. */
  const previewScale = (Math.min(PREVIEW_W, screenW - EDGE * 2) - FRAME_INSET) / SITE_W;

  /** Roughly how tall the card will be at `width`, to keep it on screen. */
  function heightOf(note: AboutNote, width = widthOf(note)) {
    const text = LINE_H * Math.ceil(note.text.length / Math.floor((width - 32) / CHAR_W));
    if (note.image) {
      const h = ((width - 32) * note.image.height) / note.image.width;
      return HEAD_H + Math.min(h, window.innerHeight * PHOTO_MAX);
    }
    if (note.preview) return HEAD_H + 22 + Math.round(SITE_H * previewScale) + 12 + text;
    if (note.scene) return HEAD_H + width - 32 + 10 + text;
    return HEAD_H + text;
  }

  /**
   * Below and right of (px, py); above `flipY` when there is no room below.
   * With `fit` (opened by a tap or the keyboard, so it stays put) a photo or a
   * site preview that fits neither below nor above its word is shrunk to fit
   * the bigger side, so the card doesn't sit on the word and whatever it is
   * doing.
   */
  function place(px: number, py: number, jump: boolean, note: AboutNote, flipY = py, fit = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    let width = widthOf(note);
    let height = heightOf(note);
    let cap: number | null = null;
    let narrow: number | null = null;
    // Tapped: below the word if it fits there, else above, else the bigger side.
    const under = { top: py + 22, bottom: h - EDGE, below: true };
    const over = { top: EDGE, bottom: flipY - 14, below: false };
    const fits = (r: typeof under) => height + SNUG <= r.bottom - r.top;
    const side = fits(under) ? under : fits(over) ? over : under.bottom - under.top >= over.bottom - over.top ? under : over;
    slot.current = fit ? side : null;
    const room = side.bottom - side.top;
    if (fit && (note.image || note.preview) && height + SNUG > room) {
      // Everything on the card but the photo or the site.
      const rest = height + SNUG - (note.image ? height - HEAD_H : Math.round(SITE_H * previewScale));
      cap = Math.max(note.image ? MIN_PHOTO_H : MIN_VIEW_H, room - rest);
      height = rest + cap - SNUG;
    } else if (fit && note.scene && height + SNUG > room) {
      // The drawing is as tall as the card is wide.
      while (width > MIN_SCENE_W && heightOf(note, width) + SNUG > room) width -= 8;
      narrow = width;
      height = heightOf(note, width);
    }
    setFitMax(cap);
    setFitW(narrow);
    // When the coffee cup sits just right of its word, that card opens on the left.
    const toLeft = note.act === "cup" && cupAfter.current ? px - width - 18 >= 12 : px + 18 + width > w - 12;
    const left = toLeft ? px - width - 18 : px + 18;
    const nx = Math.max(EDGE, Math.min(left, w - width - EDGE));
    const below = py + 22;
    const top = fit ? (side.below ? side.top : side.bottom - height) : below + height > h - 12 ? flipY - height - 14 : below;
    const ny = Math.max(12, Math.min(top, h - height - 12));
    x.set(nx);
    y.set(ny);
    if (jump || reduced) {
      sx.jump(nx);
      sy.jump(ny);
    }
  }

  // A tapped card, measured once it's drawn: the estimates above are close,
  // but wrapping can add a line. Whatever doesn't fit its slot comes off the
  // photo, the site preview or the drawing's width, and then the card is set
  // exactly against its word.
  useLayoutEffect(() => {
    const el = card.current;
    const at = slot.current;
    if (!active || !at || !el) return;
    const spill = el.offsetHeight - (at.bottom - at.top);
    if (spill > 0) {
      const note = active.note;
      const media = el.querySelector<HTMLElement>(note.image ? ".note-media img" : ".note-browser:not([hidden]) .nb-view");
      if (media && (note.image || note.preview)) {
        const next = Math.max(note.image ? MIN_PHOTO_H : MIN_VIEW_H, media.offsetHeight - spill);
        if (next < media.offsetHeight) return setFitMax(next);
      }
      if (note.scene) {
        const next = Math.max(MIN_SCENE_W, el.offsetWidth - spill);
        if (next < el.offsetWidth) return setFitW(next);
      }
    }
    const h = el.offsetHeight;
    const ny = Math.max(EDGE, Math.min(at.below ? at.top : at.bottom - h, window.innerHeight - EDGE - h));
    y.set(ny);
    sy.jump(ny);
  }, [active, shown, fitMax, fitW, y, sy]);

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
    place(r.left, r.bottom - 12, true, note, r.top + 8, true);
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
        ref={card}
        className="note-card"
        aria-hidden
        style={{ x: sx, y: sy, rotate: reduced ? 0 : lean, width: shown ? (fitW ?? widthOf(shown.note)) : NOTE_W }}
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
                height: Math.min(Math.round(SITE_H * previewScale), fitMax ?? Infinity),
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
                style={{ width: SITE_W, height: SITE_H, transform: `scale(${previewScale})` }}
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
                style={fitMax ? { maxHeight: fitMax } : undefined}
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
