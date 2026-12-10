# Værksted — static site

The full deployable static site for [vaerksted.ai](https://vaerksted.ai).
Static pages built from `src/` with a small Node script, no framework.
Drop the folder on any static host and you're live.

## Files

| File | Purpose |
|---|---|
| `index.html` and other pages | Built output. Do not edit by hand, edit `src/`. |
| `404.html` | Error page, built from `src/pages/404.html`. |
| `favicon.svg` | Modern browser favicon (gold-rimmed medallion, the Æ in the Bifröst gradient). |
| `favicon.ico` | Legacy fallback (16, 32, 48, 64 px embedded). |
| `apple-touch-icon.png` | iOS home-screen icon (180×180). |
| `icon-192.png` / `icon-512.png` | PWA / Android home-screen. |
| `icon-maskable-512.png` | Android adaptive icon (seal kept inside the safe zone). |
| `og-image.png` | Social preview (1200×630) — shown on X, LinkedIn, iMessage, Slack, etc. |
| `og-image.svg` | Editable source for the OG image. |
| `brand/` | Brand kit — logo avatar, seal, wordmark, lockup, GitHub social preview (see below). |
| `manifest.webmanifest` | PWA manifest (theme color, icons). |
| `robots.txt` | Allow all crawlers, point at sitemap. |
| `sitemap.xml` | Live, indexable pages only (no 404, no redirects), absolute URLs with trailing slash, `lastmod` = date of the last material content change. Add an entry in the same PR as the page. |
| `llms.txt` | Plain-text summary for AI assistants. List a page only once it is live. |
| `CNAME` | Custom-domain mapping for GitHub Pages only. Delete elsewhere. Not deployed on Cloudflare. |
| `src/`, `build.mjs`, `wrangler.jsonc`, `render_brand.py`, `README.md` | Repo tooling and docs. Not deployed (see Deployment). |

All assets are referenced by absolute paths (`/favicon.svg` etc.), so the site must be served from the **root** of the domain, not a subpath.

## Page type and language on events

Every PostHog event carries **page_type** and **language**. A page sets its type with `<meta name="page-type" content="...">` just above its PostHog script; language is the page's `<html lang>`. A new page needs the meta tag, or its events say `other`. Allowed types: home, hub, article, guide, documentation, landing_page, case, comparison, changelog, legal, other.

## Source and build

Pages are written in `src/pages/` and built to their public paths with `node build.mjs` (Node only, no install). The built HTML is committed, so the existing deploy (copy the repo) needs no build step. Edit the source, run the build, commit both.

- `assets/site.css`: the one shared stylesheet. The build adds a content hash to its link, so a change is never cached stale.
- `src/partials/`: head, header, footer, closing block and product rows, one file per language where the text differs. Header and footer exist once per language, so they cannot drift.
- `src/pages/*.html`: front matter (title, description, twin page, page type, OG image, updated date) and the page body. FAQ and breadcrumb JSON-LD are generated from the visible FAQ and the `crumbs` line.
- `sitemap.xml` is generated from the pages and their `updated` dates. A new page is in the sitemap by existing.
- `node build.mjs --check` fails if a built file differs from its source. The build also fails on a removed product name, pre-release or App Store wording, a dash in visible text, a dead internal link or an unresolved placeholder.

Three page templates: service (advisory, training), case (Maskin, Skjald) and hub (cases), plus home and 404. EN and DA use the same block list.

## Deployment

### Cloudflare Pages (recommended for `.ai` domains)

1. Push this folder to a new GitHub repo.
2. Cloudflare Dashboard → Workers & Pages → Create → connect the repo.
3. Build command: `mkdir -p dist && tar --exclude=./dist --exclude=./.git --exclude=./README.md --exclude=./wrangler.jsonc --exclude=./render_brand.py --exclude=./src --exclude=./build.mjs --exclude=./CNAME --exclude=./.gitignore --exclude=./brand/README.md -c . | tar -x -C dist`. Build output: `dist`. This keeps the repo files out of the public site. Pages has no ignore file, so the setting lives in the dashboard and applies to every branch.
4. Custom domains tab → add `vaerksted.ai` and `www.vaerksted.ai`.
5. Cloudflare auto-provisions SSL. Done.

### Netlify

1. Drag-and-drop the folder onto [app.netlify.com/drop](https://app.netlify.com/drop).
2. Domain settings → add custom domain → follow DNS instructions.

### Vercel

1. `npm i -g vercel && vercel` from inside the folder.
2. Add custom domain in the Vercel dashboard.

### GitHub Pages

1. Push to a repo named `vaerksted.github.io` (or any repo with Pages enabled).
2. Settings → Pages → source: `main` branch, `/` (root).
3. Keep the `CNAME` file. It tells Pages to serve at `vaerksted.ai`.
4. Add an `A` record at your DNS pointing at GitHub's IPs.

### Plain S3 / Cloudfront

1. Upload all files to an S3 bucket configured for static website hosting.
2. Point a CloudFront distribution at the bucket. Set custom error response: 404 → `/404.html`.

## DNS

Two domains, both should land in the same place:

- `vaerksted.ai` → primary
- `vaerksted.org` → 301 redirect to `vaerksted.ai`

Most hosts (Cloudflare, Netlify, Vercel) handle the redirect with a single rule in their dashboard.

## Editing

Everything is one HTML file plus assets. To change copy or principles, edit `index.html` directly — the styles are inline, the content is inline, no build step needed.

To regenerate the share image or icons after editing the wordmark or tagline,
edit and re-run `render_brand.py`. Then bump the `?v=` on the `og:image` and
`twitter:image` URLs in `index.html` so LinkedIn, Slack, Facebook and X fetch
the new image instead of their cached copy.

### Theme: calm, one accent

Tokens live in `:root` of `assets/site.css`: `--bg`, `--surface`, `--ink`, `--muted`, `--rule`, `--edge`, `--accent`. Light and dark follow the visitor's system setting (`color-scheme: light dark`; set `color-scheme: dark` in `:root` to lock the site to dark). One accent, azure, shared with the Protokol page. Fonts: Jost for headings, IBM Plex Sans for body (loaded in `build.mjs`). One small rune in the footer name is the only Norse mark left.

Protokol shows in the nav menu, the tools row and the footer only while `PROTOKOL_LIVE` in `build.mjs` is `true`. The markup sits between `<!--protokol-->` and `<!--/protokol-->` in the partials and home pages.

## Brand kit (`brand/`)

Generated by `render_brand.py` (see its docstring for the font files it needs).
All SVGs have their text converted to outlines, so they render the same
anywhere without the webfonts.

| File | Use it for |
|---|---|
| `logo-avatar.png` (1024) / `-500` / `-400` / `-200` | Profile picture: GitHub org, X, LinkedIn, Slack. Full-bleed square, safe for circle and rounded crops. |
| `logo-seal.svg` / `.png` | The medallion alone on transparent. For placing on your own backgrounds. |
| `logo-wordmark.svg` / `.png` | "Værksted" in gold with the Bifröst æ, on transparent. Dark backgrounds only. |
| `logo-lockup.svg` / `.png` | Seal, wordmark and runes side by side, on transparent. Dark backgrounds only. |
| `social-preview.png` (1280×640) | GitHub repo → Settings → Social preview. Works as a banner elsewhere too. |
| `social/` | Banners/covers for X, LinkedIn (company and personal), Facebook and YouTube. See `brand/README.md` for which goes where. |

## Performance

- Single HTML file, ~26KB
- Three webfonts loaded from Google Fonts (Space Grotesk, JetBrains Mono, Noto Sans Runic)
- Analytics: one cookieless PostHog snippet in each page's head (memory persistence, no autocapture, no session recording). It sends page views and a `cta_click` event for every link carrying `data-cta`. The 404 page carries the attributes but no snippet.
- Lighthouse should score ≥98 across the board out of the box

If you want to self-host the fonts (faster + GDPR-friendlier), grab the woff2 files from [Google Fonts](https://fonts.google.com/specimen/Space+Grotesk) and [JetBrains](https://www.jetbrains.com/lp/mono/), drop them in a `/fonts` folder, and replace the `<link>` to fonts.googleapis.com with a local `@font-face` block.
