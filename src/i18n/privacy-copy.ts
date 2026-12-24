import type { Locale } from './routes.ts';

interface PrivacyCopy {
  title: string;
  intro: string;
  sections: readonly { title: string; text: string }[];
  contact: string;
  provider: string;
  regulator: string;
}

export const privacyCopy = {
  en: {
    title: 'Portfolio privacy notice',
    intro: 'How this portfolio uses optional audience measurement and how you can control it.',
    sections: [
      {
        title: 'Purpose and consent',
        text: 'Audience measurement helps understand how visitors use the portfolio and improve its pages and navigation. It is optional and starts only when you actively allow it. You can use the site, preview documents and download files with analytics off.',
      },
      {
        title: 'What is measured',
        text: 'If you agree, pageviews include the site and canonical page path, referring site, browser language and screen size. Interaction counts may include views of a project or online résumé, outbound link clicks, PDF preview or download clicks, gallery opens, video starts and the type of contact link clicked. Events may include the published project identifier, content language, store platform or public PDF version. Analytics does not send search terms, URL query parameters, document contents, contact details or a visitor account identifier. Session recording and advertising tracking are off.',
      },
      {
        title: 'Service provider, location and retention',
        text: 'Umami Software, Inc. provides Umami Cloud. The service receives connection information such as IP address and browser user agent to handle requests and derive approximate location and device information. Umami offers EU and US analytics storage. The storage region for this site is pending confirmation, and production analytics will stay off until the selected region is confirmed and published here. The published Hobby plan retains analytics for six months. Infrastructure and security processing may occur outside the storage region, with separate retention for operational logs or backups under the provider’s terms.',
      },
      {
        title: 'Your choices and rights',
        text: 'Open Analytics privacy in the footer to refuse or withdraw. When analytics is available, you can also allow it there. The browser stores your choice for 180 days. Withdrawal stops future measurement and does not erase data already sent. You may contact the portfolio about applicable rights, including access, correction, erasure, restriction and portability. You can also lodge a complaint with the French data protection authority, the CNIL.',
      },
    ],
    contact: 'Portfolio privacy contact',
    provider: 'Umami privacy policy',
    regulator: 'Contact the CNIL',
  },
  fr: {
    title: 'Confidentialité du portfolio',
    intro: 'La mesure d’audience de ce portfolio est facultative. Vous pouvez choisir de l’activer et modifier ce choix.',
    sections: [
      {
        title: 'Finalité et consentement',
        text: 'La mesure d’audience sert à comprendre l’usage du portfolio et à améliorer ses pages et sa navigation. Elle démarre uniquement avec votre accord explicite. Vous pouvez consulter le site, prévisualiser et télécharger les documents lorsque la mesure est désactivée.',
      },
      {
        title: 'Données mesurées',
        text: 'Avec votre accord, les vues comprennent le site et le chemin canonique de la page, le site référent, la langue du navigateur et la taille de l’écran. Les interactions mesurées peuvent inclure la consultation d’un projet ou du CV en ligne, les clics vers des sites externes, la prévisualisation ou le téléchargement d’un PDF, l’ouverture d’une galerie, le démarrage d’une vidéo et le type de lien de contact utilisé. Un événement peut comprendre l’identifiant public du projet, la langue du contenu, la plateforme de la boutique ou la version publique du PDF. Les termes de recherche, paramètres d’URL, contenus des documents, coordonnées et identifiants de compte des visiteurs ne sont pas transmis aux statistiques. L’enregistrement de sessions et le suivi publicitaire sont désactivés.',
      },
      {
        title: 'Prestataire, localisation et conservation',
        text: 'Umami Software, Inc. fournit le service Umami Cloud. Il reçoit des informations de connexion, comme l’adresse IP et l’agent utilisateur, pour traiter les requêtes et déduire une localisation approximative et le type d’appareil. Umami propose un stockage des statistiques dans l’Union européenne ou aux États-Unis. La région de ce site reste à confirmer. La mesure en production restera désactivée jusqu’à la confirmation et la publication de cette information ici. Selon l’offre Hobby publiée, les statistiques sont conservées six mois. Certains traitements d’infrastructure et de sécurité peuvent avoir lieu hors de la région de stockage. Les journaux techniques et sauvegardes peuvent suivre les durées prévues par le prestataire.',
      },
      {
        title: 'Vos choix et vos droits',
        text: 'Ouvrez « Confidentialité des statistiques » en bas de page pour refuser ou retirer votre accord. Lorsque la mesure est proposée, vous pouvez aussi l’accepter à cet endroit. Votre navigateur conserve votre choix pendant 180 jours. Le retrait arrête les futures mesures et ne supprime pas les données déjà transmises. Vous pouvez contacter le portfolio pour exercer vos droits applicables, notamment d’accès, de rectification, d’effacement, de limitation et de portabilité, ou adresser une réclamation à la CNIL.',
      },
    ],
    contact: 'Contact confidentialité du portfolio',
    provider: 'Politique de confidentialité d’Umami',
    regulator: 'Contacter la CNIL',
  },
  zh: {
    title: '作品集隐私说明',
    intro: '了解本作品集如何进行可选的访问统计，以及如何管理你的选择。',
    sections: [
      {
        title: '统计目的与同意',
        text: '访问统计用于了解作品集的使用情况，改进页面和导航。只有在你主动同意后才开始统计。关闭统计时仍可正常浏览网站、预览及下载文件。',
      },
      {
        title: '统计的数据',
        text: '同意后，页面浏览记录包括站点及规范页面路径、来源网站、浏览器语言和屏幕大小。互动统计可能包括项目或在线简历的浏览、外链点击、PDF 预览或下载点击、图库打开、视频开始播放及所用联系渠道的类型。事件可附带公开项目 ID、页面语言、商店平台或公开 PDF 版本。统计不发送搜索词、URL 查询参数、文档内容、联系方式或访客账号标识。录屏和广告跟踪均关闭。',
      },
      {
        title: '服务提供方、存储地区和保留期限',
        text: '统计服务由 Umami Software, Inc. 的 Umami Cloud 提供。服务会接收 IP 地址和浏览器 User-Agent 等连接信息以处理请求，并推断大致地区及设备类型。Umami 提供欧盟和美国两个统计数据存储区域。本网站的实际区域待确认，在确认并在本页公布前，正式站点保持统计关闭。根据 Umami 公布的 Hobby 方案，分析数据保留六个月。基础设施和安全处理可能发生在存储区域之外，运行日志及备份可能适用服务商规定的其他保留期限。',
      },
      {
        title: '你的选择与数据权利',
        text: '可在页脚「统计隐私设置」拒绝或撤回。统计可用时，也可在这里主动同意。浏览器将该选择保留 180 天。撤回会停止未来的统计，已发送的数据不会因此自动删除。你可通过作品集联系入口行使适用的数据权利，包括访问、更正、删除、限制处理和数据可携带，也可以向法国数据保护机构 CNIL 提出申诉。',
      },
    ],
    contact: '作品集隐私联系邮箱',
    provider: 'Umami 隐私政策',
    regulator: '联系法国 CNIL',
  },
} satisfies Record<Locale, PrivacyCopy>;
