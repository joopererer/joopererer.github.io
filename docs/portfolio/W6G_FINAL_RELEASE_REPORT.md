# W6-G — Portfolio V2.1.1 最终生产验收与版本归档报告

> **W6 阶段状态：COMPLETE**。本轮仅完成最终生产回归、归档、文档更新与版本发布（Tag + Release），未新增功能、未重新部署、未修改 DNS/Pages Source/HTTPS/EasySave。

---

## 1. 最终发布信息

| 项目 | 实际值 |
| --- | --- |
| 正式版本 Tag | [`v2.1.1`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.1.1)（annotated，指向生产源码提交） |
| 生产源码 Commit SHA | `f450b7bae8f627b7314fbfdcd45554b45ab6b431` |
| GitHub Actions Run | [`51881564157`](https://github.com/joopererer/joopererer.github.io/actions/runs/51881564157)（`completed / success`） |
| Production Deployment ID | `8854208040`（`state: success`，完成于 `2026-12-26T02:10:47Z`） |
| 人工审批记录 | `joopererer` — `approved`（环境 `github-pages`） |
| Artifact `github-pages` | ID `17885389379`（`5,334,922` 字节） |
| Artifact `pages-release-evidence` | ID `17885743699`（`6,614` 字节） |
| GitHub Release 资产（V2.1.1） | `artifact.zip`（Asset ID `943968193`，仅含 119 项已公开站点文件） |
| GitHub Release 资产（V2.0.0 回滚） | [`v2.0.0`](https://github.com/joopererer/joopererer.github.io/releases/tag/v2.0.0)（Asset ID `943782870`，仅含 115 项已公开站点文件） |

### 归档完整性（SHA-256）

- 本地长期归档目录：`D:\dev-cache\portfolio-v21-archive\run-51881564157\`（含 `artifact.zip`、`artifact.tar`、`SHA256SUMS.json`、`release.json`、`deployment.json`、`approvals.json`）
- `artifact.zip`：`4e231f7fc2542664b64f45e099074db4f792bd6d408985f3df3910c02b7ade14`
- `artifact.tar`：`31c4fe6270d8580d5e643aa3e001bf32890fc48753f0e4ada61efa1a8adb7ee1`
- `SHA256SUMS.json`：`29c71081b2ef8eb51a1e45cb1b9e77f179373eb7a0023b3f188905755388bde7`
- 独立校验结果：**119/119 项**通过

---

## 2. 人工验收与 Umami 生产事件验证

- **人工最终验收**：**6/6 PASS**。
- **Umami 生产后台实测事件**：已确认收到 4 类真实业务事件，各 **1 次**：
  - `project_view`
  - `resume_view`
  - `cv_download`
  - `contact_click`
- 自动化测试全程使用本地请求拦截，未向生产 Umami 发送虚假事件。

---

## 3. 线上生产回归结果

- **45 条内容路由**：全部返回 HTTP `200`，字节与 `SHA256SUMS.json` 完全一致；全部含 `data-analytics-enabled="true"`；非隐私页全部含 `data-analytics-banner`，3 个隐私页均不含提示条。
- **`/portfolio/analytics.js`**：HTTP `200`（`12,265` 字节），SHA-256 与清单一致。
- **5 项受保护文件**（均 HTTP `200` 且匹配基线字节与 SHA-256）：
  - `CNAME`（14B）
  - `.nojekyll`（1B）
  - `.well-known/assetlinks.json`（311B，`application/json; charset=utf-8`）
  - `easysave/index.html`（6,643B）
  - `easysave/privacy/index.html`（13,189B）
- **5 份公开 PDF**（均 HTTP `200` 且匹配基线字节与 SHA-256）：`General_EN`、`General_ZH`、`Mobile`、`Systems`、`Web`。
- **`https://www.joopererer.com/`**：返回 HTTP `301` 重定向至 `https://joopererer.com/`。
- **既有提示条与交互验收**：沿用 W6-F.1/F.2 已通过的 10 组视口/语言/主题/缩放（含 320px 法语、横屏 `844×390`、200% 缩放）及跨标签页同步、撤回、键盘 `Tab`/`Enter` 测试。

---

## 4. 已知限制与待确认事项

1. **真机验收**：Android Chrome 与 iOS Safari 实机验收结果仍按实际情况记录为待维护者补充，未虚报通过。
2. **外部子域名观察**：只读检查 `https://openpick.joopererer.com/` 时返回 SSL 证书过期（`CERTIFICATE_VERIFY_FAILED: certificate has expired`）；该子域名独立于 `joopererer.github.io` 且本次发布未修改任何 DNS/HTTPS 配置，建议维护者单独核查其证书续期。
3. **Umami 中文 Dashboard**：部分缺少真实事件的组件留待后续按实际数据补齐。
4. **`v2.1.0` Tag**：仓库未创建 `v2.1.0` Tag（仅保留 `v2.0.0` 与 `v2.1.1`），V2.1.0 历史部署信息（Run `51877955919` / Deployment `8853812396`）已完整记录于 `CHANGELOG.md`。

---

## 5. 日常维护与回滚入口

- 统计开关与后台维护：[docs/ANALYTICS.md](../ANALYTICS.md)
- 日常发布与回滚流程：[docs/RELEASE.md](../RELEASE.md)
- 站点维护手册：[docs/MAINTENANCE.md](../MAINTENANCE.md)
- 快速关闭统计：手动运行 `portfolio-release.yml`（`deploy=true`, `analytics_enabled=false`）并人工审批部署关闭版。
- 快速回滚至 V2.0.0：手动运行 `portfolio-release.yml`（`restore_v20=true`, `restore_archive_asset_id=943782870`, `deploy=true`, `analytics_enabled=false`）并人工审批。
