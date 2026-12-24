import { readFile } from "node:fs/promises";
import { entries } from "bibtex-parse";
import { getCollection, type CollectionEntry } from "astro:content";
import { isMigrated, live } from "./site";

export type Post = CollectionEntry<"posts">;

/** Published posts, newest first; posts from one day keep Jekyll's reverse file-name order. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("posts", ({ data }) => data.published);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || (a.id < b.id ? 1 : -1));
}

export const getProjects = () => getCollection("projects", ({ data }) => data.published);

export const yearOf = (date: Date) => date.toLocaleDateString("en-US", { year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

export const postSlug = (post: Post) => post.id.replace(/^\d{4}-\d{2}-\d{2}-/, "");

export function postUrl(post: Post): string {
  const path = `/blog/${yearOf(post.data.date)}/${postSlug(post)}/`;
  return isMigrated(post.id) ? path : live(path);
}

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
