import type { APIRoute } from "astro";
import { getPolicies, getPosts, getProjects, policyUrl, postUrl, projectUrl } from "../lib/content";
import { NAV, SOCIAL_LINKS } from "../lib/site";

export interface SearchEntry {
  title: string;
  url: string;
  section: string;
  description?: string;
  tags?: string;
}

/** Everything the search dialog can find; the browser fetches it when the dialog first opens. */
export const GET: APIRoute = async () => {
  const entries: SearchEntry[] = [
    ...NAV.map(({ label, href }) => ({ title: label, url: href, section: "Page" })),
    { title: "blog", url: "/blog/", section: "Page" },
    ...(await getPosts()).map((post) => ({
      title: post.data.title,
      url: postUrl(post),
      section: "Post",
      description: post.data.description,
      tags: [...post.data.tags, ...post.data.categories].join(" "),
    })),
    ...(await getProjects()).map(({ id, data }) => ({
      title: data.title,
      url: projectUrl(id),
      section: "Project",
      description: data.description,
      tags: data.tags.join(" "),
    })),
    ...(await getPolicies()).map(({ id, data }) => ({
      title: `${data.model_name}: ${data.full_name}`,
      url: policyUrl(id),
      section: "Robot policy",
      description: data.description,
    })),
    ...SOCIAL_LINKS.map(({ label, href }) => ({ title: label, url: href, section: "Contact" })),
  ];
  return Response.json(entries);
};
