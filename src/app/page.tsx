import Image from "next/image";
import type { CSSProperties } from "react";
import Section from "@/components/Section";
import Placeholder from "@/components/Placeholder";
import ContactForm from "@/components/ContactForm";
import HeroHeadline from "@/components/HeroHeadline";
import CircularGallery from "@/components/CircularGallery";
import HeroBackdrop from "@/components/HeroBackdrop";
import { ArrowUpRight } from "@/components/icons";
import { projectCards } from "@/lib/projects";
import { horizonCaret, horizonCaretLight } from "@/content/horizon";
import { about, aboutPhoto, contact, experience, hero, site } from "@/content/site";

const delay = (ms: number) => ({ "--intro-delay": `${ms}ms` }) as CSSProperties;

export default function Home() {
  return (
    <>
      {/* Hero: exactly one full screen, starting under the sticky header (-mt-16) so the backdrop shows
          through the header's glass. Type sizes follow the screen height as well as its width, so it fits
          short laptop screens too. The headline types in first; the horizon and everything else follow. */}
      <section className="relative -mt-16 h-svh min-h-[480px] overflow-hidden pt-16">
        <HeroBackdrop />

        <div className="relative mx-auto flex h-full max-w-5xl flex-col px-4 sm:px-6">
          <div className="flex flex-1 flex-col justify-center">
            <HeroHeadline
              text={hero.headline}
              caret={horizonCaret}
              caretLight={horizonCaretLight}
              className="text-[clamp(3rem,min(13vw,16svh),8.5rem)] font-medium leading-[0.95] tracking-[-0.04em]"
            />
            <p
              className="intro-item mt-[min(32px,4svh)] max-w-[42rem] whitespace-pre-line text-[clamp(1rem,2.4svh,1.25rem)] leading-[1.6] text-muted"
              style={delay(100)}
            >
              {hero.sub}
            </p>
          </div>
        </div>
      </section>

      <div className="intro-item" style={delay(200)}>
        {/* About */}
        <Section id="about" title="About" first>
          <div className="grid gap-10 md:grid-cols-[18rem_1fr] md:gap-16">
            {/* The photo and the text are set in src/content/site.ts (aboutPhoto and about). */}
            {aboutPhoto.src ? (
              <div
                className="relative overflow-hidden rounded-2xl border border-line"
                style={{ aspectRatio: aboutPhoto.ratio }}
              >
                <Image
                  src={aboutPhoto.src}
                  alt={aboutPhoto.alt}
                  fill
                  sizes="(min-width: 768px) 18rem, 100vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <Placeholder label="About photo" ratio={aboutPhoto.ratio} />
            )}
            <div className="flex flex-col gap-5 text-lg leading-relaxed text-muted">
              {about.map((para) => (
                <p key={para.slice(0, 24)}>{para}</p>
              ))}
              <div className="mt-2 flex gap-6 text-[15px] text-fg">
                <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition-opacity duration-150 hover:opacity-70">
                  LinkedIn <ArrowUpRight />
                </a>
                <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition-opacity duration-150 hover:opacity-70">
                  GitHub <ArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        </Section>

        {/* Selected work */}
        <Section id="work" title="Selected work" bleed>
          <CircularGallery projects={projectCards} />
        </Section>

        {/* Experience */}
        <Section id="experience" title="Experience">
          <ol>
            {experience.map((r) => (
              <li
                key={r.company + r.title}
                className="grid grid-cols-[44px_1fr] gap-x-4 border-b border-line py-6 first:pt-0 sm:grid-cols-[44px_1fr_auto] sm:gap-x-6"
              >
                {/* Logo in a ring of its brand colour; the fill follows the theme (black in dark, white in light). */}
                {/* Hovering the logo grows it slightly with an even glow in its brand colour (.logo-orb in globals.css). */}
                <span
                  className="logo-orb grid size-11 place-items-center overflow-hidden rounded-full border-2 bg-white dark:bg-black"
                  style={{ borderColor: r.color, ["--brand" as string]: r.color }}
                >
                  <Image
                    src={r.logo}
                    alt={`${r.company} logo`}
                    width={44}
                    height={44}
                    // A solid-square logo fills the circle; inverted in light mode so it becomes white on black → black on white.
                    className={r.fill ? "size-full object-cover invert dark:invert-0" : "size-6 object-contain"}
                  />
                </span>
                <div>
                  <h3 className="text-[17px] font-medium leading-6 tracking-[-0.01em]">
                    {r.title} <span className="text-muted">· {r.company}</span>
                  </h3>
                  <p className="mt-1 font-mono text-xs text-subtle tabular-nums sm:hidden">{r.period}</p>
                  <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">{r.line}</p>
                </div>
                <span className="hidden font-mono text-xs leading-6 text-subtle tabular-nums sm:block">{r.period}</span>
              </li>
            ))}
          </ol>
        </Section>

        {/* Contact */}
        <Section id="contact" title="Get in touch">
          <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
            <p className="text-2xl font-medium leading-snug tracking-[-0.02em] sm:text-[28px]">{contact.intro}</p>
            <ContactForm />
          </div>
        </Section>
      </div>
    </>
  );
}
