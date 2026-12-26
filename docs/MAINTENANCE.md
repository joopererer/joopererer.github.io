# Portfolio 维护指南

日常从最新 `origin/master` 建短期分支，使用仓库锁定的 Node 与 npm 安装依赖并启动本站。PR 和普通推送会对 Analytics 开关两种配置运行测试和生产构建。生产发布另走手动流程。[发布与回滚](RELEASE.md)

| 修改项 | 维护入口 |
| --- | --- |
| 项目身份、主页精选及 CTA | `src/content/project-facts.json`。保留现有 `slug`，它同时用作 URL 和统计项目 ID。新增或调整链接时复核它属于官网、GitHub 或商店。 |
| 三语项目文案 | `src/content/project-copy.{en,fr,zh}.json`。同一项目的三语条目使用同一 slug。 |
| 截图、海报和演示视频 | 将获准公开的文件放入 `public/images/` 或 `public/media/`，同步更新 `src/content/public-assets.json` 与 `media.json`、`media-copy.json`。核对授权、替代文字和版本说明，复验所列文件的字节数和 SHA-256。 |
| 简历 | 在线内容位于 `src/content/resumes.json`。公开 PDF 位于 `public/resumes/`。更替时更新公开资产清单的字节数和 SHA-256，保留五个现有 CV ID。预览和下载共用所选 PDF，文件哈希派生统计版本。 |
| 全站文案、隐私和路由 | `src/i18n/`。三语隐私说明共用 `privacy-copy.ts` 的结构。新增路由通过 `static-paths.ts` 进入 sitemap 和制品清单。 |

发布检查会对比 `scripts/legacy-baseline.json`，覆盖 CNAME、.nojekyll、App Links JSON 与 EasySave 两份 HTML 的原字节。UniSearch 隐私和 OpenPick 属于独立服务。如需改变兼容性文件，先单独审查对应生产入口和基线。

提交前检查工作树和公开文件范围。预览产物、发布归档、屏幕截图测试输出、私人素材和凭证留在 Git 之外。统计字段、账户设置与启用门槛见 [中文统计手册](ANALYTICS.md)。


## W6-G 更新（Portfolio V2.1.1）

- 生产版本已升级至 `v2.1.1`（`f450b7bae8f627b7314fbfdcd45554b45ab6b431`，Run `51881564157`，Deployment `8854208040`）。
- 首访统计提示条复用 `portfolio-analytics-v1`（180 天有效期）、DNT/GPC、`umami.disabled` 与跨标签页同步；未同意前零统计请求。
- V2.0.0 与 V2.1.1 公开归档均已长期保存于 GitHub Releases（Asset ID `943782870` 与 `943968193`）。
- W6 阶段状态：**COMPLETE**。
