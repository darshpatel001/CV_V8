# Darsh Patel — Portfolio + Local Admin

A static, GitHub Pages-compatible portfolio with a separate local-only content manager.

## Current release\n\nV26 repairs responsive Research navigation and makes the saved Website Theme apply consistently on first load across the homepage, research page and project details.\n\n## Folder layout

- `index.html` — public portfolio website
- `admin-local/` — local-only admin interface (excluded from Git publishing)
- `data/portfolio.json` — editable profile, about and project content
- `assets/css/style.css` — design, responsive layout and motion
- `assets/js/main.js` — public site behavior and data rendering
- `assets/js/admin.js` — local content manager
- `files/Darsh_Patel_Resume.pdf` — resume
- `Start-Preview.bat` — starts a local preview server on Windows

## Run locally (Windows)

1. Extract the ZIP.
2. Double-click `Start-Preview.bat`. It starts `run_portfolio_server.py`, which enables the Admin Panel to save directly into `data/portfolio.json`.
3. Open `http://localhost:8010/` for the public website.
4. Open `http://localhost:8010/admin-local/` for the private local editor. In Admin, open **Appearance & Hero → Website Theme** to select and save the public theme.
5. Keep the terminal window open while testing. Press `Ctrl+C` to stop the server.

Python 3 is required for the preview server. Do not use `python -m http.server` for Admin editing: the standard static server cannot accept save requests. If you need to start manually, run:

```powershell
python run_portfolio_server.py
```

Do not open the HTML files by double-clicking when testing JSON loading; browsers may block local `fetch()` requests from `file://`.

## Manage content

1. Open `http://localhost:8010/admin-local/` through the local preview server.
2. Edit Profile, About, and Projects.
3. When you save Profile, About or Projects, the Admin Panel writes the complete content directly to `data/portfolio.json` through the local server. The website reads that same file, so refresh the portfolio tab or click **Preview saved draft**.
4. Select **Export updated JSON** to download `portfolio.json`.
5. Replace the website's `data/portfolio.json` with the downloaded file. This is required for changes to become part of the deployed GitHub Pages website for all visitors.
6. Preview `index.html` locally.
7. After approval, commit and push the changed website files to `main` in `darshpatel001/cv`.

The `admin-local/` folder is excluded by `.gitignore`; keep it on your PC and do not force-add it to Git. The local admin saves directly to `data/portfolio.json` on your computer. It does not publish to GitHub, access GitHub credentials, or upload anything. Publishing remains a deliberate manual action. Drafts remain in the local browser; exported JSON is the portable backup.

## Performance and accessibility

- No third-party animation framework or runtime dependency.
- Native CSS transitions/keyframes and IntersectionObserver reveals.
- Reduced-motion preferences are respected.
- Responsive navigation and project filters.
- Semantic HTML, keyboard focus indicators, and deferred reveal effects.
- Google Fonts use `display=swap`; system font fallbacks are configured.

## Content accuracy

Portfolio content is based on the supplied resume. Update dates, job titles, achievements, and project details only when you have verified information to add.


## Visual direction

The refreshed interface combines:
- Felipe Cordero-inspired full-viewport photographic hero, portrait treatment, compact top navigation, and prominent CV/contact actions.
- Hugo Profile-inspired clear profile, skills, experience, education, projects, and contact hierarchy.
- Hugo Story-inspired full-width split sections, modular content blocks, responsive storytelling, and visual section transitions.

The layout and code are original adaptations for this portfolio; the references' text, personal data, and proprietary assets are not copied. The hero background uses a remote Unsplash image, so internet access is required for that photograph. Your DP portrait placeholder remains until you provide a profile photo.


## Full Admin Panel editing

The local Admin Panel manages all public portfolio sections:
- Profile / hero introduction and location
- About story and quick facts
- Skills groups and individual skill lists
- Projects, descriptions, categories, technologies and links
- Experience, internships and training timeline
- Education and certifications / courses
- Contact details, social links, contact message and CV download

Each section has its own save action or saves immediately after an item is added, edited or deleted. All changes are written to `data/portfolio.json`.

### Replace the downloadable CV

1. Open Admin Panel → Contact & CV.
2. Choose a PDF resume (maximum 10 MB).
3. Click **Upload & update CV**.
4. The local server validates the PDF and replaces `files/Darsh_Patel_Resume.pdf`.
5. The public hero and contact Download CV links point to the new file.

The upload endpoint accepts only a PDF and checks its `%PDF-` signature. Keep a separate copy of your previous resume before replacing it.

## Portfolio content structure

`data/portfolio.json` stores `profile`, `about`, `skills`, `projects`, `experience`, `education`, `certifications`, `contacts`, and `sectionCopy`. You can export/import this complete file from the Admin Panel.


## Local security

The preview server binds to `127.0.0.1` only, so the Admin Panel save and CV upload endpoints are available only from this computer. Do not expose the local admin server to a public network or deploy `admin-local/`.

## Current editable theme

The public portfolio combines the photographic, editorial layout with a visual identity for embedded systems, IoT and electronics: circuit-trace details, hardware-oriented focus areas, a dedicated electronics skill group, and light/dark section contrast. The Admin Panel content fields remain data-driven, so changing copy or adding entries does not require editing HTML.


## Version 8 — electronics-first visual refresh

The visual system has been redesigned rather than lightly recolored:
- Dark instrument-panel hero with a custom CSS embedded-controller / PCB illustration.
- Warm off-white editorial content sections, graphite typography, teal signal accents and amber hardware details.
- More deliberate type hierarchy, wide section spacing, simple technical labels and responsive project cards.
- Design direction combines a clear personal-profile navigation and biography hierarchy, clean readable section cards, and modular full-width editorial blocks inspired by the three reference sites. It does not copy their source code or assets.

### Rotating engineering quote

The hero contains an Engineering Note card. A different quote is selected on a new page load/reload and whenever a visitor navigates to another in-page section. Manage the quote library in Admin Panel → Engineering Quotes.

### Future links and channels

Open Admin Panel → Links & Channels to add, edit, hide or delete external links. Examples:
- YouTube channel
- Company / product website
- Engineering blog
- Additional portfolio or project page
- Publications and other social profiles

Only visible links with valid HTTP(S) URLs appear under Contact → More places to find my work. New links can be added later without changing HTML.


## Version 9 — media and profile photo management

The Admin Panel now includes **Photos & Videos**:
- Upload and replace the profile DP (JPG, PNG, WEBP).
- Upload multiple project photographs (JPG, PNG, WEBP).
- Upload animated GIF demonstrations.
- Upload MP4 and WEBM video demonstrations with playback controls.
- Add titles and descriptions, hide/show media, and delete uploaded media.
- The public portfolio renders the profile photograph in the hero controller graphic and displays uploaded media in a dedicated Lab & Project Media section.

Media files are stored in `media/`; their metadata and visibility are stored in `data/portfolio.json`. Each upload is limited to 40 MB. The local server validates file extensions and basic file signatures. Use compressed MP4/WebM videos for better page loading. The media upload endpoint is intended for local use only; do not expose the Admin Panel or upload API publicly.


## Version 10 — cinematic engineering introduction

The homepage hero has been redesigned to follow the supplied introductory-page reference while retaining the electronics-first portfolio identity:
- Large circular profile photograph on the left, with a fallback monogram until a DP is uploaded.
- Name, professional title, concise introduction and prominent calls to action on the right.
- Deep navy/teal PCB-inspired background, circuit traces, nodes and floating UART / MCU / IoT labels.
- Engineering quote card retained.
- A dynamic "Recent Builds / Lab Snapshots" strip automatically displays the latest three visible media uploads (photos, animated GIFs or short videos).
- A link to the full media library.
- Responsive mobile layout.

Upload your DP and project images/GIFs/videos using Admin Panel → Photos & Videos. The hero strip uses the three most recently uploaded visible items. The full media library continues to show all visible media.


## Version 11 — hero layout fix and Appearance & Hero manager

### Corrected introduction
- Fixed the desktop hero grid so the profile portrait is the left column and the introduction is the right column.
- Added explicit responsive breakpoints and stronger layout selectors to prevent older hero styles from overriding the new composition.
- Added a dedicated background layer to the hero.
- Added a stylesheet version query so browsers fetch the corrected CSS instead of a stale cached file.

### Admin Panel → Appearance & Hero
- Upload / replace / remove the profile DP (JPG, PNG, WEBP).
- Adjust vertical DP crop position with a slider.
- Upload a homepage background (JPG, PNG, WEBP or SVG).
- Adjust dark overlay strength to keep text readable.
- Restore the default electronics background.
- See an approximate live preview before publishing.

### Saved data
Appearance settings are stored in `data/portfolio.json` under `appearance`:
- `background`: relative path such as `media/<generated-file>.svg`
- `backgroundType`: `photo` or `svg`
- `overlayOpacity`: percentage from 25 to 90
- `profilePhotoPosition`: CSS object-position value such as `50% 42%`

Uploaded images / SVG files are stored in `media/`. Keep those files together with `data/portfolio.json` when publishing.

### Publish to a private GitHub source repository
After making changes locally:
1. Stop the local preview server.
2. Copy/commit the updated `data/portfolio.json` and all referenced files in `media/`.
3. Commit and push the website source and assets to the private repository.
4. Deploy only the public website output through the configured publishing workflow. Do not publish `admin-local/` or `run_portfolio_server.py` to a public web root.

The local upload API is loopback-only and is not a production upload service. For static hosting, upload assets through the local Admin Panel, then commit the generated media files and JSON together.


## Version 12 — 5-second hero rotation and per-project media pages

### Homepage background rotation
- Admin Panel → Appearance & Hero now supports an ordered slide list.
- Add five or more background images / SVG artwork.
- Homepage automatically changes slides every 5 seconds.
- Dots allow visitors to switch slides manually.
- Slides can be moved up/down or removed from the rotation.
- Dark overlay strength is adjustable.
- Slide order and paths are stored in `data/portfolio.json` under `appearance.slides`.

### Featured latest-project slides
When adding a homepage slide, select **Latest project feature (watermarked)** and enter the exact project name. The homepage shows a visible `LATEST PROJECT` watermark plus that project name over the image. Add two such slides to feature two recent projects. These are separate from the normal background slides.

### Project-specific detail views
- Each project card opens its own detail view.
- Admin Panel → Projects → Add/Edit project now includes a multi-file media uploader.
- Attach photographs, animated GIFs, MP4 and WEBM demonstrations to that specific project.
- The detail view displays that project's media, description, technology tags and source link.
- Project media is stored inside each project object's `media` array in `data/portfolio.json`, with the actual files under `media/`.
- The general media gallery remains as a separate overview, while project detail views show only media attached to that project.

### GitHub publishing
Commit `index.html`, `assets/`, `data/portfolio.json`, `media/` and `files/` together. Every uploaded file path referenced by JSON must exist in the repository. The 5-second slideshow and project detail views are static-site features and do not require the local Python server after deployment.


## Applying V12 to an existing V11 installation without losing uploads

For an existing V11 folder that already contains your DP, project photos, GIFs, videos or edited portfolio data, use the **V12 update-only ZIP**. Extract it into the existing V11 folder and allow updated code files to replace the old ones. The update-only ZIP deliberately does not contain `data/portfolio.json` or the `media/` folder, so your current content is preserved.

After extraction:
1. Restart `Start-Preview.bat`.
2. Open Admin Panel → Appearance & Hero. If your old JSON has no slide list, the Admin Panel will seed the five built-in PCB backgrounds when it loads and save them on your next update.
3. Add two Latest project feature slides and enter the exact project names for the watermarks.
4. Edit each project and attach its own photos, GIFs and videos.
5. Export a JSON backup before committing to GitHub.

The full V12 ZIP is for a clean installation and includes the five default slides in its sample portfolio JSON.


## Version 13 — Admin-controlled profile tags and employment status

Admin Panel → Profile:
- Edit the label and value of all three floating tags around the profile photograph (UART, MCU and IoT by default).
- Independently show or hide each tag.
- Set the employer / company name.
- Toggle whether the employment status badge is shown.
- Toggle **Currently working there?** to switch the public status between the active and inactive message.
- Edit both status messages. Use `{company}` in either message if you want the company name inserted automatically.
- Save profile tags & employment status. The settings are stored in `profile.heroTags` and `profile.employment` in `data/portfolio.json`.

The public homepage renders these fields from portfolio.json. No hardcoded tag wording is needed in the page markup. When updating an existing V12 installation, keep its current `data/portfolio.json`; open Admin Panel → Profile and click **Save profile tags & employment status** once to persist the new settings.


## Version 14 — visible project media manager

The Admin Panel → Projects tab now displays a media manager directly under every project row. You no longer need to open Edit Details to find the upload controls.

For each project:
- Select multiple JPG, JPEG, PNG, WEBP, SVG, animated GIF, MP4 or WEBM files.
- Click **Upload to this project**.
- The upload is saved to `media/` and the corresponding `projects[].media[]` metadata is saved to `data/portfolio.json`.
- Uploaded media appears as removable tags in that project's Admin card.
- Removing a tag detaches the media from that project. It does not automatically delete the physical file.

The existing Edit Details form retains its project media field as an alternate upload path.

Also fixed the dedicated project page's background/text contrast: it now uses the dark navy theme rather than the light paper background behind white text.

### Updating V13
Copy the `admin-local/` folder and `project.html` from the V14 update-only ZIP into the existing portfolio folder, replacing those code files. Keep `data/portfolio.json` and `media/` unchanged. Restart the local preview server and hard-refresh the Admin Panel (Ctrl+F5).


## Version 15 — Technical Research & Engineering Studies

A separate public page, `research.html`, documents technical subjects studied or researched without presenting them as completed projects.

### Public navigation
- A **Research** link is available in the main portfolio navigation and project detail page.
- Research entries show domain, entry type, work-stage status, summary and expandable details.
- Each entry can include study scope, findings, implementation boundary / next steps, references and last-updated date.
- The page explicitly distinguishes research from prototypes and implemented work.

### Admin Panel
Open Admin Panel → **Technical Research**.
- Add, edit, delete and hide studies.
- Choose a transparent status: Research / Study, Architecture Designed, Prototype / Partial Validation, Implemented & Tested, or Paused / Future Work.
- Mark entries as featured.
- Add one or more reference URLs.
- Changes save to `data/portfolio.json` under `research`.

### Example seed entry
The sample portfolio includes **EtherNet/IP Adapter Architecture Study**, marked **Research / Study**. Its content describes topics explored and states that implementation has not yet been completed. Update its scope, findings and references to match your actual notes before publishing.


## Version 16 — shared engineering portfolio and international CV

### Two presentations, one shared source of truth
- Engineering portfolio remains the detailed, visual engineering showcase.
- A separate `/cv/` experience presents a clean international CV.
- Both read the same `data/portfolio.json` professional information.
- CV-only preferences live under the `cv` key in the same JSON: profile summaries, selected projects/skills/research, section visibility and default length.
- No duplicate employment, education or contact records are maintained.

### CV profiles and formats
- Embedded Firmware Engineer
- Embedded Systems Engineer
- Industrial IoT Engineer
- One-page and two-page CV layouts.
- The CV page supports browser Print → Save as PDF on A4 paper.
- The CV is text-based and selectable, rather than a screenshot or image PDF.

### Admin Panel
Open Admin Panel → CV Management.
- Select the default CV profile.
- Edit the profile-specific professional summary.
- Select project, skill and research entries for the CV.
- Toggle research and certifications.
- Choose the default one-page or two-page layout.
- Preview the CV page.

### Important accuracy note
The CV renders only the records stored in the shared portfolio data. Verify employment dates, job titles, achievements, education and contact information before sending applications. The sample project and research entries are not represented as employment achievements.

### Existing V15 installation
Use the V16 update-only package to preserve the existing `data/portfolio.json` and `media/`. Copy the included `admin-local/`, `index.html`, `project.html`, `research.html` and `cv/` into the existing folder. Restart the local server and hard-refresh the Admin Panel.


## V29 Admin Panel fix
V29 corrects project title contrast on dark project cards and improves responsive wrapping and file upload sizing in the local Admin Panel. The V28 monochrome generated CV and site readability updates are retained.


## V30 — Certifications gallery
A dedicated public Certifications tab displays uploaded certificate images. Manage images from Admin Panel → Certifications. Existing text-based certification records remain under Education and in the generated CV. Upload JPG, PNG or WEBP certificate images; add title, issuer and date metadata.


## V31 — Dynamic CV layout
The generated CV now distributes selected projects between page 1 and page 2 based on content length. Page 2 uses a sidebar for certifications and links, while projects and research use the main column. Font sizes and spacing have been increased. The CV remains generated dynamically from `data/portfolio.json` and retains profile and page-length controls.


## V32 — Header and typography repair
Desktop/tablet navigation uses a stable two-row header with a persistent brand and social links, larger navigation text and no collapsed scrolled state. In-page section links scroll to the selected section with a header-aware offset. General website and generated CV typography have been increased. V31 dynamic CV layout and Certifications gallery are preserved.


## V33 — Global spacing and alignment
A shared responsive gutter and content max-width now align the hero, page sections, focus strip, contact block and header. Desktop/tablet header rows have fixed, consistent rhythm and aligned controls. Existing typography improvements, dynamic CV and Certifications gallery are preserved.


## V34 — Modern electronics visual redesign
The public portfolio now uses an embedded-electronics lab aesthetic: deep navy PCB-inspired surfaces, cyan signal accents, technical grid motifs, component-like cards and a new text-first hero hierarchy. Responsive styling is shared across the homepage, Research page and Project detail page. Existing data, Admin Panel, project interactions, certification gallery and dynamic monochrome CV are preserved.

## V35 — Light Neo-Tech + IoT Ecosystem
The approved light-theme redesign uses a white/graphite/electric-blue palette, a connected-systems architecture panel and dense, responsive information cards. The four IoT architecture nodes are keyboard accessible and interactive; selecting a node updates its explanation. Signal paths and orbit rings animate subtly and respect reduced-motion preferences. Existing portfolio JSON, Admin Panel, projects, certification gallery, Research and Project pages, and generated monochrome CV are retained.

The profile-photo slot is located in the About profile card and remains connected to the Admin Panel upload workflow. The V34 archive did not contain an original profile photo (`profile.photo` is empty and `media/` contains no image), so the initials fallback remains until an actual portrait is uploaded.


## V36 — Spacing, theme and DP preview fixes
Reduced homepage hero top whitespace, enlarged and aligned navigation, and applied the same spacing/theme treatment to Research and Project pages. Neo-Tech Light is now an explicit Admin Panel theme choice and saved theme selection controls the light stylesheet. DP image selection now previews locally in the Admin Panel before upload. The current portfolio data contains no uploaded profile photo; add the real photo through Admin Panel → Appearance.


## V37 — Hero, themes and DP crop
The stray literal `\\n` text at the top of public pages has been removed. The IoT map is aligned closer to the hero heading. Theme selection now keeps the base light layout and animations active while switching palettes (Neo-Tech Light, Atelier, Midnight and Monochrome) across Home, Research and Project pages. Admin Panel → Appearance now offers horizontal crop, vertical crop and zoom controls with a live preview; saved crop settings apply to the public profile photo.


## V38 — Research page repair
The Research page now uses the same full navigation as the homepage, with larger readable navigation text, a compact hero top margin, aligned typography, responsive research cards and theme-specific palettes that do not depend on the theme loading before layout. The Snip & Sketch toast shown in the supplied screenshot is a Windows notification overlay, not part of the site.


## V39 — PCB Circuit Teal theme
A new public-site theme recreates the supplied deep-teal PCB background using a lightweight repeating SVG circuit-trace/via pattern, turquoise linework, white typography and subtle lime highlights. It is available in Admin Panel → Appearance → Website Theme and is selected by default. Homepage, Research and Project pages share the theme; the monochrome generated CV remains independent.


## V40 — PCB theme UI repair
This patch removes stray escaped-newline text above the header, tones down the PCB trace pattern, removes the duplicated hero circuit overlay, improves hero/map panel contrast, fixes node label readability and reduces the central glow. Public asset cache keys are updated to V40.


## V41 — PCB theme contrast and spacing repair
V41 fixes profile and certification text contrast, balances the About layout, compacts section spacing and restores contrast in the Recent Builds and engineering-note panels. The current portfolio.json has an empty `profile.photo` value, so the profile card uses the DP fallback until a real image is uploaded through the Admin Panel.


## V42 — Website layout selection
Admin Panel → Appearance now includes a separate Website Layout Selector with four options: Split Lab, Centered Core, Engineering Dashboard and Editorial Circuit. Layout is stored as `appearance.siteLayout` and is independent of `appearance.siteTheme`.


## Final release — V43
See `FINAL_RELEASE_NOTES_V43.md` for the release contents, layout choices, validation and upgrade instructions. The current default is PCB Circuit Teal + Split Lab. Website layout and colour theme are separate settings in Admin Panel → Appearance.
