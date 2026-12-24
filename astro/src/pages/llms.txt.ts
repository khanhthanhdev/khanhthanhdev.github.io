import { readFile } from "node:fs/promises";
import type { APIRoute } from "astro";
import { getPolicies, getPosts, getProjects, policyUrl, postUrl, projectUrl } from "../lib/content";
import { SITE_URL } from "../lib/site";

const link = (title: string, path: string, description: string) => `- [${title}](${SITE_URL}${path}): ${description}`;

/** The hand-written agent index, followed by everything published. */
export const GET: APIRoute = async () => {
  const [intro, posts, projects, policies] = await Promise.all([readFile("../llms.txt", "utf8"), getPosts(), getProjects(), getPolicies()]);
  return new Response(
    [
      intro.trimEnd(),
      `## Projects\n\n${projects.map(({ id, data }) => link(data.title, projectUrl(id), data.description)).join("\n")}`,
      `## Robot policies\n\n${policies.map(({ id, data }) => link(data.full_name, policyUrl(id), data.description)).join("\n")}`,
      `## Posts\n\n${posts.map((post) => link(post.data.title, postUrl(post), post.data.description)).join("\n")}\n`,
    ].join("\n\n")
  );
};
