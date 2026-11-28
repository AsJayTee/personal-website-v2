import ThemeToggle from "@/components/ThemeToggle";
import { TransitionLink } from "@/components/PageTransition";
import { site } from "@/content/site";

const links = [
  { href: "/#about", label: "About", hideOnMobile: true },
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience", hideOnMobile: true },
  { href: "/#contact", label: "Contact" },
];

export default function Nav() {
  return (
    <header className="intro-item glass sticky top-0 z-50">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <TransitionLink href="/" className="text-[15px] font-medium tracking-[-0.01em]">
          {site.name}
        </TransitionLink>
        <div className="flex items-center gap-1 sm:gap-2">
          {links.map((l) => (
            <TransitionLink
              key={l.href}
              href={l.href}
              className={`rounded-full px-3 py-1.5 text-sm text-fg/75 transition-colors duration-150 hover:text-fg ${
                l.hideOnMobile ? "hidden sm:block" : ""
              }`}
            >
              {l.label}
            </TransitionLink>
          ))}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
