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
 * Anyone arriving lower down (a #link, a restored scroll) or scrolling during the intro skips straight
 * to the finished page. The full text is in the server HTML for search engines and screen readers.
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
    const release = () => {
      html.classList.remove("intro-pending");
      try {
        sessionStorage.setItem("intro-seen", "1");
      } catch {}
    };
    const skip = () => {
      timers.forEach(clearTimeout);
      show(text.length);
      heading.removeAttribute("data-typing");
      release();
      removeSkipListeners();
    };
    const onScroll = () => {
      if (window.scrollY > 24) skip();
    };
    const removeSkipListeners = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };

    // Arrived part-way down the page (e.g. a reload that restored the scroll): no intro.
    if (window.scrollY > 24) {
      skip();
      return;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });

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
            release();
            removeSkipListeners();
          }, END_DELAY),
        );
      }
    };
    timers.push(window.setTimeout(tick, START_DELAY));

    return () => {
      timers.forEach(clearTimeout);
      removeSkipListeners();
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
