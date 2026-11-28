import { site } from "@/content/site";

export default function Footer() {
  return (
    <footer className="intro-item border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {new Date().getFullYear()} {site.name} · {site.location}
        </p>
        <div className="flex gap-5">
          <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors duration-150 hover:text-fg">
            LinkedIn
          </a>
          <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="transition-colors duration-150 hover:text-fg">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
