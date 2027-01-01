import type { Locale } from './routes.ts';

export const UNISEARCH_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.joopererer.unisearch';
export const UNISEARCH_EDGE_URL =
  'https://microsoftedge.microsoft.com/addons/detail/mnfglmmbcnenbkejhdgoejmleefmdobk';
export const UNISEARCH_DOCS_URL = 'https://github.com/joopererer/unisearch-docs';
export const UNISEARCH_ISSUES_URL = 'https://github.com/joopererer/unisearch-docs/issues';
export const UNISEARCH_CONTACT_EMAIL = 'joopererer@gmail.com';

interface ProductSectionCopy {
  eyebrow: string;
  title: string;
  summary: string;
  features: readonly string[];
  primaryCta: string;
  secondaryCta: string;
}

interface UniSearchLocaleCopy {
  nav: {
    hub: string;
    android: string;
    extension: string;
    privacy: string;
    support: string;
  };
  hub: {
    metaTitle: string;
    metaDesc: string;
    eyebrow: string;
    title: string;
    intro: string;
    android: ProductSectionCopy;
    extension: ProductSectionCopy & { comingSoon: string };
    supportCallout: string;
  };
  android: {
    metaTitle: string;
    metaDesc: string;
    eyebrow: string;
    title: string;
    intro: string;
    status: string;
    playCta: string;
    projectDetailCta: string;
    featuresTitle: string;
    features: readonly string[];
    privacyNote: string;
    privacyAction: string;
    galleryTitle: string;
    supportLink: string;
  };
  extension: {
    metaTitle: string;
    metaDesc: string;
    eyebrow: string;
    title: string;
    intro: string;
    versionLabel: string;
    edgeCta: string;
    chromeStatus: string;
    edgeStatus: string;
    comingSoonNote: string;
    featuresTitle: string;
    features: readonly { title: string; detail: string }[];
    privacyTitle: string;
    privacySummary: string;
    privacyEn: string;
    privacyZh: string;
    docsLink: string;
    supportLink: string;
    visualTitle: string;
    visualNote: string;
    promoPath: string;
    promoAlt: string;
    screenshotsNote: string;
  };
  support: {
    metaTitle: string;
    metaDesc: string;
    eyebrow: string;
    title: string;
    intro: string;
    channelsTitle: string;
    docsLabel: string;
    docsDesc: string;
    issuesLabel: string;
    issuesDesc: string;
    emailLabel: string;
    emailDesc: string;
    policiesTitle: string;
    extPrivacyEn: string;
    extPrivacyZh: string;
    androidNote: string;
    bugGuideTitle: string;
    bugGuide: readonly string[];
    safetyNotice: string;
  };
}

export const uniSearchCopy = {
  en: {
    nav: {
      hub: 'UniSearch Hub',
      android: 'Android App',
      extension: 'Browser Extension',
      privacy: 'Extension Privacy',
      support: 'Support',
    },
    hub: {
      metaTitle: 'UniSearch · Product Hub',
      metaDesc: 'Unified product hub for UniSearch on Android (local AI photo search & OCR) and the UniSearch Chromium browser extension (reverse image & screenshot search).',
      eyebrow: 'Product family',
      title: 'UniSearch',
      intro: 'Two complementary tools for finding visual matches: a local-first Android photo search app and a Chromium browser extension for reverse image and screenshot search.',
      android: {
        eyebrow: 'Mobile · Released',
        title: 'UniSearch for Android',
        summary: 'Search your local photo library using on-device AI, find similar images, run web reverse image search, and extract text with offline OCR.',
        features: [
          'On-device local AI semantic photo search',
          'Similar image search across your device library',
          'Web image search integration',
          'Offline OCR text extraction',
        ],
        primaryCta: 'Explore Android app',
        secondaryCta: 'Google Play',
      },
      extension: {
        eyebrow: 'Browser · Edge v0.2.0 — Available',
        title: 'UniSearch – Image & Screenshot Search',
        summary: 'Reverse search web images and frozen-frame screenshots across multiple search engines with interactive cropping and explicit upload consent controls.',
        features: [
          'Reverse image search from context menu or Hover Chip',
          'Freeze-first screenshot search for moving video frames',
          'Interactive crop selection with multi-engine dispatch',
          'No API key required for supported anonymous providers (ImgBB / BasePic in v0.2.0; more flexible hosting in upcoming v0.2.1)',
          'Local search history with SHA-256 scoped cache reuse',
        ],
        primaryCta: 'Explore extension',
        secondaryCta: 'Extension privacy policy',
        comingSoon: 'Microsoft Edge: v0.2.0 — Available · Chrome: Coming soon',
      },
      supportCallout: 'Need help, documentation, or bug reporting for either edition?',
    },
    android: {
      metaTitle: 'UniSearch for Android',
      metaDesc: 'Local AI photo search, similar image search, web image search, and offline OCR for Android.',
      eyebrow: 'UniSearch · Android',
      title: 'UniSearch for Android',
      intro: 'A Flutter Android app built for private, on-device photo discovery—combining local semantic AI search, similar image matching, web image search, and offline OCR.',
      status: 'Available on Google Play',
      playCta: 'Get it on Google Play',
      projectDetailCta: 'View portfolio case study',
      featuresTitle: 'Core capabilities',
      features: [
        'Local AI photo search powered by on-device models without uploading your library.',
        'Similar image search to group or locate visually related photos on your phone.',
        'Web image search when you want to look up an image online.',
        'Offline OCR for extracting text from receipts, notes, and screenshots.',
      ],
      privacyNote: 'The Android app and the browser extension maintain separate privacy policies. This page does not share data practices with the Chromium extension.',
      privacyAction: 'View extension privacy policy (separate)',
      galleryTitle: 'Android app screenshots',
      supportLink: 'Visit UniSearch Support',
    },
    extension: {
      metaTitle: 'UniSearch – Image & Screenshot Search (Browser Extension)',
      metaDesc: 'Reverse search images and video screenshots across multiple search engines with freeze-first cropping and explicit upload consent controls.',
      eyebrow: 'UniSearch · Browser Extension',
      title: 'UniSearch – Image & Screenshot Search',
      intro: 'Reverse search any web image or video frame screenshot across multiple search engines in one streamlined workflow—built for Chromium browsers (Google Chrome and Microsoft Edge).',
      versionLabel: 'Microsoft Edge: v0.2.0 — Available',
      edgeCta: 'Get it for Edge',
      chromeStatus: 'Chrome — Coming soon',
      edgeStatus: 'Upcoming: v0.2.1 — Image Hosting & Reliability Update',
      comingSoonNote: 'Install v0.2.0 on Microsoft Edge today. v0.2.1 (Image Hosting & Reliability Update) is upcoming, and Chrome support is coming soon.',
      featuresTitle: 'Key features',
      features: [
        { title: 'Freeze-first screenshot search', detail: 'Freeze the visible frame before drawing your crop, making it easy to capture moving video frames accurately.' },
        { title: 'Quick & interactive crop modes', detail: 'Trigger a fast screenshot search or refine your region with move, 8-handle resize, and live preview.' },
        { title: 'Right-click & Hover Chip', detail: 'Search webpage images from the context menu or an optional floating Hover Chip (live toggleable).' },
        { title: 'Multi-engine dispatch', detail: 'Open Google Lens, Bing, Yandex, TinEye, or HTTPS-validated custom search engines from a single upload.' },
        { title: 'Image hosting & explicit control', detail: 'No API key required for supported anonymous providers. Current v0.2.0 supports ImgBB (personal key required) and BasePic (24h). Upcoming v0.2.1 brings more flexible image hosting while keeping explicit user control over uploads.' },
        { title: 'Local history & upcoming reliability updates', detail: 'SHA-256 scoped cache avoids duplicate uploads with zero full-resolution image bytes stored locally. Upcoming v0.2.1 adds improved upload recovery (120s in-memory max, 2 sessions / 32 MB) and clearer errors.' },
      ],
      privacyTitle: 'Privacy & data controls',
      privacySummary: 'The browser extension contains zero analytics, zero telemetry, and zero advertising SDKs. Current v0.2.0 uploads only user-selected images to ImgBB or BasePic; upcoming v0.2.1 provisions are labeled separately in the privacy policy.',
      privacyEn: 'Privacy Policy (English — default)',
      privacyZh: '隐私政策（简体中文）',
      docsLink: 'Public documentation',
      supportLink: 'Support & issue tracker',
      visualTitle: 'Preview & graphics',
      visualNote: 'Official extension icon and promotional banner for UniSearch – Image & Screenshot Search.',
      promoPath: '/images/projects/unisearch-extension/promo-marquee-en.png',
      promoAlt: 'UniSearch – Image & Screenshot Search promotional banner',
      screenshotsNote: 'Interface screenshots will be published alongside the public store release.',
    },
    support: {
      metaTitle: 'UniSearch Support',
      metaDesc: 'Public documentation, issue tracker, privacy policies, and bug-reporting guidance for UniSearch Android and Browser Extension.',
      eyebrow: 'UniSearch · Support',
      title: 'UniSearch Support',
      intro: 'Get help with both UniSearch for Android and the UniSearch – Image & Screenshot Search browser extension.',
      channelsTitle: 'Support channels',
      docsLabel: 'Public documentation repository',
      docsDesc: 'Guides, release notes, and public reference docs.',
      issuesLabel: 'Public issue tracker (GitHub Issues)',
      issuesDesc: 'Report bugs or request features for UniSearch Android or the browser extension.',
      emailLabel: 'Direct support email',
      emailDesc: 'Use email for privacy inquiries, sensitive reports, or anything that should not be posted publicly.',
      policiesTitle: 'Privacy policies',
      extPrivacyEn: 'Extension Privacy Policy (English)',
      extPrivacyZh: '扩展隐私政策（简体中文）',
      androidNote: 'The Android application maintains a separate privacy scope from the browser extension. Contact joopererer@gmail.com for Android privacy questions.',
      bugGuideTitle: 'How to report a bug',
      bugGuide: [
        'Specify the product edition: Android app or Browser extension (v0.2.0).',
        'Include your browser or Android version and OS.',
        'Describe clear steps to reproduce, expected behavior, and actual behavior.',
        'Include only sanitized error messages when relevant.',
      ],
      safetyNotice: 'Please do not post API keys, private image URLs, account credentials, or sensitive screenshots in public GitHub issues. Send sensitive details directly by email instead.',
    },
  },
  fr: {
    nav: {
      hub: 'Espace UniSearch',
      android: 'App Android',
      extension: 'Extension navigateur',
      privacy: 'Confidentialité (extension)',
      support: 'Support',
    },
    hub: {
      metaTitle: 'UniSearch · Espace produit',
      metaDesc: 'Présentation unifiée d’UniSearch : l’application Android (recherche photo IA locale et OCR) et l’extension Chromium (recherche inversée et capture d’écran).',
      eyebrow: 'Gamme de produits',
      title: 'UniSearch',
      intro: 'Deux outils complémentaires pour la recherche visuelle : une application Android axée sur l’IA locale et une extension navigateur Chromium pour la recherche d’images inversée et par capture.',
      android: {
        eyebrow: 'Mobile · Publiée',
        title: 'UniSearch pour Android',
        summary: 'Recherchez dans votre galerie locale grâce à l’IA embarquée, trouvez des images similaires, lancez des recherches web et extrayez du texte par OCR hors ligne.',
        features: [
          'Recherche photo sémantique par IA locale',
          'Recherche d’images similaires sur l’appareil',
          'Recherche d’images sur le web',
          'OCR hors ligne',
        ],
        primaryCta: 'Découvrir l’app Android',
        secondaryCta: 'Google Play',
      },
      extension: {
        eyebrow: 'Navigateur · Edge v0.2.0 — Disponible',
        title: 'UniSearch – Recherche d’image et de capture',
        summary: 'Recherche inversée d’images web et de captures vidéo gelées sur plusieurs moteurs, avec recadrage interactif et contrôle explicite du consentement d’envoi.',
        features: [
          'Recherche inversée depuis le menu contextuel ou le bouton flottant',
          'Capture gelée pour recadrer précisément une image vidéo en mouvement',
          'Sélection interactive et envoi vers plusieurs moteurs',
          'Aucune clé API requise pour les hébergeurs anonymes compatibles (ImgBB / BasePic en v0.2.0 ; hébergement plus flexible dans la v0.2.1 à venir)',
          'Historique local et cache SHA-256 cloisonné par hébergeur',
        ],
        primaryCta: 'Découvrir l’extension',
        secondaryCta: 'Politique de confidentialité (EN)',
        comingSoon: 'Microsoft Edge : v0.2.0 — Disponible · Chrome : Bientôt disponible',
      },
      supportCallout: 'Besoin d’aide, de documentation ou de signaler un bug ?',
    },
    android: {
      metaTitle: 'UniSearch pour Android',
      metaDesc: 'Recherche photo IA locale, images similaires, recherche web et OCR hors ligne pour Android.',
      eyebrow: 'UniSearch · Android',
      title: 'UniSearch pour Android',
      intro: 'Une application Android Flutter conçue pour retrouver vos photos localement grâce à l’IA embarquée, la recherche par similarité, la recherche web et l’OCR hors ligne.',
      status: 'Disponible sur Google Play',
      playCta: 'Ouvrir sur Google Play',
      projectDetailCta: 'Voir la fiche projet',
      featuresTitle: 'Fonctionnalités principales',
      features: [
        'Recherche photo par IA locale exécutée directement sur l’appareil.',
        'Recherche d’images similaires dans votre bibliothèque locale.',
        'Recherche d’images sur le web lorsque vous souhaitez identifier une image en ligne.',
        'OCR hors ligne pour extraire le texte de reçus, notes ou captures.',
      ],
      privacyNote: 'L’application Android et l’extension navigateur ont des politiques de confidentialité distinctes.',
      privacyAction: 'Consulter la politique de l’extension (EN)',
      galleryTitle: 'Captures de l’application Android',
      supportLink: 'Accéder au support UniSearch',
    },
    extension: {
      metaTitle: 'UniSearch – Extension navigateur',
      metaDesc: 'Recherche inversée d’images et de captures vidéo sur plusieurs moteurs avec recadrage gelé et consentement explicite.',
      eyebrow: 'UniSearch · Extension navigateur',
      title: 'UniSearch – Image & Screenshot Search',
      intro: 'Recherchez n’importe quelle image web ou capture vidéo sur plusieurs moteurs depuis Google Chrome ou Microsoft Edge.',
      versionLabel: 'Microsoft Edge : v0.2.0 — Disponible',
      edgeCta: 'Installer sur Edge',
      chromeStatus: 'Chrome — Bientôt disponible',
      edgeStatus: 'À venir : v0.2.1 — Hébergement et fiabilité',
      comingSoonNote: 'Installez la v0.2.0 sur Microsoft Edge dès aujourd’hui. La mise à jour v0.2.1 (hébergement d’images et fiabilité) arrive prochainement, et la version Chrome est bientôt disponible.',
      featuresTitle: 'Fonctionnalités clés',
      features: [
        { title: 'Capture gelée d’abord', detail: 'Fige l’image visible avant le recadrage pour capturer facilement une image vidéo en mouvement.' },
        { title: 'Modes rapide et interactif', detail: 'Lancez une recherche directe ou ajustez la sélection avec aperçu en temps réel.' },
        { title: 'Clic droit et bouton flottant', detail: 'Recherchez depuis le menu contextuel ou le bouton Hover Chip optionnel.' },
        { title: 'Multi-moteurs', detail: 'Ouvrez Google Lens, Bing, Yandex, TinEye ou vos moteurs personnalisés HTTPS.' },
        { title: 'Hébergement et contrôle explicite', detail: 'Aucune clé API requise pour les hébergeurs anonymes compatibles. La v0.2.0 prend en charge ImgBB (clé personnelle) et BasePic (24h). La v0.2.1 à venir apporte un hébergement plus flexible tout en gardant un contrôle explicite des envois.' },
        { title: 'Historique local et fiabilité à venir', detail: 'Cache SHA-256 sans stockage persistant des images complètes. La v0.2.1 à venir améliore la reprise d’envoi (120s en mémoire, 2 sessions / 32 Mo max) et rend les erreurs plus claires.' },
      ],
      privacyTitle: 'Confidentialité et contrôle',
      privacySummary: 'L’extension navigateur ne contient ni analytique, ni télémétrie, ni publicité. La v0.2.0 envoie uniquement les images sélectionnées vers ImgBB ou BasePic ; les dispositions de la v0.2.1 à venir sont précisées séparément dans la politique de confidentialité.',
      privacyEn: 'Politique de confidentialité (anglais — référence)',
      privacyZh: 'Politique de confidentialité (chinois simplifié)',
      docsLink: 'Documentation publique',
      supportLink: 'Support et suivi des problèmes',
      visualTitle: 'Aperçu et visuels',
      visualNote: 'Icône officielle et bannière promotionnelle d’UniSearch – Image & Screenshot Search.',
      promoPath: '/images/projects/unisearch-extension/promo-marquee-en.png',
      promoAlt: 'Bannière promotionnelle UniSearch – Image & Screenshot Search',
      screenshotsNote: 'Les captures d’écran seront publiées lors de la mise en ligne sur les boutiques.',
    },
    support: {
      metaTitle: 'Support UniSearch',
      metaDesc: 'Documentation publique, suivi des problèmes, politiques de confidentialité et guide de signalement pour UniSearch.',
      eyebrow: 'UniSearch · Support',
      title: 'Support UniSearch',
      intro: 'Retrouvez les ressources d’aide pour UniSearch Android et l’extension navigateur.',
      channelsTitle: 'Canaux de support',
      docsLabel: 'Dépôt de documentation publique',
      docsDesc: 'Guides, notes de version et documentation de référence.',
      issuesLabel: 'Suivi public des bugs (GitHub Issues)',
      issuesDesc: 'Signalez un bug ou proposez une amélioration pour Android ou l’extension.',
      emailLabel: 'Contact e-mail direct',
      emailDesc: 'Pour les questions de confidentialité ou toute information sensible à ne pas publier.',
      policiesTitle: 'Politiques de confidentialité',
      extPrivacyEn: 'Politique de confidentialité de l’extension (EN)',
      extPrivacyZh: 'Politique de confidentialité de l’extension (ZH)',
      androidNote: 'L’application Android dispose d’un périmètre de confidentialité distinct de l’extension navigateur. Écrivez à joopererer@gmail.com pour toute question.',
      bugGuideTitle: 'Signaler un bug',
      bugGuide: [
        'Précisez l’édition : application Android ou extension navigateur (v0.2.0).',
        'Indiquez la version du navigateur ou d’Android ainsi que le système.',
        'Décrivez les étapes pour reproduire, le comportement attendu et le résultat observé.',
        'Ajoutez uniquement des messages d’erreur expurgés.',
      ],
      safetyNotice: 'Ne publiez jamais de clé API, d’URL d’image privée, d’identifiant ou de capture sensible dans un ticket GitHub public.',
    },
  },
  zh: {
    nav: {
      hub: 'UniSearch 产品中心',
      android: 'Android 应用',
      extension: '浏览器扩展',
      privacy: '扩展隐私政策',
      support: '支持与反馈',
    },
    hub: {
      metaTitle: 'UniSearch · 产品中心',
      metaDesc: 'UniSearch 统一产品中心：涵盖 Android 本地 AI 搜图应用与 Chromium 浏览器以图搜图/截图扩展。',
      eyebrow: '产品系列',
      title: 'UniSearch',
      intro: '两款互补的视觉搜索工具：面向手机端本地 AI 搜图的 Android 应用，以及面向桌面浏览器的以图搜图与截图搜索扩展。',
      android: {
        eyebrow: '移动端 · 已发布',
        title: 'UniSearch Android 应用',
        summary: '使用端侧本地 AI 搜索手机相册、查找相似图片、调用网页搜图，并支持离线 OCR 文字提取。',
        features: [
          '端侧本地 AI 语义搜图',
          '设备相册相似图片搜索',
          '网页反向图片搜索',
          '离线 OCR 文字识别',
        ],
        primaryCta: '了解 Android 应用',
        secondaryCta: 'Google Play',
      },
      extension: {
        eyebrow: '浏览器 · Edge v0.2.0 — 已上线',
        title: 'UniSearch – 图片与截图搜索',
        summary: '在多个搜索引擎中反向搜索网页图片或先冻结后裁剪的视频截图，提供透明的图床上传授权控制。',
        features: [
          '右键菜单与悬浮按钮反向以图搜图',
          '先冻结画面再框选（适用于动态视频帧）',
          '交互式裁剪选区与多引擎同时打开',
          '支持的匿名图床无需 API 密钥（v0.2.0 为 ImgBB / BasePic；即将推出的 v0.2.1 支持更灵活的图床选择）',
          '本地搜索历史与 SHA-256 作用域缓存复用',
        ],
        primaryCta: '了解浏览器扩展',
        secondaryCta: '扩展隐私政策',
        comingSoon: 'Microsoft Edge：v0.2.0 — 已上线 · Chrome：即将推出',
      },
      supportCallout: '需要文档、使用帮助或反馈问题？',
    },
    android: {
      metaTitle: 'UniSearch Android 应用',
      metaDesc: 'Android 端本地 AI 搜图、相似图片搜索、网页搜图与离线 OCR。',
      eyebrow: 'UniSearch · Android',
      title: 'UniSearch Android 应用',
      intro: '基于 Flutter 的 Android 应用，聚焦私密、端侧本地 AI 相册搜索、相似图片匹配、网页搜图与离线 OCR。',
      status: '已在 Google Play 发布',
      playCta: '前往 Google Play',
      projectDetailCta: '查看作品集项目详情',
      featuresTitle: '核心能力',
      features: [
        '端侧本地 AI 语义搜图，无需上传手机相册即可检索。',
        '本地相册相似图片搜索，快速定位视觉相近的照片。',
        '支持发起网页以图搜图。',
        '离线 OCR 提取收据、笔记和截图中的文字。',
      ],
      privacyNote: 'Android 应用与浏览器扩展使用各自独立的隐私政策，互不混淆。',
      privacyAction: '查看浏览器扩展隐私政策（独立）',
      galleryTitle: 'Android 应用实拍截图',
      supportLink: '前往 UniSearch 支持页',
    },
    extension: {
      metaTitle: 'UniSearch – 图片与截图搜索（浏览器扩展）',
      metaDesc: '支持先冻结后裁剪、多搜索引擎并发及图床上传授权控制的 Chromium 浏览器扩展。',
      eyebrow: 'UniSearch · 浏览器扩展',
      title: 'UniSearch – 图片与截图搜索',
      intro: '在 Google Chrome 与 Microsoft Edge 中快速将网页图片或动态视频截图发送至多个反向图片搜索引擎。',
      versionLabel: 'Microsoft Edge：v0.2.0 — 已上线',
      edgeCta: '在 Edge 中安装',
      chromeStatus: 'Chrome — 即将推出',
      edgeStatus: '即将推出：v0.2.1 — 图床与稳定性更新',
      comingSoonNote: '现可在 Microsoft Edge 安装 v0.2.0。v0.2.1（图床与稳定性更新）即将推出，Chrome 版本亦在筹备中。',
      featuresTitle: '核心功能',
      features: [
        { title: '先冻结后截图', detail: '开始框选前冻结当前可见画面，方便精准截取动态视频帧。' },
        { title: '快速与交互双模式', detail: '快速模式直达默认引擎；交互模式支持拖动、八向缩放与实时预览。' },
        { title: '右键与悬浮按钮', detail: '支持右键菜单搜图与可选悬浮按钮 Hover Chip（即时开关）。' },
        { title: '多引擎搜索', detail: '一次上传即可打开 Google Lens、Bing、Yandex、TinEye 或仅 HTTPS 的自定义引擎。' },
        { title: '图床选择与明确授权', detail: '支持的匿名图床无需 API 密钥。当前 v0.2.0 支持 ImgBB（需个人密钥）与 BasePic（24h）；即将推出的 v0.2.1 将提供更灵活的图床选项，并保持上传前由用户明确授权。' },
        { title: '本地历史与即将推出的稳定性改进', detail: 'SHA-256 作用域缓存减少重复上传，本地不保存原图字节。即将推出的 v0.2.1 将改进上传恢复（内存保留最长 120 秒、2 个会话 / 32 MB）并提供更清晰的错误提示。' },
      ],
      privacyTitle: '隐私与数据控制',
      privacySummary: '浏览器扩展本身零统计分析、零遥测、零广告 SDK。当前 v0.2.0 仅将所选图片上传至 ImgBB 或 BasePic；即将推出的 v0.2.1 相关说明在隐私政策中单独标明。',
      privacyEn: 'Privacy Policy (English — default)',
      privacyZh: '隐私政策（简体中文）',
      docsLink: '公开文档仓库',
      supportLink: '支持与问题反馈',
      visualTitle: '界面与宣传图',
      visualNote: 'UniSearch – 图片与截图搜索官方图标与宣传横幅。',
      promoPath: '/images/projects/unisearch-extension/promo-marquee-zh-CN.png',
      promoAlt: 'UniSearch – 图片与截图搜索宣传横幅',
      screenshotsNote: '界面截图将在商店正式发布时同步更新。',
    },
    support: {
      metaTitle: 'UniSearch 支持与反馈',
      metaDesc: 'UniSearch Android 与浏览器扩展的公开文档、问题反馈入口、隐私政策与提交指南。',
      eyebrow: 'UniSearch · 支持',
      title: 'UniSearch 支持与反馈',
      intro: '集中获取 UniSearch Android 应用与浏览器扩展的文档、隐私政策及反馈渠道。',
      channelsTitle: '支持渠道',
      docsLabel: '公开文档仓库',
      docsDesc: '使用说明、版本记录与公开参考文档。',
      issuesLabel: '公开问题反馈（GitHub Issues）',
      issuesDesc: '提交 Android 应用或浏览器扩展的 Bug 报告与功能建议。',
      emailLabel: '支持联系邮箱',
      emailDesc: '用于隐私咨询或不宜公开提交的敏感问题。',
      policiesTitle: '隐私政策',
      extPrivacyEn: '扩展隐私政策（English）',
      extPrivacyZh: '扩展隐私政策（简体中文）',
      androidNote: 'Android 应用与浏览器扩展适用独立的隐私范围。Android 隐私相关问题请联系 joopererer@gmail.com。',
      bugGuideTitle: '如何提交 Bug 报告',
      bugGuide: [
        '注明产品版本：Android 应用或浏览器扩展（v0.2.0）。',
        '填写浏览器或 Android 版本及操作系统信息。',
        '描述清晰的复现步骤、预期行为与实际结果。',
        '如附带错误信息，请先脱敏。',
      ],
      safetyNotice: '请勿在公开 GitHub Issue 中粘贴 API 密钥、私密图片链接、账号凭证或敏感截图。敏感信息请通过邮箱直接联系。',
    },
  },
} satisfies Record<Locale, UniSearchLocaleCopy>;
