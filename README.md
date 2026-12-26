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


## 当前线上版本：Portfolio V2.1.1

- 源码提交：`f450b7bae8f627b7314fbfdcd45554b45ab6b431`（Tag [`v2.1.1`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.1.1)）
- 生产 Run / Deployment：`51881564157` / `8854208040`
- 统计模式：Umami Cloud（欧盟法兰克福），**默认关闭 + 非阻塞式首访提示条 + 主动同意**，支持页脚随时撤回。
- 最终验收报告：[docs/portfolio/W6G_FINAL_RELEASE_REPORT.md](docs/portfolio/W6G_FINAL_RELEASE_REPORT.md)
