import { basename } from "node:path";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import { SERIES } from "./series.mjs";

const RAW_BLOCK = /\{%-?\s*raw\s*-?%\}([\s\S]*?)\{%-?\s*endraw\s*-?%\}/g;
const HEADING_ID = /\s*\{#([\w-]+)\}$/;
const CLASS_LINE = /^\{:((?:\s*\.[\w-]+)+)\s*\}$/;

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** A list of the parts that opens from a summary line; at the end of a post it starts open. */
function seriesNav(key, currentId, posts, open) {
  const series = SERIES[key];
  if (!series) throw new Error(`Unknown series include "${key}-series.liquid"; add it to src/lib/series.mjs`);
  const items = series.parts.map((title, index) => {
    const post = posts.find(({ series: id, part }) => id === series.id && part === index + 1);
    if (!post) return `<li><span>${title} · soon</span></li>`;
    return post.id === currentId ? `<li><span aria-current="page">${title}</span></li>` : `<li><a href="${post.url}">${title}</a></li>`;
  });
  const { part } = posts.find(({ id }) => id === currentId);
  const summary = `<summary>${series.name} · part ${part} of ${series.parts.length}</summary>`;
  return `<nav class="tf-series" aria-label="Series: ${series.name}">\n<details${open ? " open" : ""}>${summary}\n<ol>\n${items.join("\n")}\n</ol>\n</details>\n</nav>`;
}

/** Written as a Markdown image, so Astro resizes it and adds its dimensions. */
function figure(attributes) {
  const { path, title, caption } = Object.fromEntries([...attributes.matchAll(/(\w+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
  const alt = (title ?? caption ?? "").replace(/[\\[\]]/g, "\\$&");
  const image = `<figure>\n\n![${alt}](../${path.replace(/^\//, "")})\n\n`;
  return `${image}${caption ? `<figcaption class="caption">${escapeHtml(caption)}</figcaption>\n` : ""}</figure>`;
}

function convert(markdown, id, posts) {
  const converted = markdown
    .replace(/\{%\s*post_url\s+(\S+)\s*%\}/g, (_, name) => {
      const post = posts.find((candidate) => candidate.id === name);
      if (!post) throw new Error(`post_url points to "${name}", which is not a published post`);
      return post.url;
    })
    .replace(/\{%\s*include\s+(\w+)-series\.liquid\s*%\}/g, (_, key, offset, text) => seriesNav(key, id, posts, text.slice(0, offset).trim() !== ""))
    .replace(/\{%\s*include\s+figure\.liquid\s+(.*?)\s*%\}/g, (_, attributes) => figure(attributes))
    .replace(/\{\{\s*'([^']+)'\s*\|\s*relative_url\s*(?:\|\s*bust_file_cache\s*)?\}\}/g, "$1")
    // Kramdown parses Markdown inside these tags; here a blank line after the tag does the same.
    .replace(/^(<\w+\b.*?)\s+markdown="1">$/gm, "$1>\n")
    // Markdown reads the class line and the block below it as one paragraph unless a blank line separates them.
    .replace(/^\{:.*\}$/gm, "$&\n");
  const unknown = converted.match(/\{%.*|\{\{.*/);
  if (unknown) throw new Error(`Liquid that src/lib/jekyll.mjs does not handle: ${unknown[0].slice(0, 120)}`);
  return converted;
}

/** Turns the Liquid used in the shared Jekyll content into Markdown and HTML, leaving `raw` blocks as they are. */
export const convertLiquid = (markdown, id, posts) =>
  markdown
    .split(RAW_BLOCK)
    .map((text, index) => (index % 2 ? text : convert(text, id, posts)))
    .join("");

/**
 * Remark plugin for Jekyll content: Liquid, and the kramdown syntax that standard Markdown lacks.
 *
 * @this {import("unified").Processor}
 * @param {{ posts: { id: string; url: string; series?: string; part?: number }[] }} options
 */
export function jekyllSyntax({ posts }) {
  const parse = this.parser;
  this.parser = (document, file) => {
    // Drafts are never rendered, and one of them documents syntax that only Jekyll supports.
    const draft = file.data.astro.frontmatter.published === false;
    return parse(draft ? "" : convertLiquid(document, basename(String(file.path), ".md"), posts), file);
  };
  return (tree) => {
    // Astro picks curly quotes one text run at a time, so it gets some next to a formula or emphasis backwards.
    visit(tree, "text", (node, index) => {
      node.value = node.value.replace(/(?<=\s)”(?!\s)/g, "“");
      if (index > 0) node.value = node.value.replace(/^‘(?=\w)/, "’");
    });
    // `## Title {#id}` sets the anchor.
    visit(tree, "heading", (node) => {
      const last = node.children.at(-1);
      const id = last?.type === "text" && last.value.match(HEADING_ID)?.[1];
      if (!id) return;
      last.value = last.value.replace(HEADING_ID, "");
      node.data = { hProperties: { id } };
    });
    visit(tree, "paragraph", (node, index, parent) => {
      // A formula alone in its paragraph is shown as display math.
      const [first, ...others] = node.children;
      if (first?.type === "inlineMath" && others.length === 0) first.data.hProperties.className = ["language-math", "math-display"];

      // `{: .class }` sets the class of the block below it.
      const classes = toString(node).match(CLASS_LINE)?.[1];
      if (!classes) return;
      const className = classes.trim().split(/\s*\./).filter(Boolean);
      (parent.children[index + 1].data ??= {}).hProperties = { className };
      parent.children.splice(index, 1);
      return index;
    });
  };
}
