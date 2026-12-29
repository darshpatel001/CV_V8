---
title: "aAdsda"
slug: "aadsda"
type: "project"
category: "Embedded Systems"
date: "2026-12-29"
excerpt: "saasda"
cover: ""
technologies: ""
projectUrl: ""
tags: []
status: "published"
---

# Admin and content file structure

The public portfolio remains split into focused pages and scripts:
- `index.html` — main portfolio sections.
- `blog.html` — unified articles and engineering studies listing.
- `blog-post.html` — long-form article detail view.
- `assets/js/main.js` — homepage rendering and interactions.
- `assets/js/blog.js` — blog/study rendering and Markdown media support.
- `admin-local/index.html` — Admin dashboard layout and editor forms.
- `admin-local/admin.js` — portfolio data editing, validation, save and upload workflows.
- `admin-local/admin-theme.js` — Admin appearance/theme behavior.
- `admin-local/admin-auth.js` — authenticated session check and sign-out control.
- `admin-local/login.html` + `admin-local/login.js` — separate, focused Admin login screen.
- `run_portfolio_server.py` + `admin_auth.py` — private server-side authentication and protected write API.

Keep content in `data/portfolio.json`; keep uploaded assets in `media/`. Avoid creating a second hardcoded copy of the same content in HTML or JavaScript.

![Darsh Patel Engineering Portfolio Homepage](media/10339fe41bd249fe.png)
