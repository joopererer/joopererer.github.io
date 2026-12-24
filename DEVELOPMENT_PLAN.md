# Joopererer Portfolio V2.0 — DEVELOPMENT_PLAN

- Revision: 1.0 / 2026-12-22
- Repository: https://github.com/joopererer/joopererer.github.io
- Production canonical: https://joopererer.com/
- Production alias: https://www.joopererer.com/ → canonical（保留路径）
- 工程目标：在现有仓库中将已验收的 V1.2 原型工程化，形成三语、静态、可维护的个人作品集。
- 当前进度：W0–W2-D 已完成设计与素材准备，V1.2 已获用户视觉认可；进入 W3-A。尚未完成正式站点浏览器测试及发布。
- 发布策略：阶段验收；未经用户明确授权不得推送、合并生产分支、改变 Pages 设置或发布。

## 1. 输入与设计约束

### 1.1 基准资料

| 文件 | 用途 |
| --- | --- |
| `Joopererer_Portfolio_Demo_V1.2.html` | 唯一当前视觉与交互基准，包含真实图片、静音视频、项目数据及 5 份已准备的公开 PDF |
| `Joopererer_Portfolio_Demo_V1.1.html` | 历史原型，仅用于对照 |
| `docs/portfolio/ASSET_INVENTORY.md` | W2-A 素材及生产路径盘点 |
| `docs/portfolio/ASSET_MANIFEST.json` | 素材来源、版本、授权及隐私审核记录 |
| `docs/portfolio/W2B_ASSET_REPORT.md` | W2-B 审核报告 |
| `docs/portfolio/Portfolio_W2B_Assets.zip` | 审核后的素材交付包，其内 manifest/report 是该包的权威清单 |
| `docs/portfolio/ASSET_REVIEW.html` | 素材离线预览 |

输入文件允许位于项目根目录或 docs/portfolio/，先实际查找、核对；不要凭空创建缺失输入。V1.2 的已知 Git blob hash 为 `957bbd7afa3c5bb488f39464e3e6461e4941366e`，W2-A 时 V1.1 为 `9075b164b665a28bcc33ffe9c42c4c240f637219`；若不同，记录并向用户确认最新版本，不覆盖。

### 1.2 视觉与信息架构

- 沿用 V1.2 的配色、字体层级、间距、卡片、内容编排、导航、深浅主题及响应式风格；不随意添加大段文案、动画、装饰标识或营销模块。
- 首页：介绍 + 技术方向及 6+ 年经验摘要；无重复姓名／职位；精选项目、职业经历摘要、联系入口。
- 首页精选顺序固定：UniSearch、OpenPick、Shredly、EasySave、ChunkReader、OnlineAlbumPlugin。
- Projects：11 项项目，具备分类、状态、搜索、空结果重置；与原型的项目 slug 保持一致。
- Project detail：概述、核心功能、技术栈、外链、真实截图、可选演示；CTA 只在顶部，不在右栏重复。
- Resume：通用在线履历 EN/FR/ZH 同源同事实；PDF 独立于在线内容：EN 通用、ZH 通用、FR Mobile / Systems / Web。
- 页脚联系链接及现有公开资料沿用 V1.2。未要求更改的事实不自行补写。
- 按 V1.2 保留 Shredly 品牌。待 Tactile Studio 正式发布并确认后再改名；保留原 slug 或显式旧路径兼容。
- 暂未提供真实图的 Video Clip Manager、File Organizer 维持简洁封面；MyChronicle 使用品牌图标。缺图不阻塞发布。
- W3 不新增项目、不生成虚假软件截图、不扩展新的技术报告。

## 2. 不可违反的生产兼容性约束

### 2.1 现状与受保护路径

W2-A 报告记录仓库生产分支为 master、当时 HEAD 为 3fe95b2，CNAME 为 joopererer.com，www 跳转至裸域；实际 Pages Source 尚待管理员确认。上面是历史观测，不是对当前线上配置的保证。

| 路径 | 行为 |
| --- | --- |
| `/` | 新版作品集替换主页，发布前旧首页保持不变 |
| `/easysave/` | Google Play 登记的产品官网，原 HTML 原字节保留 |
| `/easysave/privacy/` | 隐私策略原 HTML 原字节保留 |
| `/easysave/index.html`、`/easysave/privacy/index.html` | 原显式文件路径保留 |
| `/easysave`、`/easysave/privacy` | 保留既有重定向/访问行为，以生产基线为准 |
| `/easysave/**` | 已存在的所有文件、资源、链接与子路径不变 |
| `/.well-known/assetlinks.json` | Android Digital Asset Links，保持原字节、根路径、正确 MIME、HTTPS 直接 200，不引入跳转 |
| `/unisearch-docs/privacy` | 独立 Pages 项目，回归确认且不可被作品集路由覆盖 |
| `https://openpick.joopererer.com/`、`/feed.xml`、已核实详情路径 | 独立子域；不搬迁，只进行只读回归 |
| `CNAME`、`.nojekyll` | 保留原仓库文件与构建产物中的兼容副本 |

W2-B 当时记录的 Git blob hash，可作为历史对照；W3-A 另采集当前真实基线：

```text
index.html                    d04a31c0b1d10af00fb1799522d7d59c63765b75
easysave/index.html           be683fe9c98d80438b0605f3924f25a227e9ef18
easysave/privacy/index.html   0c14a03d2df235efba82607630e199c88780755c
.well-known/assetlinks.json   b0ee48f34ac76c0eea2b6d02e1c9653426837f95
CNAME                         5405d73cbffa1179906da521a3841929bc29adfe
.nojekyll                     8b137891791fe96927ad78e64b0aad7bded08bdc
```

- 核对当前受保护文件和目录树；若历史哈希不一致，记录并以用户确认后的当前生产文件为基线，绝不擅自回滚。
- EasySave 的作品集详情是 `/projects/easysave/`，与 `/easysave/` 独立。
- 不修改 EasySave 隐私政策、下载链接、关联文件中的包名、证书指纹或任何独立项目源码。
- 不配置通配路由、全站 SPA fallback 或语言中间件来截获上述生产路径。
- 不修改 DNS、CNAME、管理员设置或其他产品站点。
- master 旧首页、后台设置及现有文件在发布批准前保持不变。

### 2.2 开发环境隔离

优先在同一仓库创建 `feat/portfolio-v2`（如已存在先检查、不重建）；若 master 存在未跟踪的 Demo、审核资料或用户修改，优先使用独立 Git worktree。将批准的输入文件按原样复制到开发工作区；不得 stash、清理、重置或覆盖用户的修改，不强制切换分支，不改写历史。

阶段内只使用本地开发及本地预览。可安装锁定的必要依赖；未经授权不改系统环境、不启用线上部署、不使用个人账号凭据。每阶段先报告预检和变更清单，经人工确认后再允许进入下一阶段。W3-A 未授权提交；后续本地提交需明确批准，任何推送/合并/发布分别授权。

## 3. 技术架构

### 3.1 推荐栈

- Astro 静态输出 + TypeScript strict + CSS 自定义属性（复用 V1.2 design tokens）。
- 静态 HTML 为首要内容；仅在需要交互的部分使用浏览器原生 JS/TS。暂不引入 React/Vue、SSR、后端、数据库或 CMS。
- npm + lockfile，Node 采用与选定 Astro 版本兼容的维护中 LTS；检查现有工具后选定并记录精确版本，不盲目安装最新版本。
- Astro `site` 使用裸域 HTTPS；不增加仓库名前缀（用户站点使用根域）。静态目录式路径，测试 trailing slash。明确 `dist` 为候选发布产物。
- 新项目不依赖在线 API 才能渲染；全部基础内容和媒体本地资源化。

### 3.2 建议目录

```text
joopererer.github.io/
├── index.html                 # 旧生产首页，开发期间原样保留
├── easysave/                  # 旧生产文件，唯一权威源
├── .well-known/               # 旧生产文件，唯一权威源
├── CNAME
├── .nojekyll
├── src/
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── ProjectCard.astro
│   │   ├── ProjectGallery.astro
│   │   ├── LanguageSwitcher.astro
│   │   ├── ThemeToggle.astro
│   │   └── ResumeDownload.astro
│   ├── layouts/
│   │   └── BaseLayout.astro
│   ├── pages/
│   │   ├── index.astro
│   │   ├── projects/
│   │   │   ├── index.astro
│   │   │   └── [slug].astro
│   │   ├── resume/index.astro
│   │   ├── [locale]/          # fr/zh；静态生成并复用组件
│   │   └── 404.astro
│   ├── content/              # 项目与履历结构化内容
│   ├── i18n/                 # 语言表、字典和路由辅助函数
│   ├── lib/                  # 类型、内容映射、筛选等纯函数
│   └── styles/               # 全局 token、响应式、主题
├── public/
│   ├── images/projects/
│   ├── media/projects/
│   └── resumes/              # 仅批准公开的 PDF
├── scripts/                  # 导入素材、复制保护路径、构建校验
├── tests/
├── docs/portfolio/           # 原型、源素材、阶段报告；不发布
├── .github/workflows/         # W3-C 起准备；默认仅 build/test
├── astro.config.mjs
├── package.json
├── package-lock.json
└── README.md
```

目录是建议而非必须逐文件照搬。用统一构建入口在 Astro 构建后从仓库根部的权威源按允许清单复制 easysave/、.well-known/、CNAME、.nojekyll 到 dist，遇到路径冲突立即失败，不覆盖已生成的同名页面；比较源与目标的文件树、SHA-256、尺寸。一律不要复制整个仓库。保留静态资源、隐藏目录及文件；发布制品必须只包含允许公开的站点内容。若 Astro 版本提供更合适的官方集成机制，可改用，但需证明同等保护并记录。禁止将原型、素材审核 ZIP、私人原始简历、.git、.idea、日志或源代码意外放入发布目录。

### 3.3 内容模型与路由

建议使用 Astro content collections 的 schema 或类型安全的 JSON/TS 数据；按所选版本确定实现。项目身份/分类/状态/排序/技术栈/真实资源/外链等为共享事实，只把文字分语言。不能复制三套手工维护的项目事实。

示意：

```ts
type Locale = 'en' | 'fr' | 'zh';
type Project = {
  slug: string;
  name: string;
  category: 'Mobile' | 'Desktop' | 'Web' | 'Extensions' | 'Libraries';
  status: 'Released' | 'MVP' | 'In development' | 'Open source';
  featuredOrder?: number;
  technologies: string[];
  links: { url: string; labelKey: string }[];
  media: {
    cover?: MediaAsset;
    icon?: MediaAsset;
    gallery: MediaAsset[];
    video?: MediaAsset;
    note?: Record<Locale, string>;
  };
  copy: Record<Locale, {
    summary: string; overview: string; features: string[];
  }>;
  engineering?: Record<Locale, EngineeringContent>; // W5 可选
};
```

MediaAsset 至少包括本地路径、宽高、替代文字/标题（多语言）、类型、来源与版本标识（允许引用单独清单）；封面支持 banner、window、phone composite、icon、text fallback。不要复用未确认素材。schema 构建期检查唯一 slug、featured 排序、有效类别/状态、三语字段完整、合法资源路径、公开 external link、无相对路径逃逸。生成项目页根据清单动态生成静态 HTML。

## 4. 三语设计（W3 必交付）

### 4.1 对外地址

| 页面 | 英文 | 法语 | 中文 |
| --- | --- | --- | --- |
| 首页 | / | /fr/ | /zh/ |
| 项目列表 | /projects/ | /fr/projects/ | /zh/projects/ |
| 项目详情 | /projects/:slug/ | /fr/projects/:slug/ | /zh/projects/:slug/ |
| 在线简历 | /resume/ | /fr/resume/ | /zh/resume/ |

不翻译 slug；同一项目按语言切换至同一路径。保留英文无前缀，不新增无必要的 /en/ 镜像导致重复 SEO。404 至少友好提供导航及语言入口，无需服务端重写。

### 4.2 自动识别及手动切换

- 首次访问入口首页 /：优先已保存的明确手动选择，其次读取浏览器首选语言 navigator.languages（fr-* / zh-* / en-*，逐个寻找支持语言），否则 EN。只允许在该入口进行一次受控客户端语言跳转；无 JS 时英文可用，不使用地理定位。
- 明确打开 /fr/、/zh/ 或其子页面时，URL 语言优先，不应被 localStorage 或浏览器偏好重定向。英文深层链接同理。此规则避免招聘人员分享的法语简历被其他偏好覆盖。
- 手动选择语言：将偏好保存于 localStorage，切换到当前内容对应 URL（保留合理 query；不存在目标锚点时不传递失效 hash）；从 FR/ZH 选择 EN 回 / 时先写入 EN，避免根页跳转循环。
- 语言菜单显示 English、Français、简体中文，清晰标示当前语言；移动端可操作、键盘可达。未读取到存储时安全降级。
- 网站界面、项目文案、筛选、图库说明、按钮、状态、页脚、错误提示、简历和 SEO 元信息全语言覆盖。禁止仅翻译导航、正文仍混用三语。
- 产品名、技术名、原始界面截图允许保持原文。OnlineAlbumPlugin 可选用已审核的对应中文图片，不伪造法语截图。
- 法语和中文用专业、自然措辞；翻译校验事实、年份、职位、教育与技能，不擅自添加经历或扩展已有能力。
- 在线 Resume 页沿用 V1.2 事实，语言选择统一于站点主切换器（可以保留与全局共用的局部快捷入口，但不能出现双重状态）；FR 下载仍提供 Mobile / Systems / Web。五份 PDF 从 V1.2 已嵌入公开版提取，校验可打开、页数和文件 SHA-256；不得改用早期包含手机号的原始简历。发布前检查 PDF 内容及元数据是否包含不应公开的联系方式/本机路径。

## 5. 图片与图库

### 5.1 素材导入

- 以 V1.2 选图和已审 ZIP 的 manifest 为准，选择后导出本地静态资源，不直接把 V1.2 的 Base64 数据写进最终 HTML。
- 以 V1.2 封面取图及构图为基准，尽量从 W2-B 已审核原图导出（不要重复有损编码）。横向 8:5 容器；宣传横幅 contain、不强裁；手机图保留完整内容；易读截图可全屏查看。保持颜色与品牌。
- 图片一般使用 WebP；透明品牌图可保留 PNG/WebP。尺寸以实际画面为准，不强拉低分辨率图；首屏提供明确尺寸、响应式图片，非首屏 lazy-load。
- 封面目标 100–250 KB/张（不因达标而牺牲软件界面可读性）；记录实际总资源大小和 Lighthouse 结果。
- OpenPick 未入包的搜索图及 Video Clip Manager 未入包的图标不得恢复使用。其余待补截图不阻塞。
- UniSearch 如含生成示例媒体必须保留披露。Shredly 封面来自 v0.2.0 发布资料、界面和静音视频录自 v0.1.0，清楚注明；不宣称为 v0.2.0 实拍，不自动播放音频/视频；视频仅手动播放，preload none 或 metadata。
- local-media-ai 的现有架构图/真实 CLI 抽帧输出明确区别说明图与运行结果。
- EasySave 只使用隔离模拟器的 v1.18.0 主界面及正式品牌图标；未来允许用获准的虚构媒体补拍，不访问个人收藏。禁止将未发布版冒充正式版。

### 5.2 截图浏览器

- 点击封面（有真实图时）或详情截图打开 modal/lightbox，显示原始比例与清晰画面、标题、当前位置/总数。
- 图片左右两侧存在明显、可访问的上一张与下一张按钮（边界禁用，不需循环）；键盘 Left/Right、Escape；手机端支持横向 swipe，避免拦截纵向滚动、缩放或控件点击。仅一张图时隐藏或禁用导航。
- 点击遮罩、关闭按钮、Esc 皆可关闭；防止背景滚动，焦点锁定并在关闭后归还；语言化 aria-label；支持 prefers-reduced-motion。
- 视频保持原生播放控制，与静态图片 lightbox 分开；不要在切换图片时自动播放。
- 所有项目在有素材、缺截图、缺封面的状态下均可浏览，无破图，无虚构内容。新素材通过更新内容配置和图片文件即可加入，不改组件。

## 6. 开发阶段及人工验收门

执行当前授权阶段，结束后停下。报告包括文件差异、真实命令和退出状态、测试证据、未解决问题、保护文件校验、是否提交/推送/发布。未执行的检查标记 NOT RUN；不能把计划写成通过结果。

### W3-A — 工程基础（当前授权）

目标：确定可构建的独立工作区、数据/语言约定、保护机制，不实现完整视觉网站。

1. 预检：
   - 核对仓库 remote、分支、HEAD、worktree、git status、现有文件及输入资料；确认 W2 资产包版本、V1.2 hash。
   - 只读盘点当前受保护路径及目录树、SHA-256、裸域/www 跳转和独立服务 URL；记录 HTTP 状态、Location、MIME、最终 URL 及关键内容。若网络或管理员权限不足，标为待核，禁止更改。
   - 若工作区有修改，用独立 worktree 或其他经过确认的无损隔离方案。创建/使用 feat/portfolio-v2；不触碰 master 生产文件。
2. 初始化 Astro + TS strict、静态输出、npm lock、基础组件目录、主题 token 和三语 schema/路由辅助函数、基础测试命令；读取官方版本文档后锁定依赖。不要把已有根目录直接当成可覆盖的脚手架目标。
3. 实现最小静态路由骨架（EN/FR/ZH 首页、projects、resume，1 个样例真实项目 slug 的三语详情）；仅工程验证，不将占位页面发布。基础 HTML lang 和路由 helper 可测试。
4. 实现可重复执行的 legacy copy + validation 阶段：根源文件 → dist、允许列表、碰撞失败、逐文件比较、缺失失败、未批准内容扫描。
5. schema 和纯函数测试覆盖 slug、语言匹配、目标路由、featured order、语言优先级、路径隔离。写清楚 W3-B 如何导入 V1.2 媒体和数据。
6. 验证 npm ci（或首次 npm install 后用 npm ci 再现）、npm run check、npm run test、npm run build、npm run verify:dist（实际脚本名可微调并文档化）。本地预览检查三语骨架和受保护路径。故障不可掩盖。
7. 输出 `docs/portfolio/W3A_FOUNDATION_REPORT.md`，包含架构决策、精确工具版本、构建输出树、保护基线、测试表、权限未核项、下一步建议。

W3-A 人工验收：
- [ ] 原型/资料源未改动；master、受保护根文件内容保持不变。
- [ ] 独立分支/工作区可见，未发生破坏性 git 操作。
- [ ] 最小路由和语言映射正确，构建可重现。
- [ ] dist 包含每个受保护路径且字节完全相同。
- [ ] 可重复检查，不将审核包/源代码/私人资料发布。
- [ ] 只有基建，未提前实现整站或发布。
- [ ] 无未批准的 commit/push/deploy/settings 更改。

### W3-B — 页面与交互

1. 解析 V1.2 的 project 和 resume 数据（JSON.parse，不执行外部代码），把五份 PDF 与批准图源导出为静态资源；整理三语共享内容。保持 11 项、6 精选顺序与 Resume 内容一致。
2. 实现 Home、Projects、11 详情、Resume 三套静态语言路由；共享布局、主题、项目卡片、联系入口；页面不依赖 JavaScript 才能阅读。复制 V1.2 视觉，不接受无理由的明显改版。
3. 完成站点语言自动识别/持久化/手动切换、主题切换、分类/状态/搜索/清空、详情图库、视频、五个 PDF 下载与打印。
4. 完成可操作的键盘与手机手势，必要时使用最小客户端脚本；保持受保护路径源与 dist 校验。
5. 基于 Playwright（或同等真实浏览器工具）执行 1440×900、1024×768、390×844、320×800 的 EN/FR/ZH、light/dark 检查。对首页、列表、11 项详情和 3 个简历语言检查无破图、无横向溢出、无 JS 错误、所有按钮实际可用。检查长法语和中文换行；触屏和键盘交互实际验证。若浏览器工具不可用，记录阻塞，不能声称通过。
6. 测试语言：无偏好 fr-FR/zh-CN/en-US、保存 EN 后访问 /、保存 ZH 后访问 /fr/projects/unisearch/、切换保留项目、返回/前进、localStorage 失败、无 JS 内容。测试英文 EN 入口与显式 URL 无循环；保护路径不被自动跳转。
7. 测试图库：有多图/单图/无图；上/下、方向键、滑动、Esc、遮罩、焦点恢复、视频按需播放。检查无任何私人数据。
8. 输出 `W3B_IMPLEMENTATION_REPORT.md`、本地预览方式及桌面/移动端主要截图；由用户实际浏览并验收 V1.2 视觉一致性与三语内容。

### W3-C — SEO、质量与发布候选

- 对三语所有静态页面生成独立 title/description、html lang、canonical（本语言自身 URL）、hreflang（en/fr/zh-CN 与 x-default）、可用的 sitemap/robots，OG 使用已审核封面。不要把 fr/zh canonical 到英语。避免重复 URL 或发布占位内容。所有 URL 相互回链。robots/sitemap 不擅自覆盖独立项目政策。
- 检查真实站点路径与旧 hash 原型的区别：原型 hash 仅本地使用，若发现既有线上公开 hash 深链，补兼容映射但不得捕获受保护路径。
- 性能：可阅读的静态 HTML、本地图片、加载优先级、显式宽高、按需视频、尽量少的 JS，检查无首屏媒体阻塞。记录详细 Lighthouse（固定环境、移动/桌面、至少两次运行中位数；建议性能 >=90、可访问性/SEO >=95，未达标说明原因，不为分数破坏功能）。
- 自动检查内部链接、所有实际资源、404、重复 slug、hreflang、meta 和语言完整性；做 keyboard、axe/同等无障碍检查。记录需要人工验证的外部链接状态，不修改独立站点。
- 准备 GitHub Actions 的 build/test-only 工作流；部署 workflow 作为待审批的候选配置/手动门，不启用自动发布。核对当前官方 Astro 与 GitHub Pages 文档；锁定合理的 action/依赖版本，最小权限、无额外 secret；生成并归档可验证的候选制品，不上传站点。
- 输出 `W3C_RELEASE_CANDIDATE_REPORT.md`、制品校验报告、发布与回滚 runbook，经人工批准后进入 W4。

### W4 — 正式发布与生产回归

必须再次单独获得用户发布授权；W3 的验收不等于授权切换线上设置。正式发布前：

1. 管理员实际读取 Pages Source、当前发布分支/目录、部署状态、custom domain、HTTPS 设置。W2 仅推断 master 根目录。记录源设置/旧 HEAD、最后一次成功 deployment、旧站完整可回滚制品及其 SHA-256；备份要可恢复且只允许公开文件集。
2. 根据真实设置制定顺序，首选 Astro 静态构建 + 官方 GitHub Actions 部署路径。GitHub Pages 支持从分支发布或 Actions 工作流；二者不可混淆。Actions 模式下 CNAME 文件不是绑定域名的依据，必须保留/核对 GitHub Pages 的实际 custom domain 设置。不要改 DNS。若现状仍从 master 根发布，不可先将新版工程源码推到旧发布源导致误发布；必须明确安全切换顺序、预览候选及恢复次序。
3. 发布动作和设置修改单独审批；先验证制品在本地静态服务中包含全部受保护路径。启用/运行批准的工作流，记录部署关联 commit 与 artifact；无自动推送、无 force-push。
4. 发布后真实 GET/重定向回归：裸域、www、GitHub 默认域（保持原有跳转行为）、所有 EasySave 路径及原文件、.well-known JSON 的 MIME 和字节、UniSearch 隐私页、OpenPick 首页/详情/RSS；验证所有 3 语页面、图像、PDF、外链及主导航。对原内容路径记录 status/Location/最终 URL/hash/title。不依赖 HEAD 代替 GET。
5. P0 触发回滚：任何受保护路径异常/原内容丢失、域或 TLS 失效、App Links JSON 内容/直接 HTTPS 响应改变，或新版基本路由/主要交互不可用。暂停新的发布并按已批准的恢复计划恢复上一份可用制品/旧发布源及配置；验证全部受保护路径。回滚授权和执行人应在发布前明确；不得临时改 DNS。
6. 通过后增加正式版本记录、发布截图、维护 README；如需打 tag / 推送 tag，取得授权且不覆盖旧标签。交付 `W4_RELEASE_REPORT.md`（实际部署证据、检查结果、回滚状态）。

### W5 — 后续内容增强（不阻塞 V2.0）

- Video Clip Manager / File Organizer / MyChronicle 补真实截图，EasySave 以授权测试媒体补批量预览/下载历史（不使用用户个人内容）。
- 可选 Engineering / Architecture 模块，优先 UniSearch、OpenPick、Shredly/Tactile Studio、local-media-ai、Video Clip Manager、MyChronicle；根据实际源码和测量验证架构图、技术难题、方案取舍及性能结果。没有证据时明确示意，不虚构 KPI/实现细节。结构可折叠/独立小节，默认保持精简。
- Tactile Studio 发布后再更新 Shredly 的名称、模块、品牌素材与 URL 兼容；不提前宣称已发布。

## 7. 完成定义与维护手册

整体发布验收必须满足：
- [ ] 3 语全部主要页面可访问，语言识别、手动切换及保持偏好正确。
- [ ] 11 项项目、6 精选排序、项目状态及外链同 V1.2，五份公开简历可下载；三语履历事实一致。
- [ ] 图库浏览、移动手势、键盘、打印、主题、搜索筛选均有真实浏览器验证。
- [ ] 公开制品内无私有资料、审核包、凭据、未经授权的图片/视频、个人内容。
- [ ] 所有受保护路径与生产基线兼容，域间跳转及 HTTPS 不改变。
- [ ] SEO 元信息、内部链接、404、图片及无障碍检查通过或获用户明确接受的例外。
- [ ] 按实际部署配置完成审批、可复现构建、回归、回滚预案，并保留版本信息。

维护文档须说明：如何新增项目（共享 facts + 三语 copy + media manifest）、更新封面截图/源素材、更新 5 份公开 PDF、变更语言文本、预览与测试、候选制品及经过审批的上线过程。禁止为更新普通内容触碰受保护产品目录。

## 8. 官方技术参考（制定计划时已查阅）

- Astro GitHub Pages deployment: https://docs.astro.build/en/guides/deploy/github/
- GitHub Pages publishing source: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- GitHub Pages custom domain compatibility: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages

Agent 实施时结合锁定的 Astro/Node 版本再次核对官方文档。此计划不宣称已读取私有 Pages Settings，也不宣称当前生产状态已经变更。
