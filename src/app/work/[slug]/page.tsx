import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import { TransitionLink } from "@/components/PageTransition";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@/components/icons";
import { categoryTone, getProject, projects } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      type: "article",
      // The card thumbnail doubles as the link preview image.
      ...(project.thumbnail && { images: [project.thumbnail] }),
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];
  const tone = categoryTone[project.category];
  const { Content } = project;

  const facts = [
    { label: "Role", value: project.role },
    { label: "Period", value: project.period },
  ];

  return (
    <article className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <TransitionLink
        href="/#work"
        restoreHome
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors duration-150 hover:text-fg"
      >
        <ArrowLeft /> All work
      </TransitionLink>

      <Reveal as="header" className="mt-10 sm:mt-12">
        <p className="inline-flex h-7 items-center gap-2 rounded-full border border-line-strong px-3 text-xs font-medium">
          <span className="size-2 rounded-full" style={{ background: tone }} />
          {project.category === "Client" ? "Client work" : "Research"}
        </p>
        <h1 className="mt-4 text-[44px] font-medium leading-[1.02] tracking-[-0.035em] sm:text-[64px]">{project.title}</h1>
        <p className="mt-3 text-xl text-muted sm:text-2xl">{project.subtitle}</p>
        <p className="mt-8 max-w-3xl text-lg leading-relaxed sm:text-xl">{project.summary}</p>

        <div className="mt-12 grid gap-6 border-y border-line py-6 sm:grid-cols-[1fr_1fr_1fr_1.6fr]">
          <div>
            <p className="font-mono text-xs text-subtle">Result</p>
            <p className="mt-2 text-[15px]">{project.highlight}</p>
          </div>
          {facts.map((f) => (
            <div key={f.label}>
              <p className="font-mono text-xs text-subtle">{f.label}</p>
              <p className="mt-2 text-[15px]">{f.value}</p>
            </div>
          ))}
          <div>
            <p className="font-mono text-xs text-subtle">Stack</p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{project.stack.join(", ")}</p>
          </div>
        </div>

        {project.links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {project.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-5 text-sm font-medium transition-colors duration-150 hover:bg-raised active:scale-[0.98]"
              >
                {l.label} <ArrowUpRight />
              </a>
            ))}
          </div>
        )}
      </Reveal>

      <div className="prose mx-auto mt-12 max-w-[42rem] sm:mt-14">
        <Content />
      </div>

      <nav className="mx-auto mt-16 max-w-[42rem] border-t border-line pt-8">
        <p className="font-mono text-xs text-subtle">Next project</p>
        <TransitionLink
          href={`/work/${next.slug}`}
          className="group mt-3 flex items-center justify-between gap-4"
        >
          <span>
            <span className="block text-2xl font-medium tracking-[-0.02em]">{next.title}</span>
            <span className="mt-1 block text-[15px] text-muted">{next.tagline}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-subtle transition-[transform,color] duration-150 group-hover:translate-x-1 group-hover:text-fg" />
        </TransitionLink>
      </nav>
    </article>
  );
}
