# CV_V8 V54 — Blog platform and Admin update

## Public Blog
- Rebuilt the blog listing as a full-width, responsive three-column editorial grid (two columns on tablet, one on mobile).
- Added live search across title, description, category and tags.
- Added Everything / Articles / Technical studies content filters and category filters.
- Made both articles and technical studies open dedicated reading pages instead of expanding long study text inside narrow cards.
- Added cover image/GIF/video handling and article media rendering for images, GIFs, MP4, WebM and PDF.
- Added Mermaid diagram rendering for flowcharts, sequence diagrams, pie charts and XY charts.
- Added syntax highlighting for fenced code blocks when the CDN library is available.
- Added reading-time estimates and responsive tables/media.
- Added LeetCode navigation links to both Blog listing and article pages.
- Preserved the site theme initialization and dark/light theme styling.

## Admin
- Preserved the existing Blog & Technical Notes management panel and Markdown file importer.
- Expanded cover/media file selection to include SVG artwork.
- Clarified supported media types and upload behaviour in the Admin UI.
- Media uploads continue to use the existing Cloudflare Worker API and are inserted into article Markdown references.
- Markdown imports still populate the article editor for review before saving; publication remains explicitly controlled by the Publish checkbox/front matter.

## Deployment
1. Replace the repository contents with this project version and push to the `main` branch.
2. Allow GitHub Pages to publish the static site.
3. Hard-refresh the Blog page and Admin page (`Ctrl+Shift+R`).
4. Blog article/media writes still require a valid Cloudflare `GITHUB_TOKEN` with repository Contents read/write permission.

## Validation
- `node --check assets/js/blog.js`
- `node --check admin-local/admin.js`
- `data/portfolio.json` parses as valid JSON.
