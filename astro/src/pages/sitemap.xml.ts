import type { APIRoute } from "astro";
import { archivePath, getPolicies, getPosts, getProjects, groupPosts, policyUrl, postUrl, projectUrl, yearOf } from "../lib/content";
import { getPaperShelf, UNLISTED_READERS } from "../lib/papers";
import { SITE_URL } from "../lib/site";

export const GET: APIRoute = async () => {
  const [posts, projects, policies, { papers }] = await Promise.all([getPosts(), getProjects(), getPolicies(), getPaperShelf()]);
  const pages: { path: string; date?: Date }[] = [
    ...["/", "/works/", "/blog/", "/paper-read/", "/cv/", "/works/robot-policy/"].map((path) => ({ path })),
    ...posts.map((post) => ({ path: postUrl(post), date: post.data.date })),
    ...projects.map(({ id, data }) => ({ path: projectUrl(id), date: data.date })),
    ...policies.map(({ id }) => ({ path: policyUrl(id) })),
    ...[...papers.map(({ reader }) => reader), ...UNLISTED_READERS].map((path) => ({ path })),
    ...groupPosts(posts, ({ data }) => [yearOf(data.date)]).map(({ name }) => ({ path: archivePath("year", name) })),
    ...groupPosts(posts, ({ data }) => data.tags).map(({ name }) => ({ path: archivePath("tag", name) })),
    ...groupPosts(posts, ({ data }) => data.categories).map(({ name }) => ({ path: archivePath("category", name) })),
  ];
  const urls = pages.map(({ path, date }) => `<url><loc>${SITE_URL}${path}</loc>${date ? `<lastmod>${date.toISOString()}</lastmod>` : ""}</url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
  );
};
