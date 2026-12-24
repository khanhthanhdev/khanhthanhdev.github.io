# Astro site

The [Astro](https://astro.build) version of the site, built next to the Jekyll one until it replaces it. It is not deployed.

```bash
npm ci
npm run dev               # live preview
npm run build             # writes dist/
npm run build -- --force  # needed after editing src/lib/jekyll.mjs, because rendered Markdown is cached
```

Posts, projects, policies, publications, images and theme styles are read from the Jekyll folders one level up, so nothing is duplicated.

`src/lib/jekyll.mjs` converts the Liquid and kramdown syntax in that content: `post_url`, `relative_url`, the `figure` and series includes, `raw`, `{: .class }` above a block, `{#id}` on headings and `markdown="1"`. Any other Liquid stops the build, and so does a `post_url` to a post that is not published. Series titles live in `src/lib/series.mjs`; until the Jekyll site is gone, change them in `_includes/*-series.liquid` too.

## Before it replaces Jekyll

- `.github/workflows/deploy.yml` has to build `astro/dist` instead of `_site`.
- `test/*.test.mjs` read `_site` and check for Jekyll's scripts.
- `wrangler.jsonc` serves `_site`.
