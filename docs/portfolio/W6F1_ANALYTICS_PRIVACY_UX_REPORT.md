# W6-F.1 — Analytics Privacy UX Optimization（本地实现与验收报告）

> **阶段边界**：本轮仅完成本地实现、拦截测试与截图验收。未更换统计平台、未默认开启统计、未移除主动同意门槛、未修改 10 类业务事件或采集载荷，**未推送、未合并、未正式部署**。完成后停止，等待维护者人工视觉验收。

---

## 1. 修改范围

仅修改 3 个代码/测试文件，零新增依赖、零新增发布文件：

- [src/components/Analytics.astro](../../src/components/Analytics.astro)：
  - 仅在 `enabled && page.kind !== 'privacy'` 时渲染轻量 `<aside id="analytics-banner" data-analytics-banner data-js-control hidden>`。
  - 使用既有设计令牌（`--nav`、`--line`、`--ink`、`--accent` 与 `.btn`），无遮罩层、无居中弹窗、无滚动锁定；`Refuse` / `Allow` 按钮视觉权重与尺寸完全一致；支持 EN / FR / ZH 与深浅双主题；`@media print` 自动隐藏。
  - 桌面端为紧凑单行底部条，移动端（`< 700px`）为两至三行堆叠并排等宽按钮。
  - 显示时自动为 `body` 增加 `--analytics-banner-offset` 底部留白，避免遮挡页脚、项目操作与简历下载链接。
- [public/portfolio/analytics.js](../../public/portfolio/analytics.js)：
  - 新增纯函数 `shouldShowBanner(...)`，复用现有 `portfolio-analytics-v1`（180 天有效期）、`umami.disabled`、GPC/DNT、`isPortfolioPage()` 与跨标签页 `storage` 同步。
  - 同意前绝不加载 `cloud.umami.is/script.js` 或发送任何请求；点击任一按钮后立即隐藏并同步所有打开标签页。
  - 未改动任何 10 类业务事件、白名单或采集载荷。
- [tests/analytics.test.mjs](../../tests/analytics.test.mjs)：
  - 新增 `shouldShowBanner` 单元测试，覆盖首访、关闭构建、非正式域、GPC/DNT、维护者排除、存储不可用、已有偏好与隐私页共 9 种状态。

### 三语提示文案

| 语言 | 正文 | 隐私链接 | 拒绝 | 允许 |
| --- | --- | --- | --- | --- |
| EN | Allow analytics to help me see how projects and the résumé are viewed. No ads or session recording. | Privacy | Refuse | Allow |
| FR | Autorisez la mesure d’audience pour m’aider à suivre l’intérêt pour mes projets et mon CV. Sans publicité ni enregistrement de session. | Confidentialité | Refuser | Accepter |
| ZH | 允许访问统计，帮助我了解作品与简历的关注情况。不用于广告或录屏。 | 隐私说明 | 拒绝 | 允许 |

---

## 2. 验证结果

### 类型检查与单元测试（Node `v24.21.0`）

- `npm run check`：32 个文件，**0 errors / 0 warnings / 0 hints**。
- `npm test`：**20 passed / 0 failed**（1 项仅 Unix shell 可执行的测试在 Windows 跳过）。
- `python -m unittest discover -s tests -p 'test_release_*.py'`：**7/7 OK**。

### 双模式生产构建与 119 项制品校验

- `dist-disabled`（`PUBLIC_ANALYTICS_ENABLED=false`）：**119 项**文件通过。
- `dist-enabled`（`PUBLIC_ANALYTICS_ENABLED=true`）：**119 项**文件通过。
- 两种模式仅 **45 个内容 HTML** 字节不同；以下受保护文件与五份公开 PDF 在双模式下字节数与 SHA-256 完全一致（且匹配 W4 基线）：

| 文件 | 字节数 | SHA-256 |
| --- | ---: | --- |
| `CNAME` | 14 | `99e7d1eb6df9eb8851c2823ccc84e6a851b537c6dbe4b7aac5718a1cf9a619ec` |
| `.nojekyll` | 1 | `01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b` |
| `.well-known/assetlinks.json` | 311 | `948f8c897cddcd8c69daa8a9fe71e10526c7080a53a3ce44e128076902b12235` |
| `easysave/index.html` | 6643 | `a22ec4a2f5b07f2c9d036e363a7de8e6b45aa2f3d7612be97def83c48d619335` |
| `easysave/privacy/index.html` | 13189 | `85f494937a5a5166815b015da968541397498719c79a64203ad232c0fac90cd6` |
| `resumes/CV_Jiawei_LI_Public_General_EN.pdf` | 48075 | `252530306b2282bf22669cea0643be5af77ca7e2705447c2df7ad8dbc4296ab6` |
| `resumes/CV_Jiawei_LI_Public_General_ZH.pdf` | 505473 | `9b7367b8a02588d2e40fd39d493f22dddc6ccfc4848d32c2f25bc0939629e788` |
| `resumes/CV_Jiawei_LI_Public_Mobile.pdf` | 43931 | `7657c26d425f96b29293258fec3a4506a151a0f5bc2d8acb25db374cf287b0c9` |
| `resumes/CV_Jiawei_LI_Public_Systems.pdf` | 27980 | `44fb33974691d5f94b3a8782683eba9bf6925420315f50b3f21a2a1d981f1e3e` |
| `resumes/CV_Jiawei_LI_Public_Web.pdf` | 27666 | `71df54970d7e9448fd009d43dc12bb49ad18abccd7d7c038e8c279a4b8629506` |

### Playwright 拦截浏览器验证（全部通过，零真实统计请求）

- 6 个视口/语言/主题组合（桌面 1440×900 ZH 浅/深、EN 浅、FR 浅，移动 390×844 ZH 浅/深）：
  - 首访可见提示条，点击前 **0 个** Umami 请求；
  - `Refuse` 与 `Allow` 按钮宽高完全相等（误差 ≤ 1.5px）；
  - 无横向溢出；滚动到底部时提示条不遮挡页脚隐私链接。
- 首访点击拒绝 -> 立即隐藏、0 请求、刷新不再弹出。
- 首访点击允许 -> 立即隐藏、触发被拦截的脚本与 pageview、刷新不再弹出。
- 已过期偏好重新提示；未过期偏好保持隐藏。
- GPC、DNT、`umami.disabled`、`/zh/privacy/`、`localhost` 及关闭统计构建均不显示提示条。
- 跨标签页同步：标签页 A 点击允许后标签页 B 提示条立即隐藏；标签页 B 页脚撤回后标签页 A 状态同步为 `Analytics off.`。
- 键盘操作：`Enter` 正常触发按钮；统计脚本被拦截时页面导航与浏览完全正常。

---

## 3. 实际截图

- 桌面中文浅色：[desktop-zh-light.png](w6f1-screenshots/desktop-zh-light.png)
- 桌面中文深色：[desktop-zh-dark.png](w6f1-screenshots/desktop-zh-dark.png)
- 桌面英文浅色：[desktop-en-light.png](w6f1-screenshots/desktop-en-light.png)
- 桌面法语浅色：[desktop-fr-light.png](w6f1-screenshots/desktop-fr-light.png)
- 移动中文浅色：[mobile-zh-light.png](w6f1-screenshots/mobile-zh-light.png)
- 移动中文深色：[mobile-zh-dark.png](w6f1-screenshots/mobile-zh-dark.png)

---

## 4. 下一步

等待维护者人工视觉验收。通过后，再按独立 PR、双模式 CI、更新 `PORTFOLIO_ANALYTICS_APPROVED_SHA` 与人工审批流程作为 V2.1.1 发布。
