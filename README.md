# esf1909.dk

New website for Espergærde Skytteforening, hosted on Cloudflare Pages.

- `site/`: the new site's frontend in Danish (live at https://v2.esf1909.dk, Pages project `esf1909`): front page with news, `/kalender` (FullCalendar), `/kontakt` (form + Turnstile) and `/admin/`
- `functions/api/`: backend (Pages Functions = Workers): public `/api/news`, `/api/events`, `/api/contact`; admin `/api/admin/*` behind a password login
- `lib/`: shared code for the functions (auth cookie, validation)
- `migrations/`: D1 database schema and demo data (database `esf1909-db`)
- `docs/arkitektur.svg`: architecture diagram
- `mirror/`: crawled backup of the old www.esf1909.dk (2026-12-10). Rendered HTML only, no PHP source or database
- `wayback-2018/`: 2018 Internet Archive copies of the pistol and rifle pages, which return HTTP 500 on the live site

![Arkitektur](docs/arkitektur.svg)

## Event categories

Each event has a category with its own colour: Pistol, Riffel – seniorer, Riffel – juniorer, Stævne, Arrangement, Ferie / lukket. Holidays (`ferie`) show in the month view but not in the Agenda view or the front page list. Labels and colours: `site/js/categories.js`. Allowed keys: `lib/categories.js` (keep them in sync).

## Photo gallery

Put photos in `site/img/galleri/` and list them in `site/img/galleri/galleri.json`:

```json
[
  { "fil": "skydesportens-dag.jpg", "tekst": "Skydesportens Dag 2025" },
  { "fil": "juleskydning.jpg", "tekst": "Juleskydning" }
]
```

Commit and push (or deploy), and `/galleri` shows them as a grid with a lightbox. Scale photos to about 2000 px wide first (max 25 MiB per file). While the list is empty, the page shows "Billederne kommer snart".

## Contact form

Messages are saved in D1 and shown under **Beskeder** in the admin area. Email to `CONTACT_TO` (in `wrangler.jsonc`) is switched on once esf1909.dk's DNS is on Cloudflare (Cloudflare Email Service).

## Local development

Create `.dev.vars` (not committed) with `ADMIN_PASSWORD`, `SESSION_SECRET`, plus Turnstile's test keys `TURNSTILE_SITE_KEY=1x00000000000000000000AA` and `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA`. Then run:

```sh
npx wrangler d1 migrations apply esf1909-db --local
npx wrangler pages dev
```

## Deploy

Every push to `main` deploys automatically via GitHub Actions (`.github/workflows/deploy.yml`, which needs the repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`). Pages secrets: `ADMIN_PASSWORD`, `SESSION_SECRET`, `TURNSTILE_SECRET_KEY`.

Manual deploy:

Put `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in `.env` (never committed), then:

```sh
npx wrangler d1 migrations apply esf1909-db --remote
npx wrangler pages deploy --branch main
```

DNS for esf1909.dk is at one.com: `v2` CNAME → `esf1909.pages.dev`.
