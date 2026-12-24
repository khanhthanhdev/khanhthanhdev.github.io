# khanhthanhdev.github.io

Source of [khanhthanhdev.github.io](https://khanhthanhdev.github.io/), the academic site of Tran Khanh Thanh. It is built with [Astro](https://astro.build) and published to the `gh-pages` branch when `main` changes.

## Where to edit

| To change              | Edit                                                                  |
| ---------------------- | --------------------------------------------------------------------- |
| Blog posts             | `_posts/YYYY-MM-DD-slug.md`                                           |
| Projects               | `_projects/`                                                          |
| Robot policy explorer  | `_robot_policies/`, with diagrams in `_includes/robot-policy/`        |
| Publications           | `_bibliography/papers.bib`                                            |
| Homepage text          | `_pages/about.md`                                                     |
| CV                     | `assets/json/resume.json`; the PDF link is in `_pages/cv.md`          |
| Series titles          | `astro/src/lib/series.mjs`                                            |
| Pages, layout, styles  | `astro/src/` and `_sass/`                                             |
| Images, video, scripts | `assets/`; only the files a page uses are published, at the same path |

## Run it

```bash
npm ci && npm ci --prefix astro
npm run dev --prefix astro                              # live preview
npm run build --prefix astro && npm run test:agentic    # build, then check the built site
```

The design started from the [al-folio](https://github.com/alshedivat/al-folio) theme, under the MIT [license](LICENSE).
