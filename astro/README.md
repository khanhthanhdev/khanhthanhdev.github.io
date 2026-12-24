# Astro prototype

Rebuilds the homepage, `/works/` and one interactive post in [Astro](https://astro.build), to compare with the Jekyll site. It is not deployed.

```bash
npm ci
npm run dev               # live preview
npm run build             # writes dist/
ALL_POSTS=1 npm run build # renders every post, to time a full blog build
```

Posts, projects, policies, publications, images and theme styles are read from the Jekyll folders one level up, so nothing is duplicated. Links to pages that are not rebuilt open the live site.

Every post uses Liquid tags. The prototype only handles `relative_url` inside HTML; `include`, `post_url` and `raw` tags still need converting, so an `ALL_POSTS=1` build is for timing, not for publishing.
