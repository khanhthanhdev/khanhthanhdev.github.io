import { readFile } from "node:fs/promises";
import { entries } from "bibtex-parse";
import { getCollection, type CollectionEntry } from "astro:content";
import { postPath, yearOf } from "./posts.mjs";

export { yearOf };

export type Post = CollectionEntry<"posts">;

/** Front matter that posts and projects share. */
export type ArticleData = (Post | CollectionEntry<"projects">)["data"];

/** Published posts, newest first; posts from one day go by file name, last first, with part 10 after part 9. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("posts", ({ data }) => data.published);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || b.id.localeCompare(a.id, "en", { numeric: true }));
}

export const longDate = (date: Date) => date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "Asia/Ho_Chi_Minh" });

/** Reading time at 180 words per minute, with each formula counted as one word. */
export function readMinutes({ body = "" }: Post): number {
  const text = body.replace(/\{%.*?%\}|<[^>]+>/g, " ").replace(/\$\$[\s\S]*?\$\$/g, "formula");
  return Math.floor(text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length / 180) + 1;
}

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const archivePath = (type: "year" | "tag" | "category", name: string) => `/blog/${type === "year" ? "" : `${type}/`}${slugify(name)}/`;

/** Posts under each name that `namesOf` returns, in the order of `posts`. */
export function groupPosts(posts: Post[], namesOf: (post: Post) => string[]) {
  const names = [...new Set(posts.flatMap(namesOf))];
  return names.map((name) => ({ name, slug: slugify(name), posts: posts.filter((post) => namesOf(post).includes(name)) }));
}

export const getProjects = () => getCollection("projects", ({ data }) => data.published);

export const postUrl = (post: Post): string => postPath(post.id, post.data.date);

export const getPolicies = async () => (await getCollection("policies")).sort((a, b) => a.data.order - b.data.order);

export const projectUrl = (id: string) => `/projects/${id}/`;

export const policyUrl = (id: string) => `/works/robot-policy/${id}/`;

export interface Publication {
  key: string;
  title: string;
  authors: { name: string; mark: string }[];
  venue: string;
  year: string;
  preview?: string;
  selected: boolean;
  links: { label: string; href: string }[];
}

const LINK_FIELDS = { html: "HTML", pdf: "PDF", code: "Code" };

/** Reads the bibliography Jekyll Scholar uses, newest first. */
export async function getPublications(): Promise<Publication[]> {
  const source = await readFile("../_bibliography/papers.bib", "utf8");
  return entries(source)
    .map((entry) => ({
      key: entry.key,
      title: entry.TITLE,
      authors: entry.AUTHOR.split(/\s+and\s+/).map((author) => ({ name: author.replace(/[*†‡]+$/, ""), mark: author.match(/[*†‡]+$/)?.[0] ?? "" })),
      venue: entry.BOOKTITLE ? `In ${entry.BOOKTITLE}` : (entry.JOURNAL ?? ""),
      year: entry.YEAR,
      preview: entry.PREVIEW,
      selected: entry.SELECTED === "true",
      links: Object.entries(LINK_FIELDS).flatMap(([field, label]) =>
        entry[field.toUpperCase()] ? [{ label, href: entry[field.toUpperCase()] }] : []
      ),
    }))
    .sort((a, b) => Number(b.year) - Number(a.year));
}
