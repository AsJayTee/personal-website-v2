"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Typing rhythm, by line. People type in bursts: the first line is deliberate, the second
 * comes out in one quick run. Each word starts a little slower than the letters after it.
 */
const PACE = [
  { key: [80, 125], wordGap: [150, 210] }, // "Full Stack": careful
  { key: [24, 44], wordGap: [70, 100] }, // "AI Engineer": a fast burst
];
const LINE_BREAK = [280, 360];
const START_DELAY = 350; // the cursor blinks on an empty line first
const END_DELAY = 350; // a beat on the finished headline before the page arrives
// Scrolling stays locked until the rest of the page has started fading in: --intro-start (1000ms,
// globals.css) plus the largest --intro-delay on the home page (200ms), plus a little of the fade.
// Unlocking any earlier would let people scroll down to sections that are still invisible.
const UNLOCK_AFTER_RELEASE = 1400;

function delayBefore(text: string, i: number) {
  const line = Math.min(text.slice(0, i).split("\n").length - 1, PACE.length - 1);
  const pace = PACE[line];
  const prev = text[i - 1];
  if (prev === "\n") return rand(LINE_BREAK[0], LINE_BREAK[1]);
  if (prev === " ") return rand(pace.wordGap[0], pace.wordGap[1]);
  const wordStart = i > 0 && /\s/.test(text[i - 2] ?? " ");
  return rand(pace.key[0], pace.key[1]) + (wordStart ? 25 : 0);
}

/**
 * Types the headline in when someone lands at the top of the home page, then reveals the rest of it.
 * Scrolling is locked (html.intro-lock) while the headline types and until the rest of the page has
 * started fading in, so nobody scrolls down to sections that aren't visible yet. Anyone arriving lower
 * down (a restored scroll) skips straight to the finished page. The full text is in the server HTML
 * for search engines and screen readers.
 */
export default function HeroHeadline({
  text,
  caret,
  caretLight,
  className = "",
}: {
  text: string;
  /** CSS background for the typing cursor (defaults to the accent green). */
  caret?: string;
  /** The same in light mode (defaults to `caret`). */
  caretLight?: string;
  className?: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const typedRef = useRef<HTMLSpanElement>(null);
  const restRef = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const html = document.documentElement;
    const heading = headingRef.current;
    const typed = typedRef.current;
    const rest = restRef.current;
    const caret = caretRef.current;
    if (!heading || !typed || !rest || !caret || !html.classList.contains("intro-pending")) return;
    (window as Window & { __introStarted?: boolean }).__introStarted = true;

    const timers: number[] = [];
    const show = (n: number) => {
      typed.textContent = text.slice(0, n);
      rest.textContent = text.slice(n); // the untyped rest holds its space, so nothing reflows
    };
    // overflow: hidden (globals.css) stops wheel, keyboard and most touch scrolling; this also stops
    // touch scrolling on older iOS Safari, which ignores overflow on the page itself.
    const blockTouch = (e: TouchEvent) => e.preventDefault();
    const unlock = () => {
      html.classList.remove("intro-lock");
      window.removeEventListener("touchmove", blockTouch);
    };
    const release = (unlockAfter: number) => {
      html.classList.remove("intro-pending");
      try {
        sessionStorage.setItem("intro-seen", "1");
      } catch {}
      timers.push(window.setTimeout(unlock, unlockAfter));
    };

    // Arrived part-way down the page (e.g. a reload that restored the scroll): no intro.
    if (window.scrollY > 24) {
      show(text.length);
      release(0);
      return () => {
        timers.forEach(clearTimeout);
        unlock();
      };
    }
    html.classList.add("intro-lock"); // already set before paint; re-added if the effect re-runs
    window.addEventListener("touchmove", blockTouch, { passive: false });

    show(0);
    heading.setAttribute("data-typing", "");

    let i = 0;
    const tick = () => {
      i += 1;
      show(i);
      caret.dataset.state = "keystroke"; // solid while a key is down, blinking between keys
      timers.push(window.setTimeout(() => (caret.dataset.state = "idle"), 80));
      if (i < text.length) {
        timers.push(window.setTimeout(tick, delayBefore(text, i)));
      } else {
        timers.push(
          window.setTimeout(() => {
            heading.removeAttribute("data-typing"); // the cursor fades away
            release(UNLOCK_AFTER_RELEASE);
          }, END_DELAY),
        );
      }
    };
    timers.push(window.setTimeout(tick, START_DELAY));

    return () => {
      timers.forEach(clearTimeout);
      unlock();
      show(text.length);
    };
  }, [text]);

  return (
    <h1
      ref={headingRef}
      data-hero-headline=""
      aria-label={text.replace(/\n/g, " ")}
      className={className}
      style={
        caret ? ({ "--caret": caret, "--caret-light": caretLight ?? caret } as CSSProperties) : undefined
      }
    >
      <span aria-hidden="true" className="whitespace-pre-line">
        <span ref={typedRef} className="typed">
          {text}
        </span>
        <span ref={caretRef} className="caret" data-state="idle" />
        <span ref={restRef} className="invisible" />
      </span>
    </h1>
  );
}
