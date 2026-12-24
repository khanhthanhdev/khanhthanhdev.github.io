import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import test from "node:test";

function textContent(html) {
  return html
    .replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

test("homepage is server-rendered with an H1 and substantial readable content", async () => {
  const homepage = await readFile(new URL("../astro/dist/index.html", import.meta.url), "utf8");
  const readableContent = textContent(homepage);

  assert.match(homepage, /<h1\b[^>]*>[\s\S]*?Tran[\s\S]*?Khanh[\s\S]*?Thanh[\s\S]*?<\/h1>/i);
  assert.ok(readableContent.length > 500);
  assert.match(readableContent, /Work and interests/);
});

test("rendered 404 points agents to recovery resources without redirecting", async () => {
  const notFoundPage = await readFile(new URL("../astro/dist/404.html", import.meta.url), "utf8");

  assert.doesNotMatch(notFoundPage, /http-equiv="refresh"/i);
  assert.match(notFoundPage, /sitemap\.xml/);
  assert.match(notFoundPage, /llms\.txt/);
});

test("main pages load only their own scripts and offer search", async () => {
  for (const route of ["index.html", "works/index.html", "cv/index.html", "blog/index.html"]) {
    const html = await readFile(new URL(`../astro/dist/${route}`, import.meta.url), "utf8");
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((match) => match[1]);

    assert.ok(!scripts.some((src) => /mermaid|^(https?:)?\/\//.test(src)), route);
    assert.match(html, /id="search-toggle"/, route);
  }
});

test("project and policy pages mark works as current in the menu", async () => {
  for (const route of ["projects/infi/index.html", "works/robot-policy/index.html"]) {
    const html = await readFile(new URL(`../astro/dist/${route}`, import.meta.url), "utf8");
    assert.match(html, /<a class="nav-link" href="\/works\/" aria-current="page"/, route);
  }
});

test("search and the agent index list every post, project and policy page", async () => {
  const [search, llms, sitemap] = await Promise.all(
    ["search.json", "llms.txt", "sitemap.xml"].map((path) => readFile(new URL(`../astro/dist/${path}`, import.meta.url), "utf8"))
  );
  const pages = [
    ...sitemap.matchAll(/<loc>https:\/\/khanhthanhdev\.github\.io(\/(?:blog\/\d{4}|projects|works\/robot-policy)\/[^/<]+\/)<\/loc>/g),
  ].map(([, path]) => path);
  const found = new Set(JSON.parse(search).map(({ url }) => url));

  assert.ok(pages.length > 40, `${pages.length} pages`);
  for (const page of pages) {
    assert.ok(found.has(page), `search: ${page}`);
    assert.ok(llms.includes(`(https://khanhthanhdev.github.io${page})`), `llms.txt: ${page}`);
  }
});

test("local links, scripts, styles and images on every page exist, also as absolute URLs", async () => {
  const dist = new URL("../astro/dist/", import.meta.url);
  const files = new Set((await readdir(dist, { recursive: true })).map((path) => `/${path}`));

  for (const file of [...files].filter((path) => path.endsWith(".html") && path !== "/404.html")) {
    const html = await readFile(new URL(`.${file}`, dist), "utf8");
    for (const [, target] of html.matchAll(/\s(?:href|src|poster|content)="(?:https:\/\/khanhthanhdev\.github\.io)?(\/(?!\/)[^"#?]*)/gi)) {
      const path = decodeURIComponent(target);
      assert.ok(files.has(path.endsWith("/") ? `${path}index.html` : path), `${file} links to ${target}`);
    }
  }
});

test("production output excludes template samples and development files", async () => {
  for (const path of [
    "books",
    "teachings",
    "AGENTS.md",
    "sophia_website.md",
    "droid-wiki",
    "test",
    "assets/rendercv",
    "assets/video/tutorial_al_folio.mp4",
    "assets/plotly",
    "assets/js/tikzjax.min.js",
    "assets/js/distillpub",
    "assets/interactive",
    "assets/jupyter",
    "assets/libs/bootstrap-table",
    "assets/libs/imagesloaded",
    "assets/libs/masonry",
    "assets/libs/mathjax",
    "assets/libs/mdb",
    "assets/libs/polyfill",
    "assets/css/bootstrap.min.css.map",
  ]) {
    await assert.rejects(access(new URL(`../astro/dist/${path}`, import.meta.url)), { code: "ENOENT" }, path);
  }
});

test("removed interactive articles are absent from the blog and discovery indexes", async () => {
  const articles = ["interactive-gradient-descent", "interactive-ml-article-system", "mnist-image-classification"];
  for (const article of articles) {
    await assert.rejects(access(new URL(`../astro/dist/blog/2026/${article}/index.html`, import.meta.url)), { code: "ENOENT" });
  }
  for (const path of ["blog/index.html", "search.json", "sitemap.xml"]) {
    const content = await readFile(new URL(`../astro/dist/${path}`, import.meta.url), "utf8");
    for (const article of articles) assert.ok(!content.includes(article), `${path}: ${article}`);
  }
});
