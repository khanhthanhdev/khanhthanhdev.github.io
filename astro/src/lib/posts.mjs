import { readdirSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";

export const yearOf = (date) => date.toLocaleDateString("en-US", { year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

export const slugOf = (id) => id.replace(/^\d{4}-\d{2}-\d{2}-/, "");

export const postPath = (id, date) => `/blog/${yearOf(date)}/${slugOf(id)}/`;

/** URL and series position of every published post, for links between posts. Astro's collections are not ready this early. */
export const readPostIndex = (folder) =>
  readdirSync(folder)
    .filter((file) => file.endsWith(".md"))
    .map((file) => ({ id: basename(file, ".md"), ...parseFrontmatter(readFileSync(`${folder}/${file}`, "utf8")).frontmatter }))
    .filter(({ published }) => published !== false)
    .map(({ id, date, series, part }) => ({ id, url: postPath(id, new Date(date)), series, part }));
