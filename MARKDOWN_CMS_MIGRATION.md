# CV_V8 Markdown-first CMS migration

## Content authority

Long-form blog articles, technical studies, research notes and project documentation now live as individual Markdown files under `content/`. `content-index.json` is the public discovery manifest. `data/portfolio.json` remains authoritative for structured profile, skills, experience, education, project summary cards, links, theme and existing portfolio settings during the compatibility period.

## Admin

Open `admin-local/markdown-cms.html` after signing in through the existing Admin login. The page uses the existing `PORTFOLIO_API` session and Worker origin. It can list, create, edit, publish/draft and delete Markdown records through `/api/content` endpoints.

## Media

Existing media upload endpoint still writes to `media/`. Use returned paths in Markdown, for example `![Board](../../media/file.webp)` from a document nested under `content/blog/` only if the renderer's base path matches; the public renderer resolves paths relative to the site root for paths such as `media/file.webp` and `assets/...`. Keep media paths site-root-relative without a leading slash. Large videos should be hosted externally.

## Deployment

1. Review the changed files and commit them to the existing `main` branch.
2. GitHub Pages deploys the static site; Cloudflare Worker deploys from `cloudflare-worker/` using the existing pipeline.
3. Do not add secrets to `wrangler.toml`. Existing runtime secrets must remain configured in Cloudflare.
4. Test Admin login, `/api/content`, save a draft, publish a test article, and verify `content-index.json` and the public blog.

## Important compatibility note

The initial migration writes copies of existing blog, study and project information into Markdown and leaves the original JSON records untouched. The public blog prefers the Markdown index and falls back to legacy JSON if the index or a Markdown file cannot be loaded. Existing project summary cards remain JSON-driven during this first migration; project documentation has been migrated to Markdown and is ready for a later project-detail route integration.

## Security and limitations

The Worker restricts content types and slugs to fixed directories and requires the existing signed Admin token. The existing session/authentication design is preserved. This release does not implement GitHub App authorization, server-side session revocation, login rate limiting, HttpOnly cookies, automated deployment polling, full YAML parsing in Admin, or full CommonMark/HTML rendering. Those require separate verified work and must not be represented as completed.
