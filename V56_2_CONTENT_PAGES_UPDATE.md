# V56.2 — Navigation, live project count and light content pages

## Fixes
- Removed the standalone Research navigation item and section; technical studies remain discoverable through Blog.
- Changed the homepage project total to load from `data/portfolio.json` at runtime.
- Rebuilt `project.html` to serve both the complete project catalogue and individual project details (`?project=<slug>`).
- Replaced the old dark Blog page shell with the shared light V56 homepage header, navigation and footer.
- Added light-theme styling for blog cards, filters, search and project catalogue/detail pages.
- Kept Markdown article loading and the existing content index / Admin publishing architecture.

## Validation
- JavaScript syntax checks passed for main.js, project.js, blog.js and home-v56.js.
- Homepage navigation checks passed.
- Blog search/category hooks retained.
- Project count is derived from the portfolio JSON at runtime; current source contains 10 project records.
- Live GitHub Pages browser validation still requires deployment.
