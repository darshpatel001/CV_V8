# CV_V8 — V61.0 Reliability and Admin Studio Repair

## Project catalogue and Markdown Studio
- Removed repeated Image Steganography project records and assigned stable project IDs/slugs.
- Synchronized the canonical project catalogue with `content-index.json`.
- Verified every project has a corresponding Markdown document.
- Added server-side project de-duplication so repeat imports/edits update the existing record rather than creating another project.
- De-duplicated CV project selections.

## Publishing and Cloudflare Worker
- Added a Git Data API batch-commit path for Markdown Studio saves and deletes.
- Markdown, project metadata and the content index are now committed together in one Git commit.
- This is designed to trigger one Pages deployment per publish action instead of separate deployments for each related file.
- Added CORS support for the GitHub Pages origin, the `cv-v8-preview.pages.dev` domain, and unique HTTPS preview subdomains belonging to that exact Cloudflare Pages project.
- Added `/api/health` for a non-secret Worker connectivity check.
- Kept the Worker GitHub branch set to `main` for the preview workflow.

## Portfolio presentation
- Reworked the Experience timeline into consistent, readable cards with organization, role, date, domain, location, summary and achievements.
- Separated Education from Certifications on the public portfolio.
- Added a public Certifications & Training section.
- Added a public Engineering Notes section wired to the existing quotes data and an action to show another quote.
- Added navigation links to Certifications and Engineering Notes.

## CV generation
- CV preview now uses the saved default profile and page length when URL parameters are not supplied.
- CV project selections are de-duplicated and applied to the generated document.
- One-page and two-page layouts now use the selected project set with their respective layout rules.
- The Admin CV preview link follows the saved profile and page-length settings.

## Validation
- Portfolio JSON and Markdown index parse successfully.
- 10 unique project records and 10 Markdown project entries are present.
- Every project has a Markdown source file.
- Modified JavaScript files passed `node --check`.

## Deployment notes
1. Commit/push the contents of this release to the GitHub `main` branch to create a new Cloudflare Pages Preview deployment.
2. Deploy the updated Worker from `cloudflare-worker` using `npx wrangler deploy`.
3. In Cloudflare Pages → Deployments, open the latest Preview deployment whose source branch is `main`. Use that deployment's unique `*.cv-v8-preview.pages.dev` URL for preview testing. The base `cv-v8-preview.pages.dev` domain follows the configured Production branch and is not the unique preview deployment URL.
4. Test the Worker at `/api/health`, then open `/admin-local/login` on the exact preview deployment URL.
5. Do not delete or regenerate existing Worker secrets. `wrangler deploy` updates the Worker code; keep the existing secret values configured in Cloudflare.

## Scope and limitations
This archive has been statically validated. A live Cloudflare deployment, authenticated Admin session, GitHub commit, and browser-based end-to-end test have not been performed from this environment.
