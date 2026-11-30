"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import GradientASCII from "@/components/GradientASCII";
import { HORIZON, HORIZON_LIGHT_COLORS } from "@/content/horizon";

const html = () => document.documentElement;

/** Re-render when the site theme (html[data-theme]) changes. */
function subscribeTheme(onChange: () => void) {
  const watch = new MutationObserver(onChange);
  watch.observe(html(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => watch.disconnect();
}

/** True while the headline is still typing (html.intro-pending). */
function subscribeIntro(onChange: () => void) {
  const watch = new MutationObserver(onChange);
  watch.observe(html(), { attributes: true, attributeFilter: ["class"] });
  return () => watch.disconnect();
}

/**
 * The hero background: a glowing horizon drawn in ASCII characters (React Bits' Gradient ASCII).
 * Its look is tuned in src/content/horizon.ts.
 * It's created as soon as the page loads, so its graphics and font are ready while the headline
 * types, but it holds its first frame until typing ends. Then the horizon rises in the same moment
 * the rest of the page fades in. It also sits behind the navbar, so the navbar's glass has something
 * to blur.
 */
export default function HeroBackdrop() {
  // The glyph atlas is drawn on a canvas, which needs a real family name rather than a CSS variable.
  const [font, setFont] = useState<string | null>(null);
  const light = useSyncExternalStore(subscribeTheme, () => html().dataset.theme === "light", () => false);
  const typing = useSyncExternalStore(subscribeIntro, () => html().classList.contains("intro-pending"), () => true);

  useEffect(() => {
    const family = getComputedStyle(document.body).getPropertyValue("--font-geist-mono").trim();
    // Deferred one frame so the first paint stays light.
    const raf = requestAnimationFrame(() => setFont(`${family || "ui-monospace"}, monospace`));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      aria-hidden="true"
      // Raised by the header height so the top edge of the glow sits behind the navbar.
      className="hero-backdrop pointer-events-none absolute inset-x-0 -top-16 bottom-0"
    >
      {font && (
        <GradientASCII
          {...HORIZON}
          colors={light ? HORIZON_LIGHT_COLORS : HORIZON.colors}
          fontFamily={font}
          lightMode={light}
          intro
          play={!typing}
        />
      )}
    </div>
  );
}
