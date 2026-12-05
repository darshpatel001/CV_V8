# Darsh Patel — Portfolio + Local Admin

A static, GitHub Pages-compatible portfolio with a separate local-only content manager.

## Folder layout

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
4. Open `http://localhost:8010/admin-local/` for the private local editor.
5. Keep the terminal window open while testing. Press `Ctrl+C` to stop the server.

Python 3 is required for the preview server. Do not use `python -m http.server` for Admin editing: the standard static server cannot accept save requests. If you need to start manually, run:

```powershell
python run_portfolio_server.py
```

Do not open the HTML files by double-clicking when testing JSON loading; browsers may block local `fetch()` requests from `file://`.

## Manage content

1. Open `admin.html` through the local preview server.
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
