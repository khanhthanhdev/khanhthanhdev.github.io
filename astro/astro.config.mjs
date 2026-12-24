import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import rehypeExternalLinks from "rehype-external-links";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { resolveRelativeUrls } from "./src/lib/liquid.mjs";

export default defineConfig({
  site: "https://khanhthanhdev.github.io",
  trailingSlash: "always",
  redirects: { "/publications/": "/works/#research" },
  markdown: {
    processor: unified({
      // The posts write inline and display math as $$...$$, so a single $ stays a dollar sign.
      remarkPlugins: [resolveRelativeUrls, [remarkMath, { singleDollarTextMath: false }]],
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
