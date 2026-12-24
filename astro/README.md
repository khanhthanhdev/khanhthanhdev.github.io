# Astro site

The site, built with [Astro](https://astro.build). `.github/workflows/deploy.yml` publishes `dist/` when `main` changes.

```bash
npm ci
npm run dev               # live preview
npm run build             # writes dist/
npm run build -- --force  # needed after editing src/lib/jekyll.mjs, because rendered Markdown is cached
```

Posts, projects, policies, publications, images and theme styles are read from the folders one level up, which the old Jekyll site also uses. `npm run test:agentic` in the root checks the built site.

`src/lib/jekyll.mjs` converts the Liquid and kramdown syntax in that content: `post_url`, `relative_url`, the `figure` and series includes, `raw`, `{: .class }` above a block, `{#id}` on headings and `markdown="1"`. Any other Liquid stops the build, and so does a `post_url` to a post that is not published. Series titles live in `src/lib/series.mjs`; until the Jekyll site is gone, change them in `_includes/*-series.liquid` too.
