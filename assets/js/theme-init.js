/* V42: apply saved theme and layout before public content is shown. */
(() => {
  const root = document.documentElement;
  const themes = new Set(['atelier', 'midnight', 'mono', 'light', 'pcb']);
  const layouts = new Set(['split', 'centered', 'dashboard', 'editorial']);
  const apply = data => {
    const theme = data?.appearance?.siteTheme;
    const layout = data?.appearance?.siteLayout;
    root.dataset.theme = themes.has(theme) ? theme : 'pcb';
    root.dataset.layout = layouts.has(layout) ? layout : 'split';
    root.classList.add('theme-ready');
  };
  fetch('data/portfolio.json?v=' + Date.now(), { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(apply)
    .catch(() => apply(null));
  window.setTimeout(() => {
    if (!root.classList.contains('theme-ready')) apply(null);
  }, 1800);
})();
