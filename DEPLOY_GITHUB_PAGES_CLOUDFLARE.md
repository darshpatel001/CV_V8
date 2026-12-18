# V53.0 — GitHub Pages + Cloudflare Worker (No Python)

This release removes Python from the live admin workflow. GitHub Pages serves the portfolio and admin UI; a Cloudflare Worker (JavaScript) handles login, sessions and authenticated GitHub writes.

## 1. Publish the website
1. Extract this folder and upload/commit its contents to `darshpatel001/CV_V8` on branch `main`.
2. Keep GitHub Pages configured to publish from `main` / root.
3. The site URL remains `https://darshpatel001.github.io/CV_V8/`.

## 2. Create a GitHub token
1. GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
2. Resource owner: `darshpatel001`; repository access: only `CV_V8`.
3. Repository permissions: **Contents: Read and write**. No other permissions.
4. Copy the token once. Never put it in this repository, `wrangler.toml`, or browser JavaScript. The repository configuration intentionally contains no GitHub token; add it only with `wrangler secret put GITHUB_TOKEN`.

## 3. Deploy the Worker (free tier)
Install Node.js (LTS) on your PC if it is not already installed. This is only a one-time deployment tool; it is not a server you must keep running. No Python is used.

From the `cloudflare-worker` folder, run in PowerShell:

```powershell
npm install
npx wrangler login
```

Then set secrets:

```powershell
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put SESSION_SECRET
npx wrangler secret put ADMIN_PASSWORD_SALT
npx wrangler secret put ADMIN_PASSWORD_HASH
```

For `SESSION_SECRET`, generate a random secret (at least 32 random bytes). Example using Node.js:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

For password salt/hash: open `generate-password-hash.html` locally in a modern browser, enter a strong password (12+ characters), generate the values, and set the two Worker secrets exactly. The login page derives PBKDF2-HMAC-SHA256 (600,000 iterations) in browser JavaScript using Web Crypto; only the derived proof is sent to the Worker over HTTPS. The salt is returned by the Worker login-config endpoint; the stored verifier remains a Worker secret. Do not commit the generated values.

Deploy:

```powershell
npx wrangler deploy
```

Copy the exact `https://...workers.dev` URL printed by Wrangler. Confirm that the Worker is named `cv-v8` (or update the API URL below if you chose another name).

## 4. Connect Admin Panel to Worker
Edit `admin-local/api-config.js` and replace the placeholder with your deployed Worker URL:

```js
window.PORTFOLIO_API_BASE = 'https://YOUR-WORKER.workers.dev';
```

Commit and push this one file. Wait for GitHub Pages to publish.

## 5. Admin access
Open:
`https://darshpatel001.github.io/CV_V8/admin-local/login.html`

Login session is stored in `sessionStorage` and expires after 8 hours. Sign out clears it. Admin write operations go through the Worker; public pages remain static.

## Notes / limitations
- No Python script or Python server is used.
- Node.js + Wrangler are only needed when deploying/updating the Worker; they do not run continuously on your PC.
- The Worker writes portfolio JSON, uploaded media and the CV directly to the GitHub repository. GitHub Pages publishes the commit automatically.
- Keep uploads within the admin limits: media 40 MB, CV 10 MB. GitHub repository storage and bandwidth are not unlimited; avoid large videos and compress media.
- Worker Free plan quotas and GitHub API limits apply. No paid Cloudflare plan or custom domain is required.
- The Worker checks the exact GitHub Pages origin. If your site is published under a different origin, update `ALLOWED_ORIGIN` in `wrangler.toml` and redeploy.
- The login password is sent only to the Worker over HTTPS; PBKDF2 verification happens server-side. Do not add a client-side hash as a substitute for authentication.
- Python backend scripts and Python-only deployment files have been removed from this release.
