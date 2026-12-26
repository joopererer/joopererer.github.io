# W6-F — Analytics 统计模式与隐私体验优化评估报告

> **阶段边界说明**：本报告仅进行只读合规/技术调查与本地界面设计。未修改生产统计代码或开关，未移除同意门槛，未推送、未合并、未重新部署。完成后停止，等待维护者选择实施方案。

---

## 1. 官方资料与证据链接

- **法国 CNIL 访问统计同意豁免指南**：[Cookies : solutions pour les outils de mesure d’audience](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience)
- **法国 CNIL 访问统计自评工具（2025 年 7 月）**：[Outil d’auto-évaluation — mesure d’audience exemptée de consentement (PDF)](https://www.cnil.fr/sites/default/files/2025-07/outil_d_auto-evaluation_mesure_d_audience.pdf)
- **Umami Cloud 隐私政策**：[https://umami.is/privacy](https://umami.is/privacy)
- **Umami 服务条款**：[https://umami.is/terms](https://umami.is/terms)
- **Umami 数据处理协议（DPA）**：[https://umami.is/dpa](https://umami.is/dpa)
- **Umami 子处理方清单**：[https://umami.is/subprocessors](https://umami.is/subprocessors)
- **Umami Cloud FAQ**：[https://docs.umami.is/docs/cloud/faq](https://docs.umami.is/docs/cloud/faq)
- **Umami 跟踪配置 / 排除自身访问**：[Tracker configuration](https://docs.umami.is/docs/tracker-configuration) · [Exclude my own visits](https://docs.umami.is/docs/exclude-my-own-visits)

---

## 2. 当前实际采集行为分析

基于仓库现有源码 [public/portfolio/analytics.js](../../public/portfolio/analytics.js) 与 [src/components/Analytics.astro](../../src/components/Analytics.astro)：

- **触发前提（默认关闭，严格主动同意）**：
  - 仅在 `analytics_enabled=true` 构建、位于正式源 `https://joopererer.com`、非 WebDriver、非隐私政策页、页面可见且非预渲染时生效。
  - 强制尊重 `navigator.globalPrivacyControl !== true`、`navigator.doNotTrack`、`localStorage['umami.disabled']`。
  - 必须存在未过期的 `localStorage['portfolio-analytics-v1'] = { choice: 'allow', expires }`（TTL 180 天）才会动态注入 `https://cloud.umami.is/script.js`。
- **脚本安全配置**：
  - `autoTrack: 'false'`、`excludeSearch: 'true'`、`excludeHash: 'true'`、`doNotTrack: 'true'`、`fetchCredentials: 'omit'`、`referrerPolicy: 'no-referrer'`。
  - 所有上报均经过 `portfolioAnalyticsBeforeSend` 白名单过滤，拒绝未通过 `WeakSet` 登记的事件与身份识别请求。
- **实际发送载荷（`pageviewPayload`）**：
  - `website`: `c48056b0-210d-45d0-b5be-f532ac6533f2`
  - `hostname`: `joopererer.com`
  - `url`: 规范路径（不含查询参数和 hash）
  - `referrer`: 仅外部来源 `origin`（不含路径/参数）
  - `language`: 经正则校验的浏览器语言（可选）
  - `screen`: `WxH` 屏幕尺寸（可选）
- **传输层与服务端处理（Umami Cloud）**：
  - 浏览器向 `cloud.umami.is`（脚本）与 `gateway.umami.is/api/send`（上报）发起请求，HTTP 层仍暴露访客 **IP 地址**与 **User-Agent**。
  - Umami 官方文档说明其不设置跟踪 Cookie、不在分析表中持久化原始 IP，而是将 `websiteId + IP + User-Agent + 周期性轮换 salt`（Cloud 默认按月轮换）哈希为会话 ID，并用 IP 推导近似地区（国家/省市）。
  - **重要限制**：Umami Cloud Hobby 账户无法自行调整 `SALT_ROTATION`（仅自托管支持环境变量调整）；边缘节点、安全防护、运行日志及备份的 IP 处理周期需以 Umami 服务条款与 DPA 为准。

---

## 3. CNIL 免同意条件逐项核对表

依据 CNIL 2025 年 7 月发布的自评工具（替代旧版公开白名单），**仅凭“无 Cookie”“GDPR compliant”或“欧盟存储区域”不能认定符合豁免条件**。逐项核对如下：

| CNIL 核心条件 | 当前 Portfolio + Umami Cloud Hobby 状态 | 结论 |
| --- | --- | --- |
| 1. 仅限站点本身的纯粹受众测量（性能、导航/可用性统计） | 基础 Pageview 接近；但 `project_store_click`、`cv_download`、`contact_click` 等带有转化/意图评估特征 | ⚠️ 需拆分评估 |
| 2. 严格作为数据处理者（GDPR Art. 28 DPA），不将数据用于自身目的 | Umami 提供 DPA，但需维护者留存对应版本及子处理方记录 | ⚠️ 部分满足 |
| 3. 无跨站跟踪、不与其他数据集关联 | 本站无跨站 ID，不调用 `umami.identify()`，不传个人账号/邮箱 | ✅ 技术侧满足 |
| 4. 仅产生严格匿名统计，IP 截断/强匿名化，防重识别 | Umami Cloud 不落盘原始 IP，但使用 `IP + UA + 月度轮换 salt` 哈希；且 Cloud 用户**不能**自定义缩短轮换周期，边缘/安全日志 IP 保留未见公开 CNIL 专项说明 | ❌ **证据缺口** |
| 5. 存储/追踪周期受限（追踪器 ≤ 13 个月，原始数据 ≤ 25 个月） | 无 Cookie，Hobby 分析数据保留 6 个月 | ✅ 满足 |
| 6. 透明告知 + 简便的随时退出（opt-out）机制 | 已有三语 `/privacy/` 说明与页脚设置入口，可随时撤回 | ✅ 满足 |
| 7. **可证明性（Accountability）**：具备供应商完成的 CNIL 自评表与合规配置指南 | Umami **未发布**针对 Umami Cloud Hobby 的官方签署版 CNIL 2025 年 7 月自评表或豁免证明材料 | ❌ **关键证据缺口** |

**合规结论**：在缺少 Umami 官方 CNIL 2025 自评材料及边缘日志/盐轮换周期书面确认的情况下，**无法充分证明方案 C（默认启用免同意）在法国 CNIL 口径下完全合规**。

---

## 4. 基础统计及专项事件分类结论

| 统计项 | 若采用严格合规标准能否免事先同意 | 建议处理方式 |
| --- | --- | --- |
| 基础页面浏览（`url` 规范路径 + `referrer` origin） | **有条件可能**（需先补齐 CNIL 自评证据与强匿名化证明） | 方案 B 下须主动同意；未来若迁移至已通过 CNIL 自评的自托管方案可考虑豁免 |
| 项目详情浏览（`project_view`） | **有条件可能**（本质与页面路径重复） | 与页面浏览合并考量；方案 B 下须主动同意 |
| 在线简历浏览（`resume_view`） | **有条件可能**（本质与 `/resume/` 路径重复） | 同上 |
| PDF 预览及下载点击（`cv_preview` / `cv_download`） | **不建议豁免**（属用户文档交互行为统计） | **须主动同意** |
| GitHub / 官网 / 应用商店跳转（`project_*_click`） | **不建议豁免**（属外链/渠道跳转追踪） | **须主动同意** |
| 图库打开及视频播放（`gallery_open` / `demo_play`） | **不建议豁免**（属细粒度交互行为） | **须主动同意** |
| 联系方式点击（`contact_click`） | **不建议豁免**（虽不传联系方式，仍属转化意图事件） | **须主动同意** |
| 浏览器、设备、来源及近似地区（`language` / `screen` / `referrer` / IP 推导地区） | **风险较高**（组合维度可能提高指纹唯一性与重识别风险） | 若未来探索豁免模式，应移除或粗粒度化 `screen` 与 `language`；方案 B 下保持现有白名单校验 |

---

## 5. 三种实施方案对比

| 维度 | A. 保持现状（页脚默认关闭） | **B. 优化主动同意体验（推荐）** | C. 默认启用（豁免/混合模式） |
| --- | --- | --- | --- |
| 合规确定性 | 最高（严格 opt-in） | **最高（严格 opt-in）** | 低（缺乏 Umami Cloud CNIL 自评证据） |
| 访客发现率 / 统计覆盖率 | 低（入口深藏页脚） | **显著提升**（首访清晰可见，非阻塞） | 最高（默认开启） |
| 对阅读体验的干扰 | 零 | 低（底部轻提示条，不遮挡主内容、不弹窗） | 低（仅页脚开关） |
| 开发与回归成本 | 零 | 低（仅前端 UI + 偏好状态测试） | 高（需法律/合规举证、裁剪字段、拆双管道） |
| 是否需更换统计服务 | 否 | 否 | 可能需自托管或更换出具 CNIL 自评的方案 |

---

## 6. 推荐方案及其限制

### 推荐：**方案 B — 优化主动同意体验（非阻塞式底部提示条）**

选择原因：
1. 在 Umami Cloud Hobby 缺乏官方 CNIL 2025 自评材料、且无法自行配置 `SALT_ROTATION` 的前提下，**强行默认启用（方案 C）存在合规举证缺口**。
2. 方案 B 完整保留当前经过 W6-A/B/C 验证的严格主动同意门槛、10 类业务事件白名单与 DNT/GPC 尊重机制。
3. 将首访选择入口从页脚提升至轻量底部提示条，**同意与拒绝按钮视觉权重完全一致**，可显著改善覆盖率，同时绝不打扰已作出选择的用户。

主要限制：
- 仍依赖访客主动点击“同意”，覆盖率低于默认开启，且仅统计愿意授权的访客（存在轻量样本偏差）。
- 已知技术事实：方案 B 不会采集任何拒绝、忽略或开启 GPC/DNT 的访客。

> **备选长期路径**：若后续非常希望采用方案 C（免同意基础统计），建议先评估：(a) 向 Umami 官方索取 2025 年 7 月 CNIL 自评表；或 (b) 迁移至自托管统计并按 CNIL 要求配置短周期盐轮换与 IP 截断，且仅对基础页面浏览开启免同意、专项交互事件仍走主动同意。

---

## 7. 三语界面设计（方案 B：非阻塞式提示原型）

### 交互与视觉原则

- **非阻塞**：固定于视口底部（`position: sticky` 或轻量 `fixed` 栏，配合底部留白避免遮挡页脚链接），**不使用遮罩层、不居中弹窗、不锁定页面滚动**。
- **视觉平等**：`允许` 与 `拒绝` 使用相同尺寸、字体和边框层级（避免 dark pattern）。
- **克制呈现**：
  - 仅在 `analytics_enabled=true`、正式域、无有效本地选择、非 GPC/DNT、非 `umami.disabled` 且**非隐私政策页**时显示。
  - 用户点击任一按钮后立即收起并保存 180 天；页脚继续保留「统计隐私设置 / Analytics privacy / Confidentialité des statistiques」入口供随时修改或撤回。
  - 打印视图（`@media print`）隐藏。

### 桌面端布局原型

```text
+---------------------------------------------------------------------------------+
| 可选统计：允许匿名化了解页面访问与互动（不含搜索词或个人资料）。[隐私说明]   [拒绝]  [允许] |
+---------------------------------------------------------------------------------+
```

### 移动端布局原型（< 640px）

```text
+---------------------------------------+
| 可选统计：允许匿名化了解页面访问与互动。   |
| 查看 [隐私说明]                        |
| [     拒绝     ]   [     允许     ]   |
+---------------------------------------+
```

### 三语文案定稿建议

| 语言 | 提示正文 | 隐私链接 | 拒绝按钮 | 允许按钮 |
| --- | --- | --- | --- | --- |
| **EN** | Optional analytics helps improve this portfolio using Umami Cloud (EU). No ads or session recording. | Privacy notice | Refuse | Allow |
| **FR** | La mesure d’audience facultative (Umami Cloud, UE) aide à améliorer ce portfolio. Sans publicité ni enregistrement de session. | Confidentialité | Refuser | Accepter |
| **ZH** | 可选统计（Umami Cloud，欧盟法兰克福）仅用于改进本作品集，无广告、无录屏。 | 隐私说明 | 拒绝 | 允许 |

---

## 8. 最小化修改与测试计划（待人工确认后实施）

1. **最小化修改范围**：
   - `src/components/Analytics.astro`：新增轻量 `<aside class="analytics-banner" data-analytics-banner hidden>`，复用现有 `data-analytics-choice="allow|deny"` 逻辑与主题样式变量（深/浅双主题对比度 ≥ 4.5:1）。
   - `public/portfolio/analytics.js`：仅增加提示条显示/隐藏条件判断（无有效 `localStorage` 选择、未排除、非隐私页、启用构建时展示；作出选择或跨标签页同步后立即隐藏）。**不改动任何统计上报载荷或同意门槛。**
2. **本地与自动化测试计划**：
   - 单元测试：验证首访显示、已同意/已拒绝/已过期/GPC/DNT/隐私页/关闭构建各状态下提示条显隐正确。
   - Chromium 拦截测试（桌面 + 390×844 模拟移动，深浅双主题）：
     - 未点击前无任何 Umami 脚本或收集请求；
     - 点击「拒绝」后提示条消失且无请求，刷新不再弹出；
     - 点击「允许」后提示条消失、发送基础 pageview 与对应事件载荷，刷新不再弹出；
     - 页脚设置可随时撤回，撤回后立即停止后续请求；
     - 断言提示条不遮挡主内容与页脚可点击区域，且无横向溢出。
   - 双模式 CI（`analytics_enabled=false` 与 `true`）与 119 项制品校验通过后，再按标准 PR 流程人工审查合并。
