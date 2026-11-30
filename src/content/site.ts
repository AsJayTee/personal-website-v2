// All landing-page copy lives here. Project pages live in ./projects/*.mdx.

export const site = {
  name: "Siah Jin Thau",
  url: "https://jinthau.com",
  title: "Siah Jin Thau · Full Stack AI Engineer",
  description:
    "Siah Jin Thau is a full stack AI engineer who researches and builds AI systems, from picking the model to shipping it. Final-year Data Science and Computer Science student at NUS, based in Singapore.",
  location: "Singapore",
  links: {
    linkedin: "https://linkedin.com/in/siahjinthau",
    github: "https://github.com/AsJayTee",
  },
};

export const hero = {
  headline: "Full Stack\nAI Engineer", // typed slowly on the first line, in a quick burst on the second
  // \n starts a new line.
  sub: "I research and build AI systems, from picking the model to shipping it.\nFinal-year at NUS, looking for full-time roles from mid-2027.",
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
    logo: "/images/logos/razer-mark.png",
    color: "#44d62c",
    line: "Will train and optimise the language models behind Razer Software, from data and fine-tuning to on-device deployment.",
  },
  {
    period: "May 2026 – Aug 2026",
    title: "AI Engineer Intern",
    company: "InterSystems",
    logo: "/images/logos/intersystems.png",
    color: "#12a39a",
    line: "Built a Graph RAG platform that turns patient genomic data into a knowledge graph and cites a source for every clinical claim. Took it from prototype to a commercial proof of concept for genetics companies serving hospitals across Southeast Asia.",
  },
  {
    period: "Aug 2025 – Now",
    title: "Technical Lead",
    company: "TetrahouseTV",
    logo: "/images/logos/tetrahouse.png",
    color: "#8a8a8f",
    fill: true,
    line: "I own the studio's website, SEO and internal automations, and technical work for its clients, including web hosting for Cinnabon.",
  },
  {
    period: "Jan 2025 – May 2025",
    title: "Data Engineer Intern",
    company: "Advanced Medical and Dental Group",
    logo: "/images/logos/advanced-dental.png",
    color: "#2dc300",
    line: "Redesigned a core staff automation, saving $500 a month, and replaced an OTP check-in with one built on the company app and Wi-Fi.",
  },
  {
    period: "May 2024 – Aug 2024",
    title: "AI Engineer Intern",
    company: "CelcomDigi",
    logo: "/images/logos/celcomdigi.png",
    color: "#0071dc",
    line: "Curated AI upskilling courses for 3,000+ employees, cutting curation from months to days. Shipped a multimodal RAG chatbot that cut Finance FAQs by 40%.",
  },
  {
    period: "Jan 2024 – May 2026",
    title: "Data Science Tutor",
    company: "National University of Singapore",
    logo: "/images/logos/nus.png",
    color: "#ec8023",
    line: "Taught programming, statistics and machine learning; average rating 4.9/5 against a department average of 4.5.",
  },
];

// ── About section ───────────────────────────────────────────────────────────────────────────
// The text: one string per paragraph. Add, remove or reorder freely.
export const about = [
  "I'm a final-year Data Science and Computer Science student at NUS. I enjoy both the research and engineering sides of AI, from figuring out which models work best for a problem to building and deploying systems that people can actually use.",
  "My past projects include building production-grade RAG systems and researching graph neural networks for detecting RNA modifications. I like it best when the research and the building feed into each other!",
  "I'm currently looking for a full-time role in AI/ML research or engineering starting in mid-2027.",
  "Outside of tech, I run and play chess, and I'm slowly getting better at both. I speak English, Mandarin, and Malay. Python and TypeScript are somewhere on that list too.",
];

// The photo lives at public/images/about.jpg. `ratio` is its width/height, so it shows uncropped; if you
// swap in a photo with a different shape, update the ratio to match. With src null, an empty grey slot
// shows instead.
export const aboutPhoto: { src: string | null; alt: string; ratio: string } = {
  src: "/images/about.jpg",
  alt: "Siah Jin Thau sitting by the Singapore River at sunset",
  ratio: "2/3",
};

export const contact = {
  intro: "Hiring, or working on something I could help with? Send me a message and I'll get back to you within a few days.",
  success: "Thanks, your message is on its way. I'll get back to you soon.",
  error: "Something went wrong. Please try again, or reach out on LinkedIn.",
};
