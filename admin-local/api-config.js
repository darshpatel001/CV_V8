/* Set this to your deployed Cloudflare Worker URL. Keep the trailing slash off. */
window.PORTFOLIO_API_BASE = 'https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev';
window.PORTFOLIO_API = async function(path, options = {}) {
  const base = String(window.PORTFOLIO_API_BASE || '').replace(/\/$/, '');
  if (!base || base.includes('YOUR-WORKER-NAME')) throw new Error('Admin backend is not configured. Set PORTFOLIO_API_BASE in admin-local/api-config.js.');
  const token = sessionStorage.getItem('darshAdminToken') || '';
  const headers = new Headers(options.headers || {});
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  return fetch(base + path, { ...options, headers, mode: 'cors', cache: 'no-store' });
};
