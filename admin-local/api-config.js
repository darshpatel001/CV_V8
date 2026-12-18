
/*
 * Darsh Patel Portfolio Admin
 * Cloudflare Worker API Configuration
 */

window.PORTFOLIO_API_BASE =
  'https://cv-v8.darshpatel5092000.workers.dev';

window.PORTFOLIO_API = async function(path, options = {}) {
  const base = String(window.PORTFOLIO_API_BASE || '').replace(/\/$/, '');

  if (!base) {
    throw new Error('Admin backend URL is not configured.');
  }

  const token = sessionStorage.getItem('darshAdminToken') || '';

  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', 'Bearer ' + token);
  }

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(base + path, {
    ...options,
    headers,
    mode: 'cors',
    cache: 'no-store'
  });

  return response;
};
