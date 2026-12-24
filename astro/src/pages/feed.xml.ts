import type { APIRoute } from "astro";
import { getPosts, postUrl } from "../lib/content";
import { AUTHOR, SITE_URL } from "../lib/site";

const escapeXml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Atom feed of the ten latest posts. It carries summaries: figures and formulas need the page's scripts and styles. */
export const GET: APIRoute = async () => {
  const posts = (await getPosts()).slice(0, 10);
  const entries = posts.map((post) => {
    const { title, description, date, tags } = post.data;
    const url = SITE_URL + postUrl(post);
    return `<entry>
<title>${escapeXml(title)}</title>
<link href="${url}" rel="alternate" type="text/html"/>
<id>${url.replace(/\/$/, "")}</id>
<published>${date.toISOString()}</published>
<updated>${date.toISOString()}</updated>
<author><name>${AUTHOR.name}</name></author>
${tags.map((tag) => `<category term="${escapeXml(tag)}"/>`).join("")}
<summary>${escapeXml(description)}</summary>
</entry>`;
  });
  return new Response(`<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
<title>${AUTHOR.name}</title>
<link href="${SITE_URL}/feed.xml" rel="self" type="application/atom+xml"/>
<link href="${SITE_URL}/" rel="alternate" type="text/html"/>
<id>${SITE_URL}/feed.xml</id>
<updated>${posts[0].data.date.toISOString()}</updated>
${entries.join("\n")}
</feed>
`);
};
