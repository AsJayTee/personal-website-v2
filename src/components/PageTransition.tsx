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

const HOME_SCROLL_KEY = "home-scroll";

function savedHomeScroll(): number | null {
  try {
    const v = sessionStorage.getItem(HOME_SCROLL_KEY);
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
}

const TransitionContext = createContext<Navigate | null>(null);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Page transition used in both directions (home → project, project → home, project → project).
 * Bars sweep in from the left one after another until they cover the screen, the next page renders
 * underneath, and the bars sweep off to the right in the same order.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const flight = useRef<{ from: string; covered: boolean; arrived: boolean; scrollTo: number | null } | null>(null);
  const timers = useRef<number[]>([]);

  const after = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // Leave once the screen is fully covered AND the new page has rendered.
  const maybeLeave = useCallback(() => {
    const f = flight.current;
    if (!f || !f.covered || !f.arrived) return;
    flight.current = null;
    // Two frames so the new page has painted before the bars uncover it.
    requestAnimationFrame(() => {
      // Back on the home page: put them exactly where they were, while the bars still cover it.
      if (f.scrollTo !== null) window.scrollTo({ top: f.scrollTo, behavior: "instant" });
      requestAnimationFrame(() => {
        setPhase("out");
        after(() => setPhase("idle"), OUT_MS + 50);
      });
    });
  }, []);

  const navigate = useCallback<Navigate>(
    (href, options) => {
      // Leaving the home page: remember how far down it they were.
      if (window.location.pathname === "/") {
        try {
          sessionStorage.setItem(HOME_SCROLL_KEY, String(window.scrollY));
        } catch {}
      }
      const scrollTo = options?.restoreHome ? savedHomeScroll() : null;
      const go = () =>
        scrollTo !== null ? router.push("/", { scroll: false }) : router.push(href);

      if (prefersReducedMotion()) {
        go();
        if (scrollTo !== null) requestAnimationFrame(() => window.scrollTo({ top: scrollTo, behavior: "instant" }));
        return;
      }
      timers.current.forEach(clearTimeout);
      timers.current = [];
      router.prefetch(href);
      flight.current = { from: window.location.pathname, covered: false, arrived: false, scrollTo };
      setPhase("in");
      after(() => {
        const f = flight.current;
        if (!f) return;
        f.covered = true;
        setPhase("hold");
        go();
        maybeLeave();
        // Safety net: never leave the screen covered if navigation stalls.
        after(() => {
          if (flight.current) {
            flight.current.arrived = true;
            maybeLeave();
          }
        }, 4000);
      }, IN_MS);
    },
    [router, maybeLeave],
  );

  // The new route has rendered.
  useEffect(() => {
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
