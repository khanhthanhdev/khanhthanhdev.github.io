import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import type { APIRoute } from "astro";
import { transform } from "esbuild";
import { getPosts } from "../../lib/content";
import { referencedAssets } from "../../lib/liquid.mjs";
import { isMigrated } from "../../lib/site";

/** Publishes only the figure scripts, styles and data that the rendered posts list, at their existing URLs. */
export async function getStaticPaths() {
  const posts = (await getPosts()).filter(({ id }) => isMigrated(id));
  const paths = posts.flatMap(({ data, body = "" }) => [...data.css, ...data.js, ...referencedAssets(body)]);
  return [...new Set(paths)].map((path) => ({ params: { path: path.replace("/assets/", "") } }));
}

export const GET: APIRoute = async ({ params }) => {
  const file = `../assets/${params.path}`;
  const loader = extname(file).slice(1);
  if (loader !== "css" && loader !== "js") return new Response(new Uint8Array(await readFile(file)));
  const { code } = await transform(await readFile(file, "utf8"), { loader, minify: true });
  return new Response(code);
};
