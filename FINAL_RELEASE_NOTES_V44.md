# Darsh Patel Portfolio — V44 Design Redesign

## Design direction
A premium dark portfolio inspired by the Felipe Cordero reference: fixed navy navigation, charcoal/navy surfaces, blue accent, cinematic photographic engineering background, circular profile photograph, large typography, translucent panels, responsive cards and restrained motion.

## Public navigation (requested order)
1. About
2. Skills
3. Projects
4. Tech Stack
5. CV
6. Experience
7. Education & Certifications
8. Contact
9. Blog

Research and Media are no longer top-level public navigation items. Existing research data and Admin Panel management are retained. Project and certificate media galleries remain attached to their relevant sections.

## Included public pages and sections
- Redesigned homepage and hero.
- About two-card layout with existing portfolio facts.
- Skills grid using the existing skills data.
- Project gallery with detail pages; project cards use the first attached media item as a thumbnail when available.
- Tech Stack section dynamically generated from the same editable skills groups (no invented proficiency percentages).
- CV section with the existing dynamic monochrome CV preview and resume PDF download.
- Experience timeline using existing experience records.
- Combined Education & Certifications section and certificate gallery.
- Contact form that prepares a message in the visitor's configured email application via `mailto:`. The visitor reviews and sends it; no third-party form service or backend credentials are assumed.
- Dedicated `blog.html` listing and `blog-post.html?slug=...` article route.

## Blog management
Admin Panel → Blog supports create, edit, delete, draft and publish. Only entries with `published: true` appear on the public blog. Article body accepts Markdown headings, paragraphs, lists, blockquotes, inline emphasis/code, fenced code blocks, images, GIFs, MP4/WebM video and PDF/document links. Cover and article media can be uploaded through the existing local media API.

## Data and existing functionality
- Existing profile, about, projects, skills, experience, education, certifications, research, links, quotes, media and CV data are preserved.
- `blog: []` is added as an empty collection; no sample or fabricated posts are inserted.
- Existing Admin Panel, JSON save/backup, photo upload/crop controls, theme/layout preferences and dynamic monochrome CV are retained.
- Tech Stack reads the existing Skills groups, so editing Skills in Admin updates both sections.
- Local media upload now accepts PDF documents for project and certificate resources.
- `.gitignore` continues to exclude `/admin-local/`; the local administration app is not intended for GitHub Pages publishing.

## Profile photograph
The current source data has an empty `profile.photo` value. The circular portrait therefore displays a DP fallback until a real photograph is uploaded and cropped in Admin Panel → Profile / Appearance. No replacement portrait has been fabricated.

## Contact form behaviour
The form validates required fields and opens a prefilled email draft addressed to the configured profile email. The visitor must press Send in their email application. A server-side submission service has not been configured.

## Installation
1. Back up the latest `data/portfolio.json`, `media/`, and `files/` (including the current resume PDF).
2. Extract this ZIP into a new folder rather than merging it into the old project.
3. Restore your newer data/media/resume backups if they contain updates not present in this release.
4. Run `Start-Preview.bat`.
5. Check the homepage, project detail pages, CV, Blog and Admin Panel locally.
6. For GitHub Pages, publish only the public website files through the existing Git workflow; keep `/admin-local/` excluded. Do not publish local credentials or secrets.

## Validation
JavaScript syntax, Python syntax, JSON parsing, HTML parsing, local static asset references and ZIP integrity are checked for this package. Responsive rules are included for desktop/tablet/mobile. Live browser visual regression and external GitHub Pages deployment are not claimed as completed in this packaging pass.
