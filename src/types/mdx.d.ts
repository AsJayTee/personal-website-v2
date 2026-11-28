// remark-mdx-frontmatter exposes each file's YAML frontmatter as a named export.
declare module "*.mdx" {
  export const frontmatter: unknown;
}
