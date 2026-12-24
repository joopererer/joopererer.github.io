# W6-A Portfolio V2.1 Analytics 基础接入

## 分支与范围

2026-12-24 只读核对远程。默认分支 `master` 仍在发布工作流提交 `e5484169269d6be570a676e27b0bbcaa3e6647dc`。W5 的签收和交接已完成，源码与工作流统一方案尚未实施。当前稳定并已部署的源码是 `feat/portfolio-v2` 的 `aea4593ed1b1b08541405abc41013be419abfcc7`。本地从该提交建立 `feat/portfolio-analytics` 独立分支及工作树，保留原有工作树和发布流程。

核对了 V2 工作树中留存的 W5 交接、W4 签收和 W3-C 发布与回滚手册，以及 PR 工作流、Astro 公共布局、三语路由、项目数据和简历下载组件。Analytics 从 `BaseLayout.astro` 中挂载，需有内容页面的 canonical 才渲染。EasySave 的 HTML 与关联文件继续通过独立静态复制进入制品。[开发计划](../../DEVELOPMENT_PLAN.md) · [路由](../../src/i18n/routes.ts) · [项目数据](../../src/content/project-facts.json) · [简历组件](../../src/components/ResumePage.astro)

## 实现与隐私

- 独立 Astro 组件提供三语页脚设置。统一客户端在 Astro 生产构建、`PUBLIC_ANALYTICS_ENABLED=true`、正式 HTTPS 裸域、规范内容路径和访客主动同意都满足时，异步加载用户提供的 Cloud 脚本。拒绝、撤回、存储异常、同意过期、维护者排除、GPC、DNT 和 WebDriver 均不触发上传。
- 关闭 Umami 自动跟踪，由客户端每个文档最多手动提交一次页面浏览。发送钩子再次检查同意与排除，拦截其余事件类型，并限制传出字段。页面 URL 只发送规范路径，来源只发送外部 origin。没有搜索词、邮箱、URL 查询参数或 hash 字段，也没有业务事件、会话标识、录屏或公开访问计数。
- 已核对 CNIL 官方受众测量要求、Umami 条款、DPA、子处理方和 Cloud 地区说明。只读核验了实际公开跟踪脚本及其 Cloud 收集地址。客户账户的地区、订阅、保留、分享、网站配置和已接受的条款无法通过跟踪代码确认。本轮采用同意模式，生产开关保持关闭。账号核验和独立三语隐私说明列在启用前清单。[CNIL 要求](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience) · [Umami 条款](https://umami.is/terms) · [DPA](https://umami.is/dpa) · [Cloud 地区说明](https://docs.umami.is/docs/cloud/faq)
- 官方 Hobby 定价含 Boards 和事件属性。官方版本有简体中文，Event properties Board 组件支持一个事件的一项属性分布。多个自定义属性交叉分析或按属性做跨时间并列比较未在该组件中验证，交接采用 Events 属性报表与筛选。当前未创建账号报表或分享链接。[Hobby 定价](https://umami.is/pricing) · [v3.5.1 发布说明](https://github.com/umami-software/umami/releases/tag/v3.5.1) · [Events 属性报表](https://docs.umami.is/docs/event-data)

## 验证

| 项目 | 实际结果 |
| --- | --- |
| 类型与单元测试 | 固定 Node 24.19.0、npm 11.17.0。Astro 检查 28 个文件，0 错误、0 警告、0 提示。15 项单元测试通过，含同意格式和期限、载荷字段与来源净化。 |
| 默认关闭及预览 | 默认生产构建和显式给预览设置 `PUBLIC_ANALYTICS_ENABLED=true` 的构建，三语及 EasySave 均无统计标记或请求。 |
| 启用版浏览器回归 | Chromium 三语验证同意、拒绝及撤回、跨标签页同步、同一文档最多一条页面浏览、语言跳转只计最终页面、载荷净化。WebDriver、localhost、www、维护者排除、GPC、DNT 和存储异常均无跟踪请求。 |
| 统计故障降级 | 脚本被拦截、收集端离线及 HTTP 503 三种情形下，截图图库、三语项目导航和简历下载通过。 |
| 生产制品与保护文件 | 预览和两种生产配置均通过 116 项公开制品校验。默认关闭的最终产物中，原有 115 项文件均匹配 W4 冻结清单的 SHA-256，仅新增站内统计客户端脚本。校验器以迁移前基线对比 `CNAME`、`.nojekyll`、`.well-known/assetlinks.json` 和两份 EasySave HTML 的字节数及 SHA-256。生产启用版只在 42 个作品集页面渲染设置，404 及旧页无注入。 |
| 路由与 SEO | 预览和发布集成测试通过。覆盖三语内容、静态文件、保护入口、canonical、hreflang、sitemap、robots 和索引模式。 |
| 既有网站功能 | 本地预览按 4 个桌面及移动视口、2 种主题、42 条内容路由验证，共 336 次页面检查。系统语言识别、无 JS 三语导航、主题、项目筛选、键盘与触摸图库、视频和五份 PDF 下载哈希均通过。 |

浏览器测试使用下载到本地的官方 Cloud tracker 副本，SHA-256 为 `ecbd9e7fc3deedc225125d237c7cc43835341313ab8b4d79435f66bba35b37c0`。页面与 Cloud 脚本均由 Playwright 路由提供，收集请求全部由 mock 响应，其余外部请求由测试拦截，没有写入正式统计。[浏览器测试](../../tests/analytics_browser.py) · [单元测试](../../tests/analytics.test.mjs)

## 交付与后续

[统计维护手册](../ANALYTICS.md)包含启用和关停、维护者排除、隐私核对、私有简体中文 Dashboard 的八类报表配置，以及 W6-B 自定义事件方案。独立三语隐私说明和账户内配置留待后续实施或人工核对。

本轮只完成本地接入。未改动远程分支、发布工作流、Pages 或 DNS 设置，也未部署新版或操作独立站点。等待人工验收。
