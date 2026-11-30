"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";

// Keep in sync with the .bar rules in globals.css.
const BARS = 8;
const STAGGER = 45;
const IN_MS = 420 + (BARS - 1) * STAGGER;
const OUT_MS = 460 + (BARS - 1) * STAGGER;

type Phase = "idle" | "in" | "hold" | "out";
type Navigate = (href: string, options?: { restoreHome?: boolean }) => void;

type Flight = {
  /** "push": a link was clicked. "traverse": the browser's back or forward button. */
  kind: "push" | "traverse";
  from: string;
  animate: boolean;
  covered: boolean;
  arrived: boolean;
  /** Changes the route; called once the bars cover the screen. */
  go: () => void;
  /** Where to scroll the new page while it's still covered (null = leave it to the router). */
  scrollTo: () => number | null;
};

// How far down each page they were when they left it, so going back finds the same spot.
const SCROLL_KEY = "scroll-positions";

function loadScrolls(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY) ?? "{}");
  } catch {
    return {};
  }
}

const TransitionContext = createContext<Navigate | null>(null);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Page transition used in every direction (home → project, project → home, project → project), and for
 * the browser's back and forward buttons too. Bars sweep in from the left one after another until they
 * cover the screen, the next page renders underneath, and the bars sweep off to the right in the same order.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const flight = useRef<Flight | null>(null);
  const timers = useRef<number[]>([]);
  const path = useRef(pathname);
  const scrolls = useRef<Record<string, number>>({});

  const after = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  /** Note how far down the current page they are, before leaving it. */
  const remember = useCallback(() => {
    scrolls.current[path.current] = window.scrollY;
    try {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scrolls.current));
    } catch {}
  }, []);

  // Leave once the screen is fully covered AND the new page has rendered.
  const maybeLeave = useCallback(() => {
    const f = flight.current;
    if (!f || !f.covered || !f.arrived) return;
    flight.current = null;
    // Two frames so the new page has painted before the bars uncover it.
    requestAnimationFrame(() => {
      const top = f.scrollTo();
      if (top !== null) window.scrollTo({ top, behavior: "instant" });
      if (!f.animate) return;
      requestAnimationFrame(() => {
        setPhase("out");
        after(() => setPhase("idle"), OUT_MS + 50);
      });
    });
  }, []);

  const cover = useCallback(() => {
    const f = flight.current;
    if (!f) return;
    f.covered = true;
    if (f.animate) setPhase("hold");
    f.go();
    // Back or forward to the page we're already on (e.g. back, then forward, mid-sweep): nothing to wait for.
    if (f.kind === "traverse" && window.location.pathname === f.from) f.arrived = true;
    maybeLeave();
    // Safety net: never leave the screen covered if navigation stalls.
    after(() => {
      if (flight.current) {
        flight.current.arrived = true;
        maybeLeave();
      }
    }, 4000);
  }, [maybeLeave]);

  const start = useCallback(
    (f: Pick<Flight, "kind" | "go" | "scrollTo">) => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      const animate = !prefersReducedMotion();
      flight.current = { ...f, from: path.current, animate, covered: false, arrived: false };
      if (!animate) return cover();
      setPhase("in");
      after(cover, IN_MS);
    },
    [cover],
  );

  const navigate = useCallback<Navigate>(
    (href, options) => {
      remember();
      const home = options?.restoreHome ? (scrolls.current["/"] ?? null) : null;
      router.prefetch(href);
      start({
        kind: "push",
        go: () => (home !== null ? router.push("/", { scroll: false }) : router.push(href)),
        scrollTo: () => home,
      });
    },
    [router, remember, start],
  );

  // Back and forward. Next.js swaps the page the moment the browser fires popstate, so this listener
  // (capture phase, ahead of Next's) holds that event back, plays the bars, and replays it once the
  // screen is covered.
  useEffect(() => {
    scrolls.current = loadScrolls();
    // The browser would otherwise jump the scroll position on the old page before the bars cover it;
    // the bars restore it instead. Handed back to the browser for reloads.
    const manual = () => (history.scrollRestoration = "manual");
    const auto = () => (history.scrollRestoration = "auto");
    manual();
    window.addEventListener("pagehide", auto);
    window.addEventListener("pageshow", manual);

    let replaying = false;
    const replay = () => {
      replaying = true;
      window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
      replaying = false;
    };
    const restore = () => scrolls.current[window.location.pathname] ?? 0;

    const onPopState = (e: PopStateEvent) => {
      if (replaying || !e.state?.__NA) return; // our replay, or an entry Next.js didn't make
      const f = flight.current;
      if (f) {
        // Pressed again mid-transition: carry on, and end up wherever the history now points.
        e.stopImmediatePropagation();
        f.kind = "traverse";
        f.go = replay;
        f.scrollTo = restore;
        if (f.covered) replay();
        return;
      }
      if (window.location.pathname === path.current) {
        // Same page, different #section: no transition, just scroll there.
        requestAnimationFrame(() => {
          const id = decodeURIComponent(window.location.hash.slice(1));
          const target = id && document.getElementById(id);
          if (target) target.scrollIntoView();
          else window.scrollTo({ top: 0 });
        });
        return;
      }
      e.stopImmediatePropagation();
      remember();
      start({ kind: "traverse", go: replay, scrollTo: restore });
    };
    window.addEventListener("popstate", onPopState, { capture: true });

    return () => {
      window.removeEventListener("popstate", onPopState, { capture: true });
      window.removeEventListener("pagehide", auto);
      window.removeEventListener("pageshow", manual);
      auto();
    };
  }, [remember, start]);

  // The new route has rendered.
  useEffect(() => {
    path.current = pathname;
    const f = flight.current;
    if (f && pathname !== f.from) {
      f.arrived = true;
      maybeLeave();
    }
  }, [pathname, maybeLeave]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return (
    <TransitionContext.Provider value={navigate}>
      {children}
      <div
        aria-hidden="true"
        data-phase={phase}
        className={`bars fixed inset-0 z-[100] flex flex-col overflow-hidden ${
          phase === "idle" ? "pointer-events-none invisible" : ""
        }`}
      >
        {Array.from({ length: BARS }, (_, i) => (
          <div key={i} className="bar -my-px flex-1" style={{ ["--i" as string]: i }} />
        ))}
      </div>
    </TransitionContext.Provider>
  );
}

type TransitionLinkProps = ComponentProps<typeof Link> & {
  href: string;
  /** Going home: return to where they were on the home page, if we know (else follow href). */
  restoreHome?: boolean;
};

/** A Link that plays the bar transition whenever it goes to a different page. */
export function TransitionLink({ href, restoreHome, onClick, onPointerEnter, ...props }: TransitionLinkProps) {
  const navigate = useContext(TransitionContext);
  const router = useRouter();
  const pathname = usePathname();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || !navigate) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = new URL(href, window.location.href);
    if (target.pathname === pathname) return; // same page: let the anchor scroll normally
    e.preventDefault();
    navigate(href, { restoreHome });
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        router.prefetch(href);
      }}
      {...props}
    />
  );
}
