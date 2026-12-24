import type { Locale } from './routes.ts';

interface Messages {
  home: string;
  projects: string;
  resume: string;
  privacy: string;
  analyticsPreferences: string;
  navigation: string;
  languages: string;
  goHome: string;
  missing: string;
}

export const messages = {
  en: {
    home: 'Home', projects: 'Projects', resume: 'Resume', privacy: 'Privacy',
    analyticsPreferences: 'Analytics privacy',
    navigation: 'Main navigation', languages: 'Language',
    goHome: 'Back to home',
    missing: 'Page not found',
  },
  fr: {
    home: 'Accueil', projects: 'Projets', resume: 'CV', privacy: 'Confidentialité',
    analyticsPreferences: 'Confidentialité des statistiques',
    navigation: 'Navigation principale', languages: 'Langue',
    goHome: 'Retour à l’accueil',
    missing: 'Page introuvable',
  },
  zh: {
    home: '首页', projects: '项目', resume: '简历', privacy: '隐私说明',
    analyticsPreferences: '统计隐私设置',
    navigation: '主导航', languages: '语言',
    goHome: '返回首页',
    missing: '找不到页面',
  },
} satisfies Record<Locale, Messages>;

export const languageNames = { en: 'English', fr: 'Français', zh: '简体中文' };
