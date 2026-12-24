import { readFile } from "node:fs/promises";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import type { APIRoute } from "astro";
import { SITE_URL } from "../lib/site";

export const GET: APIRoute = async () => {
  const { content } = parseFrontmatter(await readFile("../robots.txt", "utf8"));
  return new Response(content.replace("{{ site.baseurl | prepend: site.url }}", SITE_URL).trimStart());
};
