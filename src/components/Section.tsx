import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";

type SectionProps = {
  id: string;
  title: string;
  intro?: string;
  /** Let the content run full width (e.g. the carousel); the heading stays in the page column. */
  bleed?: boolean;
  /** Directly under the hero: little top padding, so it starts right at the fold. */
  first?: boolean;
  children: ReactNode;
};

/** A landing-page section: a heading row on a hairline, then content. One reveal for the whole block. */
export default function Section({ id, title, intro, bleed = false, first = false, children }: SectionProps) {
  const column = "mx-auto max-w-5xl px-4 sm:px-6";
  return (
    // The negative scroll-margin cancels most of the top padding, so a nav link lands with the section's
    // rule 16px under the navbar instead of a gap above it.
    <section
      id={id}
      className={
        first
          ? "scroll-mt-[-8px] pb-10 pt-6 sm:pb-14"
          : "scroll-mt-[-24px] py-10 sm:scroll-mt-[-40px] sm:py-14"
      }
    >
      <Reveal>
        <div className={column}>
          <div className="mb-6 flex flex-col gap-2 border-t border-line pt-6 sm:mb-10 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="text-[28px] font-medium tracking-[-0.02em] sm:text-[32px]">{title}</h2>
            {intro && <p className="max-w-sm text-[15px] text-muted sm:text-right">{intro}</p>}
          </div>
        </div>
        {bleed ? children : <div className={column}>{children}</div>}
      </Reveal>
    </section>
  );
}
