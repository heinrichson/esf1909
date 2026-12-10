# esf1909.dk

New website for Espergærde Skytteforening, hosted on Cloudflare Pages.

- `site/`: the new site (live at https://v2.esf1909.dk, Pages project `esf1909`)
- `mirror/`: crawled backup of the old www.esf1909.dk (2026-12-10). Rendered HTML only, no PHP source or database
- `wayback-2018/`: 2018 Internet Archive copies of the pistol and rifle pages, which return HTTP 500 on the live site

## Deploy

Put `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in `.env` (never committed), then:

```sh
npx wrangler pages deploy site --project-name esf1909 --branch main
```

DNS for esf1909.dk is at one.com: `v2` CNAME → `esf1909.pages.dev`.
