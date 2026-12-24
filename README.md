# Joopererer Portfolio

A trilingual portfolio and résumé site built with Astro and TypeScript for GitHub Pages. [Production site](https://joopererer.com/)

## Local development

Use the Node version from `.nvmrc` and the npm version from `package.json`.

```sh
npm ci
npm run dev
```

`npm run build` creates the local preview. `npm run build:production` builds the production tree in `dist-production/`. Analytics is off by default. PRs and ordinary pushes run the build and checks for both analytics modes.

- `src/` contains the pages, three-language content and metadata.
- `public/` contains approved static assets, including the public PDFs.
- `scripts/` contains build, manifest and verification tools.
- `.github/workflows/` contains read-only CI and the manually approved Pages release.

[维护指南](docs/MAINTENANCE.md) · [发布与回滚](docs/RELEASE.md) · [中文统计手册](docs/ANALYTICS.md)
