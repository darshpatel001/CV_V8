DARSH PATEL PORTFOLIO — V26 FULL REPAIR

V26 specifically addresses the intermittent first-load navigation and inconsistent
theme behaviour found in V25.

FIXES
1. Research & Engineering Studies is a real, static homepage navigation link. It no
   longer relies on a JavaScript insertion guard. Responsive header rules now allow
   the complete navigation to wrap instead of shrinking or pushing links off-screen.
   At tablet widths, navigation moves to its own row; on mobile it remains in the
   scrollable menu.
2. Added a shared early theme bootstrap to the homepage, research page and project
   detail page. It reads appearance.siteTheme from data/portfolio.json before the
   page is revealed, preventing the initial default-theme flash.
3. Rebuilt the global theme rules so Atelier, Midnight and Monochrome each style
   the header, hero, section backgrounds, cards, text, controls, footer and research
   page consistently. The research page's older inline theme rules are overridden
   by the shared theme stylesheet.
4. Updated Admin > Appearance & Hero > Website Theme controls. Theme cards and
   dropdown stay synchronized; the public theme is applied only after the server
   confirms the portfolio JSON save.
5. Bumped cache versions for the updated CSS and JavaScript files so the browser
   does not keep using cached V25 scripts/styles.
6. Retained the V25 generated CV layout, research content, admin content managers,
   portfolio data, and footer update date.

INSTALL
1. Back up your current data/portfolio.json and media folder.
2. Extract this complete ZIP to a clean folder.
3. Run Start-Preview.bat on Windows.
4. Open http://localhost:8010/ and confirm all homepage links are visible.
5. Open http://localhost:8010/admin-local/ → Appearance & Hero → Website Theme.
6. Choose Atelier, Midnight or Monochrome, press Apply Theme, and refresh the public
   site. Also open /research.html and /project.html to confirm theme consistency.
7. Open /cv/?length=two to check the two-page generated CV.

IMPORTANT
The package includes the data snapshot supplied in V25. Restore your latest backup
of data/portfolio.json and media if you have made newer edits since then. The Admin
server must be started with Start-Preview.bat (not Python's generic http.server),
because the Admin panel saves through the included local API.
