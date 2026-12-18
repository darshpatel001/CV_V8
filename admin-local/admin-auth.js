(() => {
  'use strict';
  const loginPath = './login.html';
  async function checkSession() {
    try {
      const response = await window.PORTFOLIO_API('/api/auth-status');
      const state = await response.json();
      if (!response.ok || !state.authenticated) { sessionStorage.removeItem('darshAdminToken'); location.replace(loginPath); }
    } catch (_) { sessionStorage.removeItem('darshAdminToken'); location.replace(loginPath); }
  }
  const logout = document.getElementById('adminLogout');
  if (logout) logout.addEventListener('click', async () => {
    logout.disabled = true;
    try { await window.PORTFOLIO_API('/api/logout', {method:'POST', body:'{}'}); }
    finally { sessionStorage.removeItem('darshAdminToken'); location.replace(loginPath); }
  });
  checkSession();
})();
