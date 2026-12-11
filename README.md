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

Photos are static files: `site/img/galleri/full/<id>.jpg` (max 1600 px) and `thumbs/<id>.jpg` (max 640 px), listed newest first in `site/img/galleri/galleri.json` (`id`, `dato`, `w`, `h`, `tekst` = optional caption).

To add photos, put them in a folder named `esf_YYYY-MM-DD_HHMM_<id>.jpg` and run:

```sh
python3 -I scripts/import_gallery.py <folder>
```

It resizes with macOS `sips`, skips photos already imported and keeps existing captions. The gallery loads 24 photos at a time (more as you scroll) and groups them by month.

**Sharing:** every photo has its own address, `/galleri/<id>`. `functions/galleri/[id].js` serves it with Open Graph/Twitter tags for that photo, so links shared on Facebook or Messenger show the photo. The lightbox has "Del" (the phone's share menu, or copy link) and "Del på Facebook". The other pages have standard share tags with `img/og-default.jpg`. They contain the absolute URL `https://v2.esf1909.dk`: update it when the site moves to www.

**Photos from the "ESF medlemmer" Facebook group** (251, 2019–2026) are in `photos-raw/` locally and imported into `site/img/galleri/`. All of that is git-ignored, because the photos show members including children. **Only photos whose id is listed in `photos-public.txt` are deployed** (currently 7 test photos without people). To publish more, add their ids there and deploy.

## Links

The footer on every page is built by `site/js/nav.js` from the constants at its top: `ADDRESS`, `CONTACT` (the club's contact person) and `LINKS` (Facebook groups, DGI, …, each with a `group`, shown grouped in columns). Edit them there, not in the HTML pages.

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

Manual deploy (builds `dist/` with only the approved gallery photos):

Put `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in `.env` (never committed), then:

```sh
npx wrangler d1 migrations apply esf1909-db --remote
scripts/build.sh && (cd dist && npx wrangler pages deploy --branch main)
```

The GitHub Action is disabled for now: the gallery photos aren't in git, so a deploy from GitHub would publish an empty gallery.

DNS for esf1909.dk is at one.com: `v2` CNAME → `esf1909.pages.dev`.
