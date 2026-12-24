import { readFile } from "node:fs/promises";
import type { APIRoute } from "astro";
import { getPaperShelf, UNLISTED_READERS } from "../lib/papers";

/** Files at the root of the repository that are published unchanged. */
const FILES = [
  "_headers",
  "openapi.json",
  ".well-known/api-catalog",
  "agent-content/home.md",
  "agent-content/404.md",
  "8e6c4946e68f40d6ad3e300e3d46e06e.txt", // IndexNow key
];

export async function getStaticPaths() {
  const { papers } = await getPaperShelf();
  const readers = [...papers.map(({ reader }) => reader), ...UNLISTED_READERS];
  return [...FILES, ...readers.map((url) => url.slice(1))].map((file) => ({ params: { file } }));
}

export const GET: APIRoute = async ({ params }) => new Response(new Uint8Array(await readFile(`../${params.file}`)));
