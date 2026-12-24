import { readFile } from "node:fs/promises";
import { parseFrontmatter } from "@astrojs/markdown-remark";

interface Paper {
  title: string;
  subtitle: string;
  description: string;
  topic: string;
  year: number;
  /** URL of the annotated page, a file at the root of the repository. */
  reader: string;
  preview: string;
  source: string;
}

/** Annotated papers that the shelf does not list, but whose URLs exist. */
export const UNLISTED_READERS = ["/flash-aloha-annotated.html", "/guided-action-flow-annotated.html"];

/** The reading shelf, kept in the front matter of the Jekyll page. */
export const getPaperShelf = async () =>
  parseFrontmatter(await readFile("../_pages/paper-read.liquid", "utf8")).frontmatter as { description: string; papers: Paper[] };
