# Agent Guidelines

The academic site of Tran Khanh Thanh, built with Astro from `astro/` and deployed to GitHub Pages when `main` changes. [README.md](README.md) says where content lives, and [astro/README.md](astro/README.md) how the build reads it.

## Commands

```bash
npm ci && npm ci --prefix astro # in an orb, .agents/setup has already done this
npm run dev --prefix astro      # live preview
npm run build --prefix astro    # writes astro/dist
npm run test:agentic            # reads astro/dist, so build first
npx prettier . --check
```

## Before every commit

1. `npx prettier . --write`
2. `npm run build --prefix astro && npm run test:agentic`
3. For visual changes, check the pages in `npm run dev --prefix astro`.

## Git

Commit message format and Git practices are in [.github/GIT_WORKFLOW.md](.github/GIT_WORKFLOW.md).
