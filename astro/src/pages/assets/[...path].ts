import { readdir, readFile } from "node:fs/promises";
import { extname } from "node:path";
import type { APIRoute } from "astro";
import { transform } from "esbuild";
import { getPosts } from "../../lib/content";

/** Files that figure scripts fetch at run time, so no page names them. */
const FETCHED_FOLDERS = ["img/cv", "json/cv"];

/** Publishes only the scripts, styles and data that the pages use, at their existing URLs. */
export async function getStaticPaths() {
  const paths = (await getPosts()).flatMap(({ data, rendered }) => [
    ...data.css,
    ...data.js,
    ...[...(rendered?.html ?? "").matchAll(/"(\/assets\/[^"#?]+)/g)].map((match) => match[1]),
  ]);
  const fetched = FETCHED_FOLDERS.map(async (folder) => (await readdir(`../assets/${folder}`)).map((file) => `/assets/${folder}/${file}`));
  return [...new Set([...paths, ...(await Promise.all(fetched)).flat()])].map((path) => ({ params: { path: path.replace("/assets/", "") } }));
}

export const GET: APIRoute = async ({ params }) => {
  const file = `../assets/${params.path}`;
  const loader = extname(file).slice(1);
  if (loader !== "css" && loader !== "js") return new Response(new Uint8Array(await readFile(file)));
  const { code } = await transform(await readFile(file, "utf8"), { loader, minify: true });
  return new Response(code);
};
