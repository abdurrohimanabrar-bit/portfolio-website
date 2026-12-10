# Abdur Rahman Arafat — Portfolio Website

## 🌐 [OPEN THE LIVE WEBSITE](https://abdurrohimanabrar-bit.github.io/portfolio-website/)

**Website address:** https://abdurrohimanabrar-bit.github.io/portfolio-website/

This GitHub repository shows the website's source files. To see the designed portfolio, open the **live website** link above. If an older page appears, refresh the website tab.

---

Source for Abdur Rahman Arafat's graphic design and 3D portfolio.

The GitHub Pages version is a static public preview of the design. It includes the portrait, sections, software logos, and interface animations. The contact button opens the owner's GitHub profile. The owner-only admin panel, project uploads, contact messages, and content changes are available only on the [original hosted site](https://abdur-rahman-arafat-portfolio.md-rabiul-is-4509.chatgpt.site/); admin changes there do not automatically update the GitHub Pages preview.

The site is an ES module Worker with a responsive public portfolio and an owner-only admin panel. The admin panel edits profile text and section visibility, uploads and manages projects, and reads contact messages. Project images are stored in R2; settings, project records, and messages are stored in D1.

## Run locally

Requires Node.js 20 or newer. No npm packages are needed.

```sh
npm run build
npm run build:pages
npm test
npm run preview
```

Open `http://127.0.0.1:4173`. The local preview uses a mock database and storage, so it shows the design but does not persist admin edits or uploads.

## Hosting

This repository contains the source for the [original hosted site](https://abdur-rahman-arafat-portfolio.md-rabiul-is-4509.chatgpt.site/), hosted with ChatGPT Sites. `npm run build` produces `dist/server/index.js` and copies the hosting manifest and SQL migration into `dist/.openai/`. `npm run build:pages` generates the static `docs/` directory served by GitHub Pages.

GitHub can host the source repository. GitHub Pages alone cannot run this site's Worker, D1 database, R2 storage, or owner authentication. A standalone deployment needs a compatible Worker host, D1 and R2 bindings named `DB` and `BUCKET`, and an authentication integration adapted from the current ChatGPT Sites headers in `worker/index.js`. The `OWNER_EMAIL` secret is configured in hosting; it is not committed here.

## Project layout

- `worker/site.html`, `site.css`, `blue-theme.css`, `hero-refine.css`, `site.js`: public portfolio.
- `worker/admin.html`, `admin.js`: owner dashboard.
- `worker/project.html`, `project.js`: individual project views.
- `worker/index.js`: Worker routes and APIs.
- `worker/portrait-clear.png`: transparent hero portrait. The original supplied photo is retained as `worker/portrait.jpg`.
- `worker/logos/`: software logos and their sources.
- `drizzle/0001_portfolio.sql`: database schema.

The original and edited portrait files are personal images supplied for this portfolio. Choose repository visibility with that in mind.
