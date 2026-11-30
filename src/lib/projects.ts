import type { ComponentType } from "react";

import * as foursight from "@/content/projects/foursight.mdx";
import * as tetrahouse from "@/content/projects/tetrahouse.mdx";
import * as graphOfAgents from "@/content/projects/graph-of-agents.mdx";
import * as psychologyBlossom from "@/content/projects/psychology-blossom-chatbot.mdx";
import * as rewardModel from "@/content/projects/reward-model.mdx";
import * as loraEnsembles from "@/content/projects/lora-ensembles.mdx";
import * as covidSemanticDrift from "@/content/projects/covid-semantic-drift.mdx";

export type Category = "Research" | "Client";

export type ProjectMeta = {
  title: string;
  subtitle: string;
  tagline: string;
  figure: string;
  figureLabel: string;
  /**
   * Optional card image, e.g. "/images/projects/foursight.jpg" (file in public/images/projects/).
   * Shown at 16:10 under the card's tag (an image of another shape is cropped to fill, centred), and
   * used as its link preview when shared. 1600×1000 or larger works best. Without one, the card is
   * text only.
   */
  thumbnail?: string;
  order: number;
  category: Category;
  period: string;
  role: string;
  highlight: string;
  summary: string;
  stack: string[];
  links: { label: string; href: string }[];
};

/** What the landing-page cards need: serialisable, no MDX component. */
export type ProjectCard = ProjectMeta & { slug: string };

export type Project = ProjectCard & { Content: ComponentType };

type MdxModule = { default: ComponentType; frontmatter?: unknown };

// To add a project: create src/content/projects/<slug>.mdx and add it here.
const modules: Record<string, MdxModule> = {
  foursight,
  tetrahouse,
  "graph-of-agents": graphOfAgents,
  "psychology-blossom-chatbot": psychologyBlossom,
  "reward-model": rewardModel,
  "lora-ensembles": loraEnsembles,
  "covid-semantic-drift": covidSemanticDrift,
};

export const projects: Project[] = Object.entries(modules)
  .map(([slug, mod]) => ({
    ...(mod.frontmatter as ProjectMeta),
    slug,
    Content: mod.default,
  }))
  .sort((a, b) => a.order - b.order);

export const projectCards: ProjectCard[] = projects.map((p) => {
  const card: ProjectCard & { Content?: ComponentType } = { ...p };
  delete card.Content;
  return card;
});

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** CSS colour for a category, used for dots, labels and the page transition. */
export const categoryTone: Record<Category, string> = {
  Research: "var(--research)",
  Client: "var(--client)",
};
