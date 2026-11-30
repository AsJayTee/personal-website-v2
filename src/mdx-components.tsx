import type { MDXComponents } from "mdx/types";
import Placeholder from "@/components/Placeholder";
import Figure from "@/components/Figure";
import BarChart from "@/components/BarChart";
import ChatbotArchitecture from "@/components/diagrams/ChatbotArchitecture";
import NeighbourDrift from "@/components/diagrams/NeighbourDrift";
import WordMap from "@/components/diagrams/WordMap";

const components: MDXComponents = {
  Placeholder,
  Figure,
  BarChart,
  ChatbotArchitecture,
  NeighbourDrift,
  WordMap,
  a: ({ href = "", children }) => {
    const external = href.startsWith("http");
    return (
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
};

export function useMDXComponents(): MDXComponents {
  return components;
}
