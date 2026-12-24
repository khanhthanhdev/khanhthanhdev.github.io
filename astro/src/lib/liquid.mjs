import { visit } from "unist-util-visit";

const RELATIVE_URL = /\{\{\s*'([^']+)'\s*\|\s*relative_url\s*\}\}/g;

/** Asset paths a post references through Liquid's `relative_url` filter. */
export const referencedAssets = (markdown) =>
  [...markdown.matchAll(RELATIVE_URL)].map((match) => match[1]).filter((path) => path.startsWith("/assets/"));

/** Remark plugin: replaces `{{ '/path' | relative_url }}` in raw HTML, the only Liquid the migrated post uses. */
export const resolveRelativeUrls = () => (tree) =>
  visit(tree, "html", (node) => {
    node.value = node.value.replace(RELATIVE_URL, "$1");
  });
