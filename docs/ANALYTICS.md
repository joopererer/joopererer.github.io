# Portfolio 访问统计维护手册

## 开关与数据范围

默认关闭。用 `PUBLIC_ANALYTICS_ENABLED=true` 和 `npm run build:production` 可做本地生产模式测试，浏览器测试必须拦截收集端。合并后的日常工作流通过 `analytics_enabled` 控制构建，`deploy` 独立控制是否申请发布。正式启用前完成下方账户与三语隐私说明确认，并由维护者在 `github-pages` 环境用 `PORTFOLIO_ANALYTICS_APPROVED_SHA` 明确批准该提交。关停用同一发布流程审批关闭版。[发布与回滚](RELEASE.md)

| 配置 | 值或行为 |
| --- | --- |
| 生产域 | 仅 `https://joopererer.com` 上的新版 Portfolio 内容页。开发、预览、非正式域、WebDriver、404 与旧站不发送统计。独立隐私说明可保存或撤回偏好，即使已同意也不会加载 Umami。 |
| 公开跟踪配置 | 脚本 `https://cloud.umami.is/script.js`，Website ID `c48056b0-210d-45d0-b5be-f532ac6533f2`。调取的公开脚本向 `https://gateway.umami.is/api/send` 发送数据。没必要创建 API Token。 |
| 访客同意 | 启用版的页脚「统计隐私设置」内有同等样式的同意和拒绝按钮，首次访问默认关闭，同意后才异步加载。配置关闭时，页脚入口指向隐私说明中的撤回设置。偏好在浏览器保存 180 天，三语共享。存储不可用、偏好无效或过期时关闭。 |
| 维护者排除 | 在本人常用浏览器的正式域控制台运行 `localStorage.setItem('umami.disabled', '1')` 后刷新。每个常用浏览器和独立配置分别设置。恢复时执行 `localStorage.removeItem('umami.disabled')` 后刷新。GPC 或 DNT 开启时也不会加载。 |
| 最小发送内容 | 每个已同意的 HTML 文档最多发送一次基础页面浏览，字段为固定网站 ID、站点域名、规范路径、外部来源 origin、格式校验后的浏览器语言和屏幕尺寸。业务事件只附带对应的允许属性及规范页面路径。普通浏览器请求仍向 Umami 暴露 UA 和 IP，Umami 用 IP 推导地区，运营日志可能按条款另有处理。 |
| 禁止项 | 不配置录屏、热图、广告集成、错误或性能自动采集、自定义身份、用户画像或分享链接。发送钩子拒绝未批准的事件与身份识别请求，丢弃查询参数、hash、页面标题与自由输入。业务事件不附带外部链接地址、邮箱或联系账号。 |

浏览器偏好适用于未来请求。撤回不会收回撤回前已经发出的请求。按网页路径统计与浏览器语言是不同维度，`/fr/` 或 `/zh/` 可用于页面语言筛选。真正的站点导航或刷新产生新文档，同一文档更改 hash 或查询条件不会多记。[跟踪配置](https://docs.umami.is/docs/tracker-configuration) · [跟踪函数](https://docs.umami.is/docs/tracker-functions) · [指标定义](https://docs.umami.is/docs/metric-definitions) · [排除自己的访问](https://docs.umami.is/docs/exclude-my-own-visits)

## 启用前隐私与账号检查

1. 在 Umami Cloud 账户中确认 Hobby、个人独享账号、Website ID、网站域名和实际存储区域。优先核实 EU 存储。适用 DPA、跨境处理、子处理方、运行日志和备份保留仍需确认，存储区域不能覆盖这些处理。保持 Website 和 Board 的分享项为空，保持录屏、热图及各类第三方集成关闭。[Cloud FAQ](https://docs.umami.is/docs/cloud/faq) · [服务条款](https://umami.is/terms) · [隐私政策](https://umami.is/privacy) · [DPA](https://umami.is/dpa) · [子处理方](https://umami.is/subprocessors)
2. 采用明确同意。CNIL 对无同意访问统计有特定限制，包括仅服务站点本身的受众测量、统计匿名、避免跨站追踪或数据复用及评估服务商配置和数据传输。本轮无法根据公开条款和一段跟踪代码确认实际账号满足豁免。上线前对实际配置留档并以已确认的参数完成隐私说明。[CNIL 访问统计要求](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience) · [CNIL 自评工具](https://www.cnil.fr/sites/default/files/2025-07/outil_d_auto-evaluation_mesure_d_audience.pdf)
3. 已添加独立说明 `/privacy/`、`/fr/privacy/`、`/zh/privacy/`，由页脚和统计设置进入，禁用统计或 JS 时仍可访问。维护者提供的设置截图确认了欧盟法兰克福存储区域，已同步到 [三语文案](../src/i18n/privacy-copy.ts)。正式启用前仍须确认实际订阅和保留期限、适用条款与 DPA、维护者身份和现有公开邮箱是否受理数据权利请求，并核对网站及私有 Board 分享状态。

## 私有简体中文 Dashboard

官方定价表确认 Hobby 含自定义 Dashboard 和事件属性，限一个网站、每月 100,000 事件和六个月数据保留。事件属性本身也计入额度。Cloud 已有 Boards，官方 v3.5.1 提供 Event properties 组件。实际账号的界面与配置仍需维护者登录核对。[官方定价](https://umami.is/pricing) · [Cloud 变更记录](https://docs.umami.is/docs/cloud/changelog) · [v3.5.1 发布说明](https://github.com/umami-software/umami/releases/tag/v3.5.1)

1. 维护者从官方登录页进入现有个人账户。在 Websites 中按 Website ID 核对网站域名为 `joopererer.com`，名称设为「个人作品集 Portfolio」。检查网站 Share 区域无公开链接，并核实 Hobby、存储地区及历史数据保留。[官方登录](https://cloud.umami.is/login) · [Umami Cloud 帮助](https://docs.umami.is/docs/cloud/faq)
2. 在侧栏个人资料进入 Settings → Preferences，语言选择简体中文（`zh-CN`），时区选 `Europe/Paris`，默认日期范围选最近 30 天。这些偏好保存在当前浏览器。[偏好设置](https://docs.umami.is/docs/preferences) · [官方简体中文词条](https://github.com/umami-software/umami/blob/v3.5.1/public/intl/messages/zh-CN.json)
3. Boards → Add board，类型选择 Website，绑定 Portfolio 网站，名称填「个人作品集 · 数据中心」。保持个人空间，网站及 Board 的 Share 列表均为空，不邀请其他成员。[创建 Board](https://docs.umami.is/docs/add-a-board)
4. 在 Design 中按下表添加组件及中文 Text 标题，优先保留空也能配置的流量组件。如事件列表或属性为空，先留下标题或空位，待获得真实同意事件后，用对应事件名和属性补齐。账户没有该组件时，使用网站 Events → Properties。可为维护档案保存仅包含配置且不暴露访问明细的截图。[Board 设计](https://docs.umami.is/docs/design-a-board)

| 中文报表 | 原生配置 |
| --- | --- |
| 访问概览 | Metrics bar，查看浏览量、访客数、跳出率和停留时长。 |
| 访问趋势 | Visitors chart，按时间查看浏览量和访客。 |
| 项目热度排行 | 添加 Event properties，选择 `project_view` 与 `project_id`。三语合到同一个稳定 ID。 |
| GitHub、官网及应用商店跳转 | 添加 Events chart。分别用三张 Event properties 卡片选择 `project_github_click`、`project_website_click`、`project_store_click`，属性均选 `project_id`。可用另一张 `project_store_click` 卡按 `platform` 显示商店平台。 |
| 简历预览与下载点击 | 将 `resume_view` 作为在线简历浏览，另将 `cv_preview` 与 `cv_download` 分别放在两个 Event properties 组件中，属性均选 `cv_id`，使用同一日期范围。 |
| 访问来源 | Metrics table 选 Referrer 或在网站概览查看来源。只发送来源 origin，因此 URL 路径和 UTM 分析为空。 |
| 地区与浏览语言 | World map 或地区、语言表。语言指浏览器设置。 |
| 访问设备 | Metrics table 选 Devices 或在网站概览查看设备类别。 |
| 图库、演示视频和联系入口 | Events chart 选择 `gallery_open`、`demo_play` 和 `contact_click`，再分别选 `project_id` 或 `channel` 添加属性卡。 |

Event properties 组件一次选择一个事件名和一个属性，可显示该属性各值的计数与分布。它支持同一属性值的直观比较，官方实现未提供单组件对两个自定义属性做交叉分组，也未提供按属性值做跨时段并列对比。需要按语言、目的地或简历版本进一步筛选时，用网站的 Events → Properties 和 Events 的属性筛选，分别选择期间查看。若 Cloud 账号尚未出现该组件，直接用 Events → Properties。这些配置不依赖 API、付费功能或自建后台。[Board 组件实现](https://github.com/umami-software/umami/blob/v3.5.1/src/app/%28main%29/websites/%5BwebsiteId%5D/events/BoardEventProperties.tsx) · [Events 属性报表](https://docs.umami.is/docs/event-data) · [过滤条件](https://docs.umami.is/docs/filters)

## W6-B 事件字典

在私有 Board 中用下表中文名作为 Text 标题。Events 事件选择器使用左列原始名称。业务事件与 W6-A 基础页面浏览分开统计。

| 事件 | 中文名称 | 统计口径及属性 |
| --- | --- | --- |
| `project_view` | 项目详情浏览 | 详情首次可见时已同意，或访客在仍可见的当前详情页主动同意时开始记录。每个文档一次，发送 `project_id`、`locale`。卡片、预渲染、换图或切换主题不记。 |
| `project_github_click` | GitHub 链接点击 | 点击项目详情的 GitHub CTA，包括其发布页和 GitHub 个人页入口。发送 `project_id`、`locale`。 |
| `project_website_click` | 项目官网点击 | 点击项目详情的官网 CTA，含 EasySave 旧官网入口。发送 `project_id`、`locale`。 |
| `project_store_click` | 应用商店点击 | 点击 Google Play 或 Chrome Web Store。发送 `project_id`、`locale`，以及 `platform` 为 `android` 或 `chrome`。 |
| `resume_view` | 在线简历浏览 | 在已同意且简历可见时记录，包括在当前简历页主动同意。每个文档一次，只发送 `locale`，未指定 PDF。 |
| `cv_preview` | PDF 预览点击 | 点击所选版本的 PDF 预览入口，在新标签页打开。发送 `cv_id`、`cv_revision`、`locale`。只表示预览意图。 |
| `cv_download` | PDF 下载点击 | 点击所选版本的 PDF 下载入口。发送与预览相同的属性。只表示下载意图。 |
| `gallery_open` | 截图图库打开 | 项目图片弹窗实际打开，图库内切换图片不计。发送 `project_id`、`locale`。 |
| `demo_play` | 演示视频播放 | 用户操作视频播放器且媒体实际开始播放，每个文档最多计一次。预加载、程序播放和暂停后的恢复不计。发送 `project_id`、`locale`。 |
| `contact_click` | 联系方式点击 | 点击个人 GitHub、LinkedIn 或电子邮件入口。只发送 `channel` 为 `github`、`linkedin` 或 `email`。 |

拒绝或撤回后不会发送新业务事件。在仍可见的详情或简历页主动同意时，从当下分别记录一次基础 pageview 和业务浏览，同意前的点击、下载、图库和视频互动不补传。同文档撤回再同意也不重复计浏览量。此前未同意的其他标签页不会因同步而补记业务浏览。脚本未就绪时丢弃互动，收集端不可用时不重试。链接按浏览器默认行为打开。同一事件及属性在一个文档内 350 毫秒内只计一次。

### 稳定项目与简历 ID

项目 ID 直接使用项目数据中的 slug。以 `project_id` 分组归并三语，以 `locale=en/fr/zh` 筛选内容语言。浏览器语言单独查看流量报表。

| 项目 | `project_id` | 项目 | `project_id` |
| --- | --- | --- | --- |
| UniSearch | `unisearch` | OpenPick | `openpick` |
| Shredly | `shredly` | Video Clip Manager | `video-clip-manager` |
| File Organizer | `file-organizer` | MyChronicle | `mychronicle` |
| EasySave | `easysave` | ChunkReader | `chunkreader` |
| Topic Navigator | `topic-navigator` | OnlineAlbumPlugin | `online-album-plugin` |
| local-media-ai | `local-media-ai` | | |

`cv_revision` 是构建时从经校验的公开 PDF SHA-256 取出的前 16 位，不记录文件名或个人信息。更新 PDF 后同步批准清单，版本摘要随内容改变。

| CV 版本 | `cv_id` | 当前 `cv_revision` |
| --- | --- | --- |
| 英语通用 | `general-en` | `252530306b2282bf` |
| 中文通用 | `general-zh` | `9b7367b8a02588d2` |
| 法语移动开发 | `mobile` | `7657c26d425f96b2` |
| 法语系统开发 | `systems` | `44fb33974691d5f9` |
| 法语 Web 开发 | `web` | `71df54970d7e9448` |

### Events 筛选与比较

1. 在站点 Events 选定事件，打开 Properties 查看属性值及次数。需要区分语言时，在筛选面板的 Event properties 选择 `locale`，选择满足条件的值。分析单个项目可再添加 `project_id` 并选择全部条件均满足。保持 `locale` 未筛选即可看三语汇总。[Umami 属性筛选](https://docs.umami.is/docs/filters)
2. 简历预览与下载分别选择 `cv_preview` 和 `cv_download`。固定相同日期、`cv_id` 和 `cv_revision` 后比较点击次数。两次计数无法判断是否为同一个人，也不能据此推断文件已读或已下载。
3. 近 7 天用于发布后观察与排错，近 30 天作为日常对比默认值，近 90 天用于低流量项目的趋势观察。对比不同期间时记录相同的时区、事件、属性与筛选条件，区分上线日期和 PDF 版本更换日期。
4. 官方 v3.5.1 的 Board Event properties 一次绑定一个事件和一个属性，输出单维度表或饼图。对多个属性交叉分析或同一属性的跨时段并列对比，在 Events 分别筛选和查看。未确认维护者实际账号已出现该 Board 卡片。若未显示，直接使用 Events 属性报表。[组件源码](https://github.com/umami-software/umami/blob/v3.5.1/src/app/%28main%29/websites/%5BwebsiteId%5D/events/BoardEventProperties.tsx)


## V2.1.1 提示条与生产验收状态（W6-G）

- 正式站点已启用主动同意模式的非阻塞式底部提示条（EN/FR/ZH、深浅主题、等宽等高拒绝/允许按钮）；未同意前零 Umami 请求，10 类事件与载荷不变。
- 生产 Umami 后台已确认收到 4 类真实业务事件：`project_view`、`resume_view`、`cv_download`、`contact_click`（各 1 次）。
- 若需临时关闭统计：在 `master` 手动发起 `portfolio-release.yml`（`deploy=true`, `analytics_enabled=false`）并人工审批部署关闭版。
