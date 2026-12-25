# Ellenial

The code behind **[ellenial.app](https://ellenial.app)**: the library page for Ellenial, small tools that make everyday life a little easier. Free and private.

Made by Ellen, one person, with AI helping on the code.

## What every tool stands for

- Free, never paywalled. No ads, no trackers.
- Your data stays on your phone where possible; when it has to travel, it's encrypted.
- Open source when published, so you can see exactly how it works.
- Costs in the open: the receipt on the site is updated every month. Making profits will never be the goal.

## How the site works

- Static pages, in English (`/`) and Swedish (`/sv`). No cookies, no analytics. One form: `/feedback` (below).
- `page/index.html` is the layout; the words live in `page/strings/en.json` and `page/strings/sv.json`. The build writes one page per language and stops if a language is missing a text.
- The receipt's numbers and "last updated" date live once in `page/receipt.json`, shared by both languages.
- Language: an EN | SV switch in the header. Without a choice, the phone's own language setting decides (Swedish phones get `/sv`, everyone else English). This is read on the phone only (`site/lang.js`); nothing about the visitor is sent or looked up. A choice made with the switch is remembered on that phone only. A link to `/sv` always opens in Swedish.
- Fonts (Fraunces and DM Sans) are bundled from npm at build time and served from this site, so no third party sees visitors.
- Strict security headers in `vercel.json`.
- Hosted on Vercel: every push to `main` deploys to ellenial.app.

Build locally: `npm install && npm run build`, then open `dist/index.html`.

## Feedback (`/feedback`, 23 Nov 2026)

- One-way and anonymous: pick what it is (an idea, something's broken, kind words) and which app, write up to 1,000 characters. No account, no email, no reply. `?app=<id>` preselects the app, so each app's footer can link straight here.
- The page sends only those three things (`site/feedback.js`), to a Supabase function in the shared project (`supabase/migrations/20261123120000_ellenial_feedback.sql`). Nothing about the sender is stored.
- Messages are plain text: they're written to Ellen, for her to read.
- Spam: a hidden trap field, at most 200 messages an hour in total, at most 1,000 unread waiting.
- Ellen reads them at `/inbox` (English only, not linked, noindex) with her inbox key from her password manager. The database keeps only the key's hash. Keep, or "Done, delete" (two taps).
- On previews and locally, the form says nothing is sent, and the inbox can show sample messages.
- Hero badge (25 Nov 2026): a speech bubble ("Nu kan du lämna feedback! ❤️" / "You can now leave feedback! ❤️") beside a round badge with Ellen's drawn heart (`site/icons/heart.png`, cut from the ace of hearts in `art/drawings/party-games.png`). Tapping it opens the form in the home page card; without scripts it links to the card.

## Status checks and alerts (23 Nov 2026)

Ellen sees whether every Ellenial app is healthy on her own private dashboard, without anyone refreshing it:

- **Checking** happens in Supabase: pg_cron runs `ops.tick()` every 10 minutes. It opens every Ellenial site and the outside sources the apps depend on (Lunch's menus, the menu reader's GitHub runs and its open "Lunch alert" issues, maps' places, photos in Cloudflare R2 and OpenFreeMap tiles, SMHI, Open-Meteo and MET Norway), checks the free database size, and once a day the ellenial.app and ellenial.org renewal dates. One row per thing in `ops.status`, with "since". Nothing about visitors is read. See `supabase/migrations/20261123130000_ops_status_checker.sql`; add a site by adding a row to `ops.checks`.
- **Alerts** come by email: `.github/workflows/status-alerts.yml` runs `ops/alerts.mjs` every half hour. It reads the status through one public, read-only function (`ellenial_status()`, Ellenial's public sites only) and opens one "Ellenial alert: …" issue per problem as the github-actions bot, which GitHub emails to Ellen. The issue closes itself when it's fine again. It also alerts if the checker itself stops. Lunch's menu places are left to Lunch's own watchdog.
- No keys to renew: the workflow uses GitHub's own token and the public Supabase key.
- Changes to these files don't redeploy the site (`ignoreCommand` in `vercel.json`).

## Files shared by every Ellenial app (25 Dec 2026)

The ☰ settings sheet, the "?" help sheet and the Auto / Light / Dark switch are the same files in every app. Their originals live here, in `site/`:

| File | What it is |
| --- | --- |
| `ellenial-theme.js` | Auto / Light / Dark, saved on the phone only |
| `ellenial-settings.js`, `ellenial-settings.css` | The ☰ button and the Settings sheet |
| `ellenial-help.js`, `ellenial-help.css` | The "?" button and the "How it works" sheet (this site doesn't use them itself; they live here so every original is in one place) |

Each app keeps its own unchanged copy, because an app may only run scripts from its own address and must work offline. To change one: edit it here, then copy it unchanged into every app listed in `ops/check-shared-copies.mjs` (and bump `VERSION` in `sw.js` in the apps that have one). That script compares every app's copy with the original and runs every Monday morning (`.github/workflows/shared-copies.yml`); run it by hand with `node ops/check-shared-copies.mjs`.

## Drawings

Ellen's hand-drawn icons (Procreate) live in one place for every Ellenial app: **ellenial.app/drawings** shows them all, `drawings.json` lists them for apps, and each is a 512 px PNG at `ellenial.app/drawings/<name>.png`. Originals (1024 px) and the build script are in `art/drawings`; run `python3 art/drawings/build.py` after adding or changing one. Other Ellenial sites can load them directly (they're served with `Cross-Origin-Resource-Policy: cross-origin`), or copy them in. The drawings are licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) (credit Ellen Nilsson / Ellenial, no commercial use, remixes under the same licence), separately from the AGPL-3.0 code.

## Credits

`credits.json` lists every free and open project the Ellenial apps build on: licence, the exact credit line, which apps use it and how to support it. It will feed ellenial.app/thanks and each app's credit lines. Paid services (Vercel, Supabase, Claude) are on the receipt instead.

- [Fraunces](https://github.com/undercasetype/Fraunces) by Undercase Type and [DM Sans](https://github.com/googlefonts/dm-fonts) by Colophon Foundry, both under the SIL Open Font License, via [Fontsource](https://fontsource.org).

## Licence

AGPL-3.0. See `LICENSE`.

The Ellenial name and logo aren't covered by the code licence, see [TRADEMARK.md](TRADEMARK.md).
