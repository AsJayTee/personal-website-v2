"use client";

import { useCallback, useEffect, useRef, type KeyboardEvent } from "react";
import { TransitionLink } from "@/components/PageTransition";
import { ArrowRight } from "@/components/icons";
import { categoryTone, type ProjectCard } from "@/lib/projects";

// Desktop card size; on small screens the card width is read from the DOM.
const CARD_W = 380;
const GAP = 28;
const BEND = 7; // arc radius as a multiple of one card step: smaller = more curved
const COPIES = 2; // the list is repeated so the loop never shows a gap, even on wide screens
const POSITION_KEY = "gallery-position"; // which card was in front, so coming back finds it there

type Motion = {
  current: number;
  target: number;
  step: number;
  dragging: boolean;
  startX: number;
  startTarget: number;
  moved: number;
  raf: number;
  snapTimer: number;
};

/** Where card i sits on the arc for a given scroll offset. */
function placement(i: number, scroll: number, step: number, count: number) {
  const total = step * count;
  let x = i * step - scroll;
  x = ((((x + total / 2) % total) + total) % total) - total / 2; // wrap for an endless loop
  const r = step * BEND;
  const cx = Math.max(-r * 0.98, Math.min(r * 0.98, x));
  const y = r - Math.sqrt(r * r - cx * cx);
  const angle = (Math.asin(cx / r) * 180) / Math.PI;
  return { x, y, angle };
}

function transformFor(i: number, scroll: number, step: number, count: number, cardW: number) {
  const { x, y, angle } = placement(i, scroll, step, count);
  return `translate3d(${x - cardW / 2}px, ${y}px, 0) rotate(${angle}deg)`;
}

/**
 * Project cards laid along a gentle arc, like the top of a large wheel. Drag, swipe, use the arrows
 * or tab through the cards; it loops endlessly and settles on the nearest card. Vertical scrolling
 * always passes through to the page, so it's quick to scroll past.
 */
export default function CircularGallery({ projects }: { projects: ProjectCard[] }) {
  const items = Array.from({ length: COPIES }, () => projects).flat();
  const count = items.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const m = useRef<Motion>({
    current: 0,
    target: 0,
    step: CARD_W + GAP,
    dragging: false,
    startX: 0,
    startTarget: 0,
    moved: 0,
    raf: 0,
    snapTimer: 0,
  });

  const render = useCallback(() => {
    const s = m.current;
    const cardW = s.step - GAP;
    cardRefs.current.forEach((el, i) => {
      if (el) el.style.transform = transformFor(i, s.current, s.step, count, cardW);
    });
  }, [count]);

  const run = useCallback(() => {
    const s = m.current;
    if (s.raf) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = () => {
      const diff = s.target - s.current;
      s.current = reduce || Math.abs(diff) < 0.1 ? s.target : s.current + diff * 0.1;
      render();
      s.raf = s.current === s.target && !s.dragging ? 0 : requestAnimationFrame(frame);
    };
    s.raf = requestAnimationFrame(frame);
  }, [render]);

  const snap = useCallback(() => {
    const s = m.current;
    s.target = Math.round(s.target / s.step) * s.step;
    run();
  }, [run]);

  const move = useCallback(
    (cards: number) => {
      const s = m.current;
      s.target = Math.round(s.target / s.step) * s.step + cards * s.step;
      run();
    },
    [run],
  );

  /** Bring card i to the centre, taking the shortest way round the loop. */
  const centre = useCallback(
    (i: number) => {
      const s = m.current;
      const total = s.step * count;
      const base = i * s.step;
      s.target = base + Math.round((s.current - base) / total) * total;
      run();
    },
    [count, run],
  );

  useEffect(() => {
    const s = m.current;
    const stage = stageRef.current;
    if (!stage) return;

    try {
      const saved = Number(sessionStorage.getItem(POSITION_KEY));
      if (Number.isFinite(saved)) s.current = s.target = saved * s.step;
    } catch {}

    const measure = () => {
      const w = cardRefs.current[0]?.offsetWidth ?? CARD_W;
      const index = s.target / s.step;
      s.step = w + GAP;
      s.current = s.target = index * s.step;
      render();
    };
    measure();
    window.addEventListener("resize", measure);

    // Trackpad sideways swipes move the gallery; vertical scrolling is left to the page.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.target += e.deltaX;
      run();
      clearTimeout(s.snapTimer);
      s.snapTimer = window.setTimeout(snap, 140);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });

    const onMove = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dx = e.clientX - s.startX;
      s.moved = Math.max(s.moved, Math.abs(dx));
      s.target = s.startTarget - dx * 1.1;
      run();
    };
    const onUp = () => {
      if (!s.dragging) return;
      s.dragging = false;
      stage.removeAttribute("data-dragging");
      snap();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      window.removeEventListener("resize", measure);
      stage.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      cancelAnimationFrame(s.raf);
      clearTimeout(s.snapTimer);
      try {
        sessionStorage.setItem(POSITION_KEY, String(Math.round(s.target / s.step)));
      } catch {}
    };
  }, [render, run, snap]);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      move(-1);
    }
  }

  return (
    <div>
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects. Drag sideways, or use the arrow keys, to browse."
        onKeyDown={onKeyDown}
        // Focusing a card would otherwise make the browser scroll this box; the arc does the moving.
        onScroll={(e) => {
          e.currentTarget.scrollLeft = 0;
          e.currentTarget.scrollTop = 0;
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const s = m.current;
          s.dragging = true;
          s.startX = e.clientX;
          s.startTarget = s.target;
          s.moved = 0;
          stageRef.current?.setAttribute("data-dragging", "");
        }}
        onClickCapture={(e) => {
          // A drag that ends on a card shouldn't open it.
          if (m.current.moved > 6) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        className="gallery-mask relative h-[470px] cursor-grab touch-pan-y select-none overflow-hidden data-[dragging]:cursor-grabbing sm:h-[580px]"
      >
        <ul className="absolute inset-x-0 top-6">
          {items.map((p, i) => {
            const tone = categoryTone[p.category];
            const copy = i >= projects.length;
            return (
              <li
                key={`${p.slug}-${i}`}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="absolute left-1/2 top-0 w-[300px] origin-[50%_100%] will-change-transform sm:w-[380px]"
                style={{ transform: transformFor(i, 0, CARD_W + GAP, count, CARD_W) }}
                aria-hidden={copy || undefined}
              >
                <TransitionLink
                  href={`/work/${p.slug}`}
                  tabIndex={copy ? -1 : undefined}
                  draggable={false}
                  onFocus={() => centre(i)}
                  className="group flex h-[380px] flex-col rounded-[20px] border border-line-strong bg-white p-7 transition-[border-color] duration-150 hover:border-fg/40 sm:h-[440px] sm:p-8 dark:bg-black"
                >
                  <span className="inline-flex h-7 w-fit items-center gap-2 rounded-full border border-line-strong px-3 text-xs font-medium">
                    <span className="size-2 rounded-full" style={{ background: tone }} />
                    {p.category}
                  </span>
                  <div className="mt-auto">
                    <h3 className="text-[28px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[32px]">{p.title}</h3>
                    <p className="mt-3 line-clamp-3 text-base leading-relaxed text-muted">{p.tagline}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium">
                      View project
                      <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </TransitionLink>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
