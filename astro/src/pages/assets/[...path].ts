import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import type { APIRoute } from "astro";
import { transform } from "esbuild";
import { getPolicies, getPosts, getProjects } from "../../lib/content";
import { cvPage } from "../../lib/resume";
import { AUTHOR } from "../../lib/site";

/** Files that scripts and stylesheets load at run time, so no page names them. */
const RUNTIME_FOLDERS = ["img/cv", "json/cv", "js/robot-policy", "robot/nexarm"];
const PAGE_STYLES = ["css/robot-policy.css", "css/screen-works.css"];

/** For the dev server; the live host sets its own. Browsers refuse these files under another type. */
const CONTENT_TYPES: Record<string, string> = { css: "text/css", js: "text/javascript", svg: "image/svg+xml", pdf: "application/pdf" };

/** Publishes only the assets that the pages use, at their existing URLs. */
export async function getStaticPaths() {
  const articles = [...(await getPosts()), ...(await getProjects())];
  const urls = [
    ...articles.flatMap(({ data }) => [...data.css, ...data.js]),
    ...[...articles, ...(await getPolicies())].flatMap(({ rendered }) =>
      [...(rendered?.html ?? "").matchAll(/"(\/assets\/[^"#?]+)/g)].map((match) => match[1])
    ),
    (await cvPage()).cv_pdf,
    new URL(AUTHOR.image).pathname,
  ];
  const runtime = RUNTIME_FOLDERS.map(async (folder) => {
    const files = await readdir(`../assets/${folder}`, { recursive: true, withFileTypes: true });
    return files.filter((file) => file.isFile()).map((file) => relative("../assets", join(file.parentPath, file.name)));
  });
  const paths = [...urls.map((url) => url.replace("/assets/", "")), ...PAGE_STYLES, ...(await Promise.all(runtime)).flat()];
  return [...new Set(paths)].map((path) => ({ params: { path } }));
}

export const GET: APIRoute = async ({ params }) => {
  const file = `../assets/${params.path}`;
  const loader = extname(file).slice(1);
  const headers = loader in CONTENT_TYPES ? { "Content-Type": CONTENT_TYPES[loader] } : undefined;
  if ((loader !== "css" && loader !== "js") || file.includes(".min.")) return new Response(new Uint8Array(await readFile(file)), { headers });
  const { code } = await transform(await readFile(file, "utf8"), { loader, minify: true });
  return new Response(code, { headers });
};
