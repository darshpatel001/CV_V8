/* V50: load the saved public colour theme and layout before first paint. */
(() => {
  const root=document.documentElement;
  const layouts=new Set(['split','centered','dashboard','editorial']);
  const apply=data=>{
    const saved=data?.appearance?.siteTheme;
    const theme=saved==='light'?'light':'midnight';
    const layout=layouts.has(data?.appearance?.siteLayout)?data.appearance.siteLayout:'split';
    root.dataset.theme=theme;
    root.dataset.layout=layout;
    root.classList.add('theme-ready');
  };
  fetch('data/portfolio.json?v='+Date.now(),{cache:'no-store'})
    .then(r=>r.ok?r.json():Promise.reject(new Error('Portfolio data unavailable')))
    .then(apply).catch(()=>apply(null));
  window.setTimeout(()=>{if(!root.classList.contains('theme-ready'))apply(null)},1800);
})();
