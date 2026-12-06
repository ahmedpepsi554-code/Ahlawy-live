# Production snapshot — 6 December 2026

This commit is the **deployed** front end, not the source it was built from.

Captured on 6 Dec 2026 at 10:55 EET from **https://www.ahlawylive.workers.dev**.
The previous host, `ahly-page.ahlawy-live.workers.dev`, no longer exists: it does
not resolve, which matches the migration to the new hostname on 5 Dec.

Method: the home page was fetched, every file it references was followed, and
then the site was loaded in a browser and walked through all six tabs so that
files loaded only at runtime (country flags, player photos, bot data) were
captured too. 114 files, 96 of them under `assets/`.

## What is here

- `index.html`, `sw.js`, `manifest.json`, `robots.txt`, `sitemap.xml`, favicon,
  icons and maskable icons, splash screens, `og.png`
- `assets/` — 96 files: the app bundle `index-bca2721f.js`, the hand-written
  layers (`ux-v1..v8`, `bots`, `feat-art/cmp/more/pred/rel/share/travel`,
  `fix-a11y/gold/layout/score/ui/nav/card`, `deeplink`, `rail`, `edges`,
  `flags`, `notes`, `fixnum`, `portal`), their CSS, `fonts.css`, the crest, the
  hero image, player photos, `off/` portraits, country flags, the intro video,
  and `bot-data.json`
- `PRODUCTION-SNAPSHOT.md` (this file)
- `archive/index-redirect.html` — the old GitHub Pages redirect, kept as history
- `ahly-live.zip` — untouched. The only copy of the original TypeScript source
  (1 December).

## What is deliberately not here

- **Article pages (`/a-...`)** and **`/api/*`**: rendered by the Worker from KV
  at request time. They are back-end output, not front-end files.
- **The admin page (`/s-...`)**: the Worker behind a password, not a file.

## What a restore from this repo would still be missing

1. The Worker source. It runs on Cloudflare and is never served to a browser.
   `ahly-live.zip` holds a 1 December version only.
2. KV contents: news history, the visitor counter, source-health records.
3. Worker configuration: bindings, KV namespace id, compatibility date, cron.
4. Secrets and variables.
5. Routes, the custom hostname, DNS.
6. The build pipeline that produces `assets/index-*.js` from the TSX source.

The deployment side reported Worker version `7960f4ec`. That id is not visible
from outside — the site returns no version header, only `cf-ray` and
`server: cloudflare` — so it is recorded as reported, not as verified.
