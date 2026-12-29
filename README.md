# Darsh Patel — Engineering Portfolio (V53.0)

A responsive embedded-systems engineering portfolio with a content-management dashboard.

## Hosting architecture
- **Public website:** GitHub Pages (static HTML, CSS and JavaScript).
- **Admin login/dashboard:** GitHub Pages.
- **Authentication and secure write API:** Cloudflare Worker (JavaScript).
- **Content and media storage:** this GitHub repository.
- **Python:** not required. No Python script or Python server is used.

## Deploy
Follow [`DEPLOY_GITHUB_PAGES_CLOUDFLARE.md`](DEPLOY_GITHUB_PAGES_CLOUDFLARE.md). It explains the one-time Cloudflare Worker deployment, GitHub fine-grained token, password verifier generation and Admin API URL configuration.

## URLs
- Portfolio: https://darshpatel001.github.io/CV_V8/
- Admin login: https://darshpatel001.github.io/CV_V8/admin-local/login.html

## Important security notes
- Never commit GitHub tokens, session secrets, password hashes or salts.
- The GitHub token belongs only in Cloudflare Worker Secrets.
- Admin write requests require a signed, expiring session verified by the Worker.
- GitHub Pages is static: the Admin page shell is publicly downloadable, but protected data-changing operations are rejected by the Worker unless authenticated.
- The Admin dashboard and portfolio data are served from the public repository; do not put private information in `data/portfolio.json`.

## Main structure
- `index.html`, `blog.html`, `blog-post.html`, `project.html` — public pages
- `data/portfolio.json` — public portfolio content
- `assets/` — styles, scripts, illustrations and backgrounds
- `media/` — uploaded media
- `files/` — downloadable documents and CV
- `admin-local/` — browser-based Admin Panel
- `cloudflare-worker/` — JavaScript authentication and GitHub API backend


## Current release

**V57.0 — Content Architecture & Functional Reliability.** See `V57.0_RELEASE_NOTES.md` for the repair scope, deployment steps and validation boundaries.
