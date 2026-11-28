import { TransitionLink } from "@/components/PageTransition";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-32 sm:px-6">
      <p className="font-mono text-xs text-subtle">404</p>
      <h1 className="mt-4 text-[44px] font-medium leading-[1.05] tracking-[-0.035em] sm:text-[56px]">
        This page doesn&apos;t exist
        <span className="caret" aria-hidden="true" />
      </h1>
      <TransitionLink
        href="/"
        className="mt-8 inline-flex text-muted underline underline-offset-4 transition-colors duration-150 hover:text-fg"
      >
        Back to the home page
      </TransitionLink>
    </section>
  );
}
