import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import rehypeExternalLinks from "rehype-external-links";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { jekyllSyntax } from "./src/lib/jekyll.mjs";
import { readPostIndex } from "./src/lib/posts.mjs";

export default defineConfig({
  site: "https://khanhthanhdev.github.io",
  // Not "always": the dev server would then answer 404 for the files under /assets/, whose route has no extension.
  trailingSlash: "ignore",
  redirects: { "/publications/": "/works/#research", "/projects/": "/works/#projects" },
  markdown: {
    syntaxHighlight: { type: "shiki", excludeLangs: ["math", "mermaid"] },
    shikiConfig: { theme: "github-light" },
    processor: unified({
      // The posts write inline and display math as $$...$$, so a single $ stays a dollar sign.
      remarkPlugins: [
        [jekyllSyntax, { posts: readPostIndex("../_posts") }],
        [remarkMath, { singleDollarTextMath: false }],
      ],
      rehypePlugins: [rehypeKatex, [rehypeExternalLinks, { target: "_blank", rel: ["external", "nofollow", "noopener"] }]],
    }),
  },
  // Content, images and stylesheets are shared with the Jekyll site one level up.
  vite: {
    server: { fs: { allow: [".."] } },
    // _sass/_typography.scss has an invalid selector that Vite's default CSS minifier rejects.
    build: { cssMinify: "esbuild" },
  },
});
