(() => {
  const root = document.documentElement;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  const read = key => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  };
  const updateTheme = () => {
    const saved = read('portfolio-theme');
    root.dataset.theme = ['light', 'dark'].includes(saved)
      ? saved : systemTheme.matches ? 'dark' : 'light';
  };
  updateTheme();
  const url = new URL(location.href);
  if (root.dataset.entry && url.pathname === '/') {
    const explicitEnglish = url.searchParams.get('portfolio-language') === 'en';
    if (explicitEnglish) {
      url.searchParams.delete('portfolio-language');
      history.replaceState(null, '', url);
    } else {
      const saved = read('portfolio-language');
      const supported = ['en', 'fr', 'zh'];
      const language = supported.includes(saved) ? saved : navigator.languages
        .map(item => item.toLowerCase().split('-')[0]).find(item => supported.includes(item));
      if (language === 'fr' || language === 'zh') {
        url.pathname = '/' + language + '/';
        if (url.hash !== '#main') url.hash = '';
        location.replace(url);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('#theme');
    if (!toggle) return;
    const syncToggle = () => {
      const dark = root.dataset.theme === 'dark';
      toggle.textContent = dark ? '☀' : '☾';
      toggle.setAttribute('aria-pressed', String(dark));
    };
    toggle.inert = false;
    syncToggle();
    toggle.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      write('portfolio-theme', theme);
      syncToggle();
    });
    systemTheme.addEventListener('change', () => {
      updateTheme();
      syncToggle();
    });
    document.querySelectorAll('a[data-language]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = new URL(link.href);
        target.search = location.search;
        if (location.hash === '#main') target.hash = location.hash;
        const saved = write('portfolio-language', link.dataset.language);
        if (!saved && target.pathname === '/') target.searchParams.set('portfolio-language', 'en');
        event.preventDefault();
        location.assign(target);
      });
    });
  });
})();
