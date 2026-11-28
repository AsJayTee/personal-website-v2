"use client";

export default function ThemeToggle() {
  function toggle() {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    const apply = () => {
      html.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };

    // Crossfade the whole page between themes (timing in globals.css, ::view-transition).
    // Browsers without View Transitions, and reduced motion, switch instantly.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("startViewTransition" in document)) {
      apply();
      return;
    }
    document.startViewTransition(() => {
      apply();
      // A moment for React to re-render the hero's horizon in the new theme before the "after" snapshot.
      // (A timer, not animation frames: frames are paused while the transition prepares.)
      return new Promise<void>((resolve) => setTimeout(resolve, 40));
    });
  }

  return (
    <button
      className="theme-toggle grid size-9 place-items-center rounded-full text-fg/75 transition-colors duration-150 hover:bg-raised hover:text-fg"
      aria-label="Toggle dark mode"
      onClick={toggle}
    >
      <svg
        className="icon-sun size-[18px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
      <svg
        className="icon-moon size-[18px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}
