(() => {
  const key='darsh-admin-interface-theme';
  const allowed=new Set(['light','dark']);
  const root=document.documentElement;
  const button=document.getElementById('adminThemeToggle');
  const apply=value=>{
    const mode=allowed.has(value)?value:'light';
    root.dataset.adminTheme=mode;
    if(button){
      button.textContent=mode==='dark'?'Light mode':'Dark navy';
      button.setAttribute('aria-pressed',String(mode==='dark'));
      button.title=mode==='dark'?'Switch Admin Panel to Light mode':'Switch Admin Panel to Dark Navy mode';
    }
  };
  let saved='light';
  try{saved=localStorage.getItem(key)||'light'}catch(_){}
  apply(saved);
  button?.addEventListener('click',()=>{
    const next=root.dataset.adminTheme==='dark'?'light':'dark';
    apply(next);
    try{localStorage.setItem(key,next)}catch(_){}
  });
})();
