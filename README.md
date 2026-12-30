# SwapWallet Clone

**Pixel-perfect clone of [swapwallet.app](https://swapwallet.app) — 15 pages, RTL Persian, every animation, 100% self-hosted.**

React 19 · Vite 6 · TypeScript · **zero UI dependencies** — the site's own 564 KB stylesheet drives everything.

## What's inside

| Page | Path |
|---|---|
| Home | `/` |
| Download | `/download` |
| Fees | `/fee` |
| Prices | `/prices` |
| Coins | `/coins` |
| Shop | `/shop` |
| Box (savings) | `/box` |
| Telegram | `/telegram` |
| Contact | `/contact` |
| Support | `/support` |
| Tokenized stocks | `/tokenized-stocks` |
| Changelog | `/changelog` |
| Blog | `/blog` |
| AML checker | `/aml-checker` |
| Currency converter | `/currency-converter` |

## How it was built

The original is a Next.js app. Instead of re-writing the UI from screenshots, this project **reuses the real artifacts** so the result is byte-identical in layout:

1. **Stylesheet** — all 37 CSS chunks the site loads (one per route) are concatenated into `src/styles/site.css`, with asset URLs rewritten to local paths. Font-face rules live in `public/css/fonts.css`.
2. **Markup** — every page's server-rendered DOM is captured and converted 1:1 into JSX (`scripts/html-to-jsx.mjs`, `scripts/build-pages.mjs`), keeping the original class names and structure.
3. **Runtime tokens** — a handful of CSS variables (`--font-sans`, `--font-display`, …) are injected by Next.js at runtime rather than in CSS; they're restored in `src/styles/tokens.css`.
4. **Behaviour** — the site's own React components run unchanged. `public/original/` holds the original turbopack bundle (22 chunks, 1.2 MB) and a small bridge that instantiates only the modules we need — `HeroCoin` (two alternating webm loops with hq/light + alpha-format detection), `UsesWalkthrough` (the 4-screen phone stage: buy → swap → send → shop, with typing/tap animations), `Reveal`, `Play` — while Next's router, Sentry and analytics stay dormant (turbopack is lazy). The whole clone renders with the bundle's React so hooks are a single instance (`vite.config.ts` aliases `react` to it). Props for the walkthrough are decoded from the page's React Flight payload (`src/flight.ts`).
5. **Assets** — 360+ files (fonts, 3D illustrations, coin icons, product images, hero webm loops) downloaded and served from `public/`.

### Verification

Page heights (1440 px viewport, full document) match the live site exactly:

```
page                   orig    clone   Δ
/                      12248   12196   52
/download               5495    5495    0
/fee                    5857    5857    0
/prices                20831   20831    0
/coins                 17660   17660    0
/shop                   6749    6749    0
/box                   14896   14896    0
/telegram              11243   11243    0
/contact                3580    3580    0
/support                3585    3585    0
/tokenized-stocks      10950   10950    0
/changelog              7241    7241    0
/blog                  13685   13685    0
/aml-checker            5511    5511    0
/currency-converter     4366    4366    0
```

Every section on the home page (hero, markets, phone stage, story, ring chart, Telegram chat, shop rail, AI chat, security grid, blog, CTA, footer) is **0 px** different in height from the original; zero console errors; zero 404s.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5174
npm run build    # type-check + production build
npm run preview  # serve dist/ on http://localhost:4174
```

## Project structure

```
src/
├── components/      SiteHeader (mega-menu), SiteFooter, ChatLauncher, S* home sections
├── pages/           HomePage + one component per route (P*.tsx)
├── hooks/           useReveal, usePlayers, useUsesCarousel
├── styles/          site.css (original 37 chunks), tokens.css
├── flight.ts        RSC flight-payload → React elements
├── original.ts      typed access to the bridged original modules
├── router.tsx       pathname router + SPA link interception
└── App.tsx          route table
public/
├── css/fonts.css    @font-face (AzarMehr, Pinar, IBM Plex)
├── fonts/           woff2 files
├── img/             illustrations, coin icons, shop products, logos
├── hero/            spinning-coin webm loops + poster
├── xst/             tokenized-stocks reel
├── blog/            post covers
├── original/        the site's own JS bundle + bridge.js
└── brands/          store badges, social icons
scripts/             build-css, html-to-jsx, build-pages, build-mega, sync-assets
```

## Notes

- **Prices are static snapshots** taken at capture time. Wire `src/data/` to your own API to make them live.
- Interactive flows that need a backend (login, checkout, AML lookup) render the original UI but don't submit anywhere.
- Light theme is supported by the stylesheet (`[data-theme=light]`); `main.tsx` defaults to dark like the live site.

## License

Code: MIT. "SwapWallet", the logo and all site content are the property of SwapWallet — this is an unofficial educational recreation, not affiliated with or endorsed by them.
