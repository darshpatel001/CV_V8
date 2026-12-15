# Darsh Patel Portfolio — V43 Final Release

## Final release scope

V43 packages the complete portfolio project with the V42 layout selector and the V41 PCB theme contrast/spacing repairs.

### Website layout selector
Available in **Admin Panel → Appearance → Website Layout Selector**:
1. **Split Lab** — two-column hero; default.
2. **Centered Core** — centered introduction with the system map below.
3. **Engineering Dashboard** — compact two-column engineering dashboard.
4. **Editorial Circuit** — wide, typography-led hero with a full-width system map.

Layout and colour theme are independent settings. The saved layout is stored in `appearance.siteLayout`; the selected colour theme remains in `appearance.siteTheme`.

### Included features retained
- Shared `data/portfolio.json` data model.
- Admin Panel for profile, projects, research, experience, education, certifications, media and appearance.
- Certification gallery and certificate media management.
- Profile photo upload, preview and crop positioning controls.
- PCB Circuit Teal theme and other existing theme options.
- Interactive IoT architecture map and circuit-board visual background.
- Dynamic monochrome CV generated from the shared portfolio data.
- Research and project detail pages.

### V43 release hardening
- Updated public and Admin Panel asset cache keys to V43.
- Corrected the malformed `project.js??v=32` script URL.
- Added release version and installation notes.
- Preserved the current portfolio content and media included in the V42 source archive.

## Installation / upgrade

1. Keep a backup of your current `data/portfolio.json` and the entire `media` folder.
2. Extract this ZIP into a new folder (recommended) rather than merging over a running copy.
3. If you have newer content than the copy inside this ZIP, restore your backed-up `data/portfolio.json` and `media` folder into the extracted project.
4. Run `Start-Preview.bat`.
5. Open the local site and Admin Panel. Use **Ctrl + F5** for a hard refresh.
6. Open **Admin Panel → Appearance**, choose a layout, and click **Apply Layout**. The selected layout is saved independently from the colour theme.

## Validation

The release package was checked for ZIP integrity, JavaScript syntax, HTML parsing, required layout-selector controls, expected cache-busting references, and local static asset references. Live browser visual regression testing was not available as part of this packaging pass; please verify each layout at desktop and mobile widths after installation.
