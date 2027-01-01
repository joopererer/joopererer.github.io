export interface ExtensionPrivacySection {
  title: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  note?: string;
  table?: {
    headers: readonly [string, string, string];
    rows: readonly (readonly [string, string, string])[];
    caption?: string;
  };
  links?: readonly { label: string; url: string; note?: string }[];
}

export interface ExtensionPrivacyLocaleCopy {
  metaTitle: string;
  metaDesc: string;
  title: string;
  intro: string;
  statusBanner: string;
  metadata: readonly { label: string; value: string; url?: string }[];
  switchLabel: string;
  switchUrl: string;
  sections: readonly ExtensionPrivacySection[];
  backToExtension: string;
  backToSupport: string;
}

const PUBLIC_ISSUES = 'https://github.com/joopererer/unisearch-docs/issues';
const CONTACT_EMAIL = 'joopererer@gmail.com';
const CANONICAL_URL = 'https://joopererer.com/unisearch/privacy/extension/';

export const uniSearchExtPrivacyCopy: Record<'en' | 'zh', ExtensionPrivacyLocaleCopy> = {
  en: {
    metaTitle: 'Privacy Policy — UniSearch – Image & Screenshot Search',
    metaDesc: 'Privacy policy for the UniSearch – Image & Screenshot Search browser extension (Google Chrome and Microsoft Edge).',
    title: 'Privacy Policy — UniSearch – Image & Screenshot Search (Browser Extension)',
    intro: 'This Privacy Policy applies solely to the UniSearch – Image & Screenshot Search Chromium browser extension (Microsoft Edge and Google Chrome editions). It does not apply to the separate UniSearch Android application. Provisions labeled “Upcoming in v0.2.1” apply only once v0.2.1 becomes publicly available; currently distributed Microsoft Edge v0.2.0 users are covered by the v0.2.0 provisions below.',
    statusBanner: '',
    metadata: [
      { label: 'Product', value: 'UniSearch – Image & Screenshot Search' },
      { label: 'Version Scope', value: 'Available: v0.2.0 (Microsoft Edge) · Upcoming: v0.2.1 (Image Hosting & Reliability Update)' },
      { label: 'Platforms', value: 'Microsoft Edge (v0.2.0 available) & Chrome (coming soon)' },
      { label: 'Canonical URL', value: CANONICAL_URL },
      { label: 'Operator', value: 'James LI' },
      { label: 'Contact', value: CONTACT_EMAIL, url: `mailto:${CONTACT_EMAIL}` },
      { label: 'Public Support', value: PUBLIC_ISSUES, url: PUBLIC_ISSUES },
      { label: 'Effective Date', value: '2027-01-01 (prior version: 2026-12-28)' },
    ],
    switchLabel: '简体中文版隐私政策',
    switchUrl: '/zh/unisearch/privacy/extension/',
    sections: [
      {
        title: '1. Data Accessed by the Extension',
        paragraphs: ['UniSearch distinguishes passive local UI scanning from user-initiated uploads and searches:'],
        bullets: [
          'Local Hover Chip detection (no upload): When Hover Chip is enabled, the extension scans HTTP(S) images inside the current webpage locally in your browser to position the hover button. Zero image bytes are uploaded or transmitted until you click the Hover Chip or another search action.',
          'User-selected images or cropped screenshots: Visible-tab capture occurs only when you invoke Screenshot Search (Quick or Interactive). There is no continuous screenshot capture or background image upload.',
          'Local preparation and cropping: Selected images or cropped regions are prepared locally in memory before upload.',
          'Source page URL / image URL: Used locally to fetch the selected image and display source links in search history (for screenshots, only the label screenshot: is stored, never page contents).',
          'Returned public image URL: Returned by your authorized upload provider (ImgBB or BasePic in published v0.2.0; planned to add Litterbox in upcoming v0.2.1) and sent to the search engines you select. When authorized cache reuse is available and still valid, UniSearch reuses the cached public URL without performing a new upload.',
          'Personal ImgBB API key (optional): Entered directly by you in Options if you choose to use ImgBB. No ImgBB API key is bundled or shared by the extension.',
          'Extension settings & preferences: Selected hosting policy (Auto / ImgBB / BasePic in v0.2.0; adds Litterbox in upcoming v0.2.1), per-provider retention settings, default engine, custom search engines, Hover Chip toggle, language preference (en / zh-CN), and authorization state.',
        ],
      },
      {
        title: '2. Local Storage, Search History & Remote Thumbnails',
        paragraphs: ['All persisted data is stored locally in your browser via chrome.storage.local (restricted to TRUSTED_CONTEXTS on Chrome 102+ so website content scripts cannot directly read it):'],
        bullets: [
          'No full-resolution image bytes or Base64 thumbnails are persisted locally.',
          'Search history stores: entry ID, SHA-256 image hash, source URL or screenshot: label, returned public image URL, selected engine IDs, creation/expiry timestamps, reuse flag, and non-secret Hosting V2 provenance metadata.',
          'Remote history thumbnail requests: When you open the History page or Popup, your browser requests thumbnails directly from the stored remote uploadedImageUrl. Revoking extension authorization stops future reuse for new searches, but does not prevent the browser from loading an already-stored thumbnail URL while that remote link remains live.',
          'Scoped upload cache stores: SHA-256 image hash, provider ID, authorization scope, security fingerprint, provider/credential generations, epoch, returned public image URL, and conservative expiry timestamp.',
          'Error diagnostics: Only the most recent sanitized error message, structured non-secret provenance metadata (provider ID, hostname, HTTP status, operation ID, entry point, mode, MIME type, byte length), and timestamp (uni.lastError).',
        ],
        note: 'Storage Security Limitation: Browser chrome.storage.local is not an OS-keychain-encrypted vault at rest.',
      },
      {
        title: '3. Volatile Retained-Image Recovery (Upcoming in v0.2.1 — In-Memory Only)',
        paragraphs: ['Not present in currently distributed Edge v0.2.0. In upcoming v0.2.1, after a recoverable upload failure, UniSearch may temporarily retain only the prepared image bytes (never full-page screenshots) in extension background memory so you can explicitly choose Retry, Use selected provider, or Cancel without re-selecting the region:'],
        bullets: [
          'Maximum lifetime: 120 seconds from initial failure creation (retries and alternate-provider attempts do not extend this deadline).',
          'Capacity limits: At most 2 pending recovery sessions and 32,000,000 aggregate bytes.',
          'Zero persistence: Recovery image bytes are not persisted to chrome.storage, IndexedDB, history, logs, or temporary files.',
          'Logical reference release: References are released on success, cancellation, error dismissal, expiry, or service-worker restart. (UniSearch does not claim physical OS memory erasure.)',
          'Duplicate-copy disclosure: If a previous upload may have reached the provider, retrying or switching providers may create an additional temporary remote copy.',
          'No automatic retry: Recovery always requires explicit user action and valid provider authorization.',
        ],
      },
      {
        title: '4. Third-Party Image Hosting & Provider Selection (v0.2.0 vs Upcoming v0.2.1)',
        paragraphs: [
          'Currently available v0.2.0 (Microsoft Edge) supports ImgBB (when a personal API key is configured) → BasePic (anonymous, no API key required).',
          'Upcoming in v0.2.1 (applies only when v0.2.1 becomes available): adds Litterbox in Auto order: ImgBB → Litterbox → BasePic, plus temporary in-memory cooldowns on subsequent Auto searches with zero background availability probes and zero silent retries after a request may have reached a provider.',
        ],
        bullets: [
          'ImgBB (https://api.imgbb.com/1/upload — v0.2.0 & v0.2.1): Requires your personal API key. Default requested expiration is 600 seconds (configurable in Options). Returned image host: i.ibb.co.',
          'BasePic (https://basepic.com/api/v1/images — v0.2.0 & v0.2.1): Anonymous temporary hosting (no account or API key required). Fixed requested retention is 24 hours (86,400 seconds). Application upload cap: 15,998,000 bytes. Returned hosts: basepic.com / www.basepic.com.',
          'Litterbox (https://litterbox.catbox.moe/resources/internals/api.php — upcoming v0.2.1 only, not in published Edge v0.2.0): Anonymous temporary hosting (no account or API key required). Default requested retention is 1 hour (3,600 seconds); supported options are 1, 12, and 24 hours. Application upload cap: 15,000,000 bytes. Returned image host: litter.catbox.moe.',
        ],
        note: 'Public URL & Retention Limitations: Anyone who possesses a returned public image URL may access the uploaded image while the link remains live. Do not upload sensitive, private, or confidential images to public image hosting services. Configured expiration durations are requested values only; UniSearch cannot guarantee provider uptime or verify actual third-party deletion timing. Third-party hosts and search engines also receive standard network metadata (IP address, User-Agent, request headers).',
      },
      {
        title: '5. Built-in & Custom Search Engines',
        paragraphs: [
          'After you confirm a search, the extension opens tabs for your selected built-in engines (such as Google Lens, Bing Visual Search, Yandex Images, TinEye) or custom engines, passing only the encoded public image URL. Custom search engine URL templates must use https:// without embedded credentials or origin-changing placeholders.',
        ],
      },
      {
        title: '6. Authorization, Consent & Control',
        bullets: [
          'First-use consent dialog displays the provider, upload host, retention setting, image preview, and selected engines before uploading.',
          'Choices: Allow Once, Always Allow, Use another eligible provider (when available in Auto mode), and Cancel.',
          'Changing a provider’s retention invalidates incompatible cached URLs and requires fresh authorization.',
          'You may enable Always Ask (prompts even on cache reuse), revoke authorization per provider, or reset all authorizations at any time in Options.',
        ],
      },
      {
        title: '7. User Data Deletion Controls & Limitations',
        table: {
          headers: ['Action', 'What It Deletes Locally', 'Deletes Remote Image?'],
          rows: [
            ['Delete one history entry', 'Removes that entry from uni.history', 'No'],
            ['Clear history', 'Empties uni.history', 'No'],
            ['Revoke provider authorization', 'Removes remembered grant, bumps provider generation, invalidates provider cache rows', 'No'],
            ['Reset all authorizations', 'Clears all remembered grants, bumps global epoch, invalidates cache rows', 'No'],
            ['Remove ImgBB API key', 'Deletes stored key from uni.hosting.v2.creds', 'No'],
            ['Cancel recovery / dismiss error (upcoming v0.2.1)', 'Releases volatile in-memory recovery bytes and clears matching error record', 'No'],
            ['Uninstall extension', 'Browser removes all local extension storage', 'No'],
          ],
          caption: 'Deleting local data or revoking authorization never deletes images already uploaded to ImgBB, BasePic, or (in upcoming v0.2.1) Litterbox.',
        },
      },
      {
        title: '8. Analytics, Advertising & Data Sale',
        bullets: [
          'Zero developer-operated analytics, telemetry, crash reporting, or advertising SDKs.',
          'Zero sale, rental, or transfer of user data to data brokers or advertising networks.',
          'Zero remote executable code or signed remote configuration fetching (disabled in v0.2.0).',
        ],
      },
      {
        title: '9. Store User Data Policy & Limited Use',
        paragraphs: [
          'The use of information received from Google/Chrome APIs adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements. The same data-minimization and explicit-consent controls apply to the Microsoft Edge edition.',
        ],
      },
      {
        title: '10. Third-Party Policies',
        links: [
          { label: 'ImgBB Privacy Policy', url: 'https://imgbb.com/privacy' },
          { label: 'ImgBB Terms of Service', url: 'https://imgbb.com/tos' },
          { label: 'Litterbox / Catbox FAQ & Acceptable Use (upcoming v0.2.1 only)', url: 'https://catbox.moe/faq.php' },
          { label: 'Litterbox / Catbox Legal Terms (upcoming v0.2.1 only)', url: 'https://catbox.moe/legal.php' },
          { label: 'BasePic Privacy Policy', url: 'https://basepic.com/privacy' },
          { label: 'BasePic Terms of Use', url: 'https://basepic.com/terms' },
        ],
        paragraphs: ['Your selected search engines are governed by their own privacy policies and terms.'],
      },
      {
        title: '11. Applicable Privacy Rights, Updates & Contact',
        paragraphs: [
          'Depending on your jurisdiction, you may have rights regarding access, correction, deletion, or objection to processing of personal data. Because UniSearch stores settings and history locally on your browser and does not operate a developer-hosted user database, most data can be viewed or removed directly inside the extension. For data already sent to third-party hosting providers or search engines, requests are subject to those providers’ own policies.',
          `Updates to this policy will be posted at ${CANONICAL_URL}. For privacy questions or requests, contact James LI at ${CONTACT_EMAIL} or open a public issue at ${PUBLIC_ISSUES}.`,
        ],
        note: 'Safety reminder: Do not include API keys, credentials, sensitive screenshots, or private image URLs in public GitHub Issues. Send sensitive details directly by email instead.',
      },
    ],
    backToExtension: 'Back to extension page',
    backToSupport: 'UniSearch Support',
  },
  zh: {
    metaTitle: '隐私政策 — UniSearch – 图片与截图搜索',
    metaDesc: 'UniSearch – 图片与截图搜索浏览器扩展（Google Chrome 与 Microsoft Edge）隐私政策。',
    title: '隐私政策 — UniSearch – 图片与截图搜索（浏览器扩展）',
    intro: '本隐私政策仅适用于 UniSearch – 图片与截图搜索 Chromium 浏览器扩展（涵盖 Microsoft Edge 与 Google Chrome 版本），不适用于独立的 UniSearch Android 应用。下文标注为“即将于 v0.2.1 适用”的条款仅在该版本公开发布后生效；当前已安装 Microsoft Edge v0.2.0 的用户适用 v0.2.0 相关条款。',
    statusBanner: '',
    metadata: [
      { label: '产品名称', value: 'UniSearch – 图片与截图搜索' },
      { label: '版本范围', value: '已上线：v0.2.0（Microsoft Edge） · 即将推出：v0.2.1（图床与稳定性更新）' },
      { label: '适用平台', value: 'Microsoft Edge（v0.2.0 已上线）与 Chrome（即将推出）' },
      { label: '规范网址', value: CANONICAL_URL },
      { label: '运营方', value: 'James LI' },
      { label: '联系邮箱', value: CONTACT_EMAIL, url: `mailto:${CONTACT_EMAIL}` },
      { label: '公开问题反馈', value: PUBLIC_ISSUES, url: PUBLIC_ISSUES },
      { label: '生效日期', value: '2027-01-01（上一版本：2026-12-28）' },
    ],
    switchLabel: 'English privacy policy (default)',
    switchUrl: '/unisearch/privacy/extension/',
    sections: [
      {
        title: '1. 扩展访问的数据',
        paragraphs: ['UniSearch 将被动的本地界面检测与用户主动触发的上传及搜索严格区分：'],
        bullets: [
          'Hover Chip 本地检测（不上传）：开启悬浮搜索按钮（Hover Chip）时，扩展仅在浏览器本地扫描当前网页的 HTTP(S) 图片以定位悬浮按钮。在您点击 Hover Chip 或其他搜索操作之前，不会上传或发送任何图片字节。',
          '用户选中的图片或裁剪截图：仅在您主动发起截图搜索（快速/交互模式）时捕获当前可见标签页画面，不存在连续截屏或后台静默上传。',
          '本地预处理与裁剪：选中的图片或裁剪区域在上传前仅于浏览器内存中本地处理。',
          '来源页面或图片链接：用于本地抓取所选图片并在历史记录中展示来源链接（截图记录仅保存 screenshot: 标签，不保存页面内容）。',
          '返回的公开图片链接：由您授权的图床（已发布的 v0.2.0 为 ImgBB 或 BasePic；即将发布的 v0.2.1 计划加入 Litterbox）返回，并发送给您选择的搜索引擎。当存在有效且已授权的缓存复用记录时，UniSearch 会直接复用缓存的公开链接，无需重新上传。',
          '个人 ImgBB API 密钥（可选）：仅当您选择使用 ImgBB 时由您在设置页手动填入。扩展不内置或共享任何 ImgBB API 密钥。',
          '扩展设置与偏好：图床策略（v0.2.0 为自动 / ImgBB / BasePic；即将发布的 v0.2.1 新增 Litterbox）、各图床保留时长、默认搜索引擎、自定义搜索引擎、Hover Chip 开关、界面语言（en / zh-CN）及授权状态。',
        ],
      },
      {
        title: '2. 本地存储、搜索历史与远端缩略图',
        paragraphs: ['所有持久化数据均通过 chrome.storage.local 存储在您的浏览器本地（在 Chrome 102+ 上限制为 TRUSTED_CONTEXTS，网页内容脚本无法直接读取）：'],
        bullets: [
          '本地不保存原图完整字节或 Base64 缩略图。',
          '搜索历史仅包含：记录 ID、图片 SHA-256 哈希、来源链接或 screenshot: 标签、返回的公开图片链接、所选引擎 ID、创建与过期时间、复用标记及不含密钥的 Hosting V2 溯源信息。',
          '远端历史缩略图请求：打开历史记录页或 Popup 时，浏览器会直接向远端 uploadedImageUrl 发起请求加载缩略图。撤销扩展授权可阻止后续新搜索复用缓存，但在远端链接仍有效期间，不会阻止浏览器渲染已保存的历史缩略图地址。',
          '作用域上传缓存仅包含：图片哈希、图床 ID、授权作用域、安全指纹、图床/密钥代次、全局代次、公开图片链接及保守过期时间。',
          '错误诊断：仅保留最近一条脱敏错误信息、非敏感溯源信息（图床 ID、上传域名、HTTP 状态、操作 ID、入口、模式、MIME 类型、字节数）及时间戳（uni.lastError）。',
        ],
        note: '存储安全说明：浏览器 chrome.storage.local 并非操作系统钥匙串级静态加密存储。',
      },
      {
        title: '3. 易失性恢复缓存（即将于 v0.2.1 提供 — 仅限内存）',
        paragraphs: ['当前已发布的 Edge v0.2.0 不包含此功能。在即将发布的 v0.2.1 中，发生可恢复的上传失败后，UniSearch 可能会在扩展后台内存中临时保留准备上传的图片字节（不保留全屏原始截图），以便您无需重新框选即可主动选择重试、使用所选图床或取消：'],
        bullets: [
          '最长有效期：自首次失败起 120 秒（重试或切换图床均不会延长截止时间）。',
          '容量上限：最多 2 个待恢复会话，总计不超过 32,000,000 字节。',
          '零持久化：恢复图片字节不会写入 chrome.storage、IndexedDB、历史记录、日志或临时文件。',
          '逻辑引用释放：在成功、取消、忽略错误、过期或后台重启时立即释放引用。（UniSearch 不宣称对物理内存进行安全擦除。）',
          '重复副本提示：若上次上传可能已到达图床，重试或切换图床可能会在远端创建另一份临时副本。',
          '无自动重试：所有恢复操作均需用户明确点击并通过正常的图床授权校验。',
        ],
      },
      {
        title: '4. 第三方图床与选择策略（v0.2.0 与即将发布的 v0.2.1 对比）',
        paragraphs: [
          '当前已上线的 v0.2.0（Microsoft Edge）支持 ImgBB（需配置个人 API 密钥）→ BasePic（匿名，无需 API 密钥）。',
          '即将于 v0.2.1 适用（仅在该版本公开发布后生效）：计划在自动（Auto）模式下按 ImgBB → Litterbox → BasePic 顺序选择，并对后续自动模式搜索启用临时内存冷却机制（不发起后台探测，也不在请求可能已到达图床后静默重试）。',
        ],
        bullets: [
          'ImgBB（https://api.imgbb.com/1/upload — v0.2.0 与 v0.2.1）：需使用您的个人 API 密钥。默认请求保留 600 秒（可在设置中调整）。返回图片域名：i.ibb.co。',
          'BasePic（https://basepic.com/api/v1/images — v0.2.0 与 v0.2.1）：匿名临时图床（无需账号或 API 密钥）。固定请求保留 24 小时（86,400 秒）。应用层大小上限：15,998,000 字节。返回图片域名：basepic.com / www.basepic.com。',
          'Litterbox（https://litterbox.catbox.moe/resources/internals/api.php — 仅限即将发布的 v0.2.1，不包含在已发布的 Edge v0.2.0 中）：匿名临时图床（无需账号或 API 密钥）。默认请求保留 1 小时（3,600 秒），可选 1、12 或 24 小时。应用层大小上限：15,000,000 字节。返回图片域名：litter.catbox.moe。',
        ],
        note: '公开链接与保留时长限制：在链接有效期内，任何持有该公开图片 URL 的人均可能访问已上传图片。请勿将敏感、私密或机密图片上传至公共图床服务。配置的过期时长仅为请求值，UniSearch 无法保证图床持续可用或验证第三方实际完成删除的时间。第三方图床与搜索引擎会按常规网络请求接收 IP 地址、User-Agent 等元数据。',
      },
      {
        title: '5. 内置与自定义搜索引擎',
        paragraphs: [
          '在您确认搜索后，扩展会打开您选中的内置引擎（如 Google Lens、Bing Visual Search、Yandex Images、TinEye）或自定义引擎标签页，并仅传递编码后的公开图片链接。自定义搜索引擎 URL 模板要求使用 https:// 且禁止内嵌凭证或可篡改来源的占位符。',
        ],
      },
      {
        title: '6. 授权、同意与用户控制',
        bullets: [
          '首次使用授权弹窗会在上传前展示目标图床、上传域名、保留时长、图片预览及目标搜索引擎。',
          '可选操作：仅允许本次、始终允许、改用其他可用图床（自动模式且存在其他候选时）、取消。',
          '修改图床保留时长会使不兼容的缓存链接失效并要求重新授权。',
          '您可随时开启每次询问（即使命中缓存也会提示）、按图床撤销授权或重置全部授权。',
        ],
      },
      {
        title: '7. 数据删除控制与限制',
        table: {
          headers: ['操作', '本地删除内容', '是否删除远端图片'],
          rows: [
            ['删除单条历史', '从 uni.history 移除该条记录', '否'],
            ['清空历史', '清空 uni.history', '否'],
            ['撤销图床授权', '移除已记住的授权、递增图床代次并使对应缓存失效', '否'],
            ['重置全部授权', '清空全部授权、递增全局代次并使缓存失效', '否'],
            ['移除 ImgBB API 密钥', '从 uni.hosting.v2.creds 删除密钥', '否'],
            ['取消恢复 / 忽略错误（即将于 v0.2.1 提供）', '释放易失性内存中的恢复字节并清除匹配错误记录', '否'],
            ['卸载扩展', '浏览器清除全部本地扩展存储', '否'],
          ],
          caption: '删除本地数据或撤销授权不会删除已上传至 ImgBB、BasePic 或（即将发布的 v0.2.1 中）Litterbox 的图片。',
        },
      },
      {
        title: '8. 统计分析、广告与数据出售',
        bullets: [
          '零开发者运营的统计分析、遥测、崩溃上报或广告 SDK。',
          '零出售、出租或向数据经纪商转让用户数据。',
          '零远程可执行代码，且远程签名配置在 v0.2.0 中处于关闭状态。',
        ],
      },
      {
        title: '9. 应用商店用户数据政策与有限使用声明',
        paragraphs: [
          '扩展对从 Google/Chrome API 获取信息的使用遵守《Chrome 网上应用店用户数据政策》，包括 Limited Use（有限使用）要求。Microsoft Edge 版本遵循相同的数据最小化与明确授权控制。',
        ],
      },
      {
        title: '10. 第三方政策',
        links: [
          { label: 'ImgBB 隐私政策', url: 'https://imgbb.com/privacy' },
          { label: 'ImgBB 服务条款', url: 'https://imgbb.com/tos' },
          { label: 'Litterbox / Catbox FAQ 与使用规范（仅限即将发布的 v0.2.1）', url: 'https://catbox.moe/faq.php' },
          { label: 'Litterbox / Catbox 法律条款（仅限即将发布的 v0.2.1）', url: 'https://catbox.moe/legal.php' },
          { label: 'BasePic 隐私政策', url: 'https://basepic.com/privacy' },
          { label: 'BasePic 服务条款', url: 'https://basepic.com/terms' },
        ],
        paragraphs: ['您所选择的搜索引擎适用其各自的隐私政策与条款。'],
      },
      {
        title: '11. 适用隐私权利、政策更新与联系',
        paragraphs: [
          '根据您所在地区的适用法律，您可能享有访问、更正、删除或反对处理个人数据的权利。由于 UniSearch 仅在浏览器本地保存设置与历史记录，不运营开发者托管的用户数据库，绝大多数数据可直接在扩展内查看或删除。对于已发送至第三方图床或搜索引擎的数据，相关请求适用各服务商自身政策。',
          `本政策更新将发布于 ${CANONICAL_URL}。如有隐私疑问或请求，请联系 James LI（${CONTACT_EMAIL}）或前往 ${PUBLIC_ISSUES} 提交公开反馈。`,
        ],
        note: '安全提示：请勿在公开 GitHub Issue 中包含 API 密钥、凭证、敏感截图或私密图片链接。敏感信息请直接通过邮箱发送。',
      },
    ],
    backToExtension: '返回扩展产品页',
    backToSupport: 'UniSearch 支持与反馈',
  },
};
