import type { MDXComponents } from "mdx/types";
import Placeholder from "@/components/Placeholder";

const components: MDXComponents = {
  Placeholder,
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
