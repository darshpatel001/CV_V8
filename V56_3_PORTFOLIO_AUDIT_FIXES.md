# V56.3 — Portfolio audit fixes

## Issues found from the live screenshots and source audit

1. Homepage hero used a hard-coded `assets/blog/images/stm32-development-board.jpg`, so the Admin-managed profile photo was never displayed in the hero.
2. `blog-post.html` still loaded the old dark-theme stylesheets, while `blog.html` had been moved to the light theme. This caused a visual mismatch between the blog listing and article detail pages.
3. The Admin Projects media manager retained dark panel colors after the Admin canvas changed to a light theme, producing weak contrast and hard-to-read helper text.
4. Blog article detail navigation was visually inconsistent with the main portfolio header.

## Fixes applied

- Added `data-src-bind="profile.photo"` to the homepage hero image.
- Extended the existing portfolio JSON hydration logic to bind local profile image paths safely.
- The hero now uses the existing `profile.photo` asset from `data/portfolio.json` and no longer hard-codes the STM32 board image.
- Reworked hero image presentation to show the full portrait without cropping it as a banner.
- Migrated `blog-post.html` to the shared V56 light theme and updated article, table, image, code and navigation styles.
- Updated article footer and branding to match the site.
- Improved Admin project media manager contrast on the light admin canvas.
- Preserved existing portfolio data, project records, Markdown content, blog renderer, Admin CMS and Cloudflare Worker source.

## Validation

- 17 JavaScript files passed `node --check`.
- Profile photo path exists in the package.
- Homepage hero profile binding verified.
- Blog article light theme verified.
- Blog and Projects share the light content stylesheet.
- Admin media contrast override verified.
- Portfolio JSON contains 10 project records.
- Markdown content index contains 12 entries.

## Deployment note

This is a static frontend/Admin presentation update. It does not require changing Cloudflare Worker secrets or redeploying the Worker. Deploy the files to the GitHub Pages `main` branch after reviewing the feature branch.
