// All landing-page copy lives here. Project pages live in ./projects/*.mdx.

export const site = {
  name: "Siah Jin Thau",
  url: "https://jinthau.com",
  title: "Siah Jin Thau · Full Stack AI Engineer",
  description:
    "Siah Jin Thau is a full stack AI engineer who takes LLM and ML work from research to production. Final-year Data Science & Computer Science at NUS, based in Singapore.",
  location: "Singapore",
  links: {
    linkedin: "https://linkedin.com/in/siahjinthau",
    github: "https://github.com/AsJayTee",
  },
};

export const hero = {
  headline: "Full Stack\nAI Engineer", // typed slowly on the first line, in a quick burst on the second
  // \n starts a new line.
  sub: "I take LLM and ML work from research to production.\nFinal-year Data Science and Computer Science at NUS.",
};

export type Role = {
  period: string;
  title: string;
  company: string;
  logo: string;
  /** The logo's brand colour; tints its circle. */
  color: string;
  /** The logo is a solid square that should fill the circle. */
  fill?: boolean;
  line: string;
};

// Ordered by start date, newest first.
export const experience: Role[] = [
  {
    period: "Jan 2027 – Jun 2027",
    title: "Incoming AI Research Engineer Intern",
    company: "Razer",
    logo: "/logos/razer-mark.png",
    color: "#44d62c",
    line: "Will train and optimise the language models behind Razer Software, from data and fine-tuning to on-device deployment.",
  },
  {
    period: "May 2026 – Aug 2026",
    title: "AI Engineer Intern",
    company: "InterSystems",
    logo: "/logos/intersystems.png",
    color: "#12a39a",
    line: "Built a Graph RAG platform that turns patient genomic data into a knowledge graph and cites a source for every clinical claim. Took it from prototype to a commercial proof of concept for genetics companies serving hospitals across Southeast Asia.",
  },
  {
    period: "Aug 2025 – Now",
    title: "Technical Lead",
    company: "TetrahouseTV",
    logo: "/logos/tetrahouse.png",
    color: "#8a8a8f",
    fill: true,
    line: "I own the studio's website, SEO and internal automations, and technical work for its clients, including web hosting for Cinnabon.",
  },
  {
    period: "Jan 2025 – May 2025",
    title: "Data Engineer Intern",
    company: "Advanced Medical and Dental Group",
    logo: "/logos/advanced-dental.png",
    color: "#2dc300",
    line: "Redesigned a core staff automation, saving $500 a month, and replaced an OTP check-in with one built on the company app and Wi-Fi.",
  },
  {
    period: "May 2024 – Aug 2024",
    title: "AI Engineer Intern",
    company: "CelcomDigi",
    logo: "/logos/celcomdigi.png",
    color: "#0071dc",
    line: "Curated AI upskilling courses for 3,000+ employees, cutting curation from months to days. Shipped a multimodal RAG chatbot that cut Finance FAQs by 40%.",
  },
  {
    period: "Jan 2024 – May 2026",
    title: "Data Science Tutor",
    company: "National University of Singapore",
    logo: "/logos/nus.png",
    color: "#ec8023",
    line: "Taught programming, statistics and machine learning; average rating 4.9/5 against a department average of 4.5.",
  },
];

// ── About section ───────────────────────────────────────────────────────────────────────────
// The text: one string per paragraph. Add, remove or reorder freely.
export const about = [
  "I'm a final-year Data Science and Computer Science student at NUS, based in Singapore. Most of my work sits where machine learning meets real use: grounding LLM answers in sources, checking whether multi-agent systems hold up under pressure, and building models whose results survive careful evaluation.",
  "Alongside my studies I'm the technical lead at TetrahouseTV. I look after the studio's website and SEO, the automations behind its production workflow, and technical work for its clients. If you need an AI feature, an automation, or a website built properly, I'm happy to talk.",
  "I speak English, Mandarin and Malay.",
];

// The photo: put the image in /public (e.g. public/about.jpg) and set src to "/about.jpg".
// It's shown at 4:5 (portrait) and cropped to fill, so a portrait photo of at least 720×900 works best.
// While src is null, the section shows an empty grey slot of the same size instead.
export const aboutPhoto: { src: string | null; alt: string } = {
  src: null,
  alt: "Siah Jin Thau",
};

export const contact = {
  intro: "Hiring, or have a project in mind? Send a message and I'll reply within a few days.",
  success: "Thanks, your message is on its way. I'll get back to you soon.",
  error: "Something went wrong. Please try again, or reach out on LinkedIn.",
};
