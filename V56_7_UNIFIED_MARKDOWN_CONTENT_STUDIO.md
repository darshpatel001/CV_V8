# V56.7 — Unified Markdown Content Studio

## Admin improvements
- Unified blog articles, project documentation, technical studies, and research notes in one Markdown Content Studio.
- Added grouped content navigation so each content type remains easy to browse and maintain.
- Added an Edit Markdown action to every project in the Admin Projects panel.
- Existing Markdown source is loaded through the authenticated Cloudflare Worker instead of relying on potentially stale GitHub Pages files.
- Existing front matter fields are retained when editing and saving a document.
- Added richer Markdown preview using marked, DOMPurify, and Mermaid when the browser can load those libraries.
- Kept the existing media upload endpoint and added insertion of uploaded image, video, and PDF references at the current cursor.
- Project Markdown documents can now be created, edited, previewed, published, and deleted from the unified Studio.

## Worker update
- Added authenticated `GET /api/content/file?type=...&slug=...` to return the original Markdown source from GitHub.
- Existing `POST /api/content` and `/api/content/delete` support project documents as well as blog/study/research documents.
- Existing CORS, authentication, GitHub token usage, and other portfolio endpoints are preserved.

## Notes
- Project card fields (title, category, summary, technologies, URL, and media) remain maintained in the Projects section of the dashboard.
- Project long-form documentation is maintained in the Unified Content Studio. Use the `Edit Markdown` action on the corresponding project card to open its document.
- No Cloudflare secrets or credentials are included in this archive.
