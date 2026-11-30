import type { GradientASCIIProps } from "@/components/GradientASCII";

/**
 * Tuning for the hero horizon. Change a value, save, and the dev server shows it straight away.
 * The headline's typing cursor takes its colours from `colors` too.
 * The React Bits page (https://reactbits.dev/backgrounds/gradient-ascii) has a "Customize" panel with
 * the same settings as sliders — handy for finding values, then copy them here.
 */
export const HORIZON: GradientASCIIProps = {
  // ── The light ──────────────────────────────────────────────────────────────────────────
  // 2–8 colours, from the edge of the shadow to the brightest / farthest part of the sky.
  colors: ["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"],
  shape: "horizon", // "horizon" | "pinch" | "rise" | "eclipse"
  scale: 1, //          0.4–2.5   size of the shape. Higher pushes the curve down and fills more with sky.
  softness: 0.5, //     0–1       how blurry the curve's edge is.
  gradientOpacity: 0.9, // 0–1    strength of the smooth colour wash behind the characters. 0 = characters only.

  // ── The characters ─────────────────────────────────────────────────────────────────────
  characters: " =+xX0S8#@", // dimmest → brightest. Brighter areas use characters further along.
  cellSize: 18, //      px        size of each character cell. Smaller = finer texture.
  density: 0.8, //      0–1       share of cells that show a character.
  glyphOpacity: 0.85, // 0–1      how strongly the characters stand out from the wash.
  glow: 0.2, //         0–1.5     soft bloom around the characters.
  depthOfField: 0, //   0–1       share of characters drawn out of focus.

  // ── Movement ───────────────────────────────────────────────────────────────────────────
  speed: 1, //          0+        drift speed. 0 holds the shape still.
  flow: 0.5, //         0–2       how much the light wavers as it drifts.
  flicker: 0.2, //      0–1       how often characters swap brightness with their neighbours.
  grain: 0.08, //       0–0.4     film grain.
  variation: 0, //      0+        picks a different drift and a different pattern of characters.

  // ── Interaction ────────────────────────────────────────────────────────────────────────
  mouseInteraction: true, // characters scramble under the cursor, then settle back
  scrambleRadius: 0.1, // 0.02–0.4 size of that scramble
  clickEffect: "wave", // "wave" | "burst" | "none" — what a click sends through the characters

  // ── Entrance ───────────────────────────────────────────────────────────────────────────
  // How long the horizon takes to rise in, in seconds. It starts the moment the headline finishes typing.
  // The text fades in later so that both finish together: keep --intro-start + the text fade (600ms) in
  // globals.css equal to this.
  introDuration: 1.5,
};

/**
 * The colours in light mode. On the white page the order is flipped: the light blues sit low, next to
 * the page, and the deep blue rises to the top. Replace with your own list to tune light mode separately.
 */
export const HORIZON_LIGHT_COLORS: string[] = ["#38bdf8", "#a5d8ff", "#132a9e", "#1e3fd8"];

/** The typing cursor's fill: the far end of the gradient at the top, the near end at the bottom. */
const caretFor = (colors: string[]) => `linear-gradient(to bottom, ${colors[colors.length - 1]}, ${colors[0]})`;
export const horizonCaret = caretFor(HORIZON.colors ?? []);
export const horizonCaretLight = caretFor(HORIZON_LIGHT_COLORS);
