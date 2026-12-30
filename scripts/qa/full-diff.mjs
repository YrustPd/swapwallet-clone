// swapwallet-clone · visual diff harness
// Compares the clone against the live site across viewports × pages × scroll positions and
// produces a pixel-level similarity report (per page, per viewport, per section) + diff images.
//
//   node compare/full-diff.mjs [--pages=/,/box] [--viewports=mobile,desktop] [--out=compare/full]
//
// Metrics per capture:
//   - structural: document height, section count, h1 text
//   - visual:     pixelmatch similarity % (after masking animated regions flagged as "volatile")
//   - runtime:    console errors, failed requests, 4xx/5xx responses
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { PNG } = createRequire(import.meta.url)("pngjs");

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; }));
const ORIG = "https://swapwallet.app";
const CLONE = process.env.CLONE ?? "http://127.0.0.1:4174";
const OUT = args.out ?? "compare/full";
fs.mkdirSync(OUT, { recursive: true });

const PAGES = (args.pages ?? "/,/download,/fee,/prices,/coins,/shop,/box,/telegram,/contact,/support,/tokenized-stocks,/changelog,/blog,/aml-checker,/currency-converter").split(",");
const VIEWPORTS = {
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" },
  tablet: { width: 820, height: 1180, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ua: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" },
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1 },
  wide: { width: 1920, height: 1080, deviceScaleFactor: 1 },
};
const VP_NAMES = (args.viewports ?? "mobile,desktop").split(",");

// Elements whose pixels change every frame (video/canvas/random) — excluded from the diff but reported.
const VOLATILE = [".hero-coin", ".xst-reel-video", "video", "canvas"];
// Things that legitimately differ: the support chat pill (3rd-party widget), and regions whose
// content comes from a live API (blog posts, prices) — the clone ships a static snapshot, so those
// pixels are content drift, not rendering bugs. Masked and reported separately.
const MASK_ALWAYS = [".chat-launcher", ".woot--bubble-holder"];
const MASK_DYNAMIC = [".post-teaser", ".post-teaser *", ".mover-list", ".mover-row", ".prices-table tbody", "[data-live]"];

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium", args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required"] });

async function capture(base, pathname, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: vp.isMobile, hasTouch: vp.hasTouch, userAgent: vp.ua });
  const page = await ctx.newPage();
  const issues = { errors: [], failed: [], bad: [] };
  page.on("pageerror", (e) => issues.errors.push(e.message.slice(0, 120)));
  page.on("console", (m) => m.type() === "error" && !/requestStorageAccess|GTAG|gtag|yektanet|sentry|Failed to load resource/i.test(m.text()) && issues.errors.push(m.text().slice(0, 120)));
  // aborted requests (page scrolled away / ctx closed) are not failures
  page.on("requestfailed", (r) => { const e = r.failure()?.errorText ?? ""; if (/aborted|cancelled|ERR_ABORTED/i.test(e)) return; if (/google|gtag|yektanet|sentry|chatwoot|woot/i.test(r.url())) return; issues.failed.push(r.url().replace(base, "").slice(0, 120)); });
  const seenBad = new Set();
  page.on("response", (r) => { if (r.status() < 400 || /google|gtag|yektanex|sentry|chatwoot|woot/i.test(r.url())) return; const k = `${r.status()} ${r.url().replace(base, "").slice(0, 160)}`; if (!seenBad.has(k)) { seenBad.add(k); issues.bad.push(k); } });

  await page.goto(base + pathname, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(base === ORIG ? 2500 : 4500); // clone needs the bridge

  // settle scroll-reveals by walking the page, then back to top
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 500) { await page.evaluate((s) => window.scrollTo(0, s), y); await page.waitForTimeout(60); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1200);

  const meta = await page.evaluate((sel) => ({
    h: document.documentElement.scrollHeight,
    h1: document.querySelector("h1")?.textContent?.trim().slice(0, 60) ?? "",
    sections: document.querySelectorAll("main > * > *, main section").length,
    fonts: [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family).filter((v, i, a) => a.indexOf(v) === i).sort(),
    title: document.title,
    volatileRects: sel.flatMap((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return r.width > 0 ? { x: r.left, y: r.top + scrollY, w: r.width, h: r.height } : null; }).filter(Boolean)),
  }), [...VOLATILE, ...MASK_ALWAYS, ...MASK_DYNAMIC]);

  // viewport-sized tiles down the page (compare what the user actually sees)
  const tiles = [];
  const vh = vp.height;
  for (let y = 0, i = 0; y < Math.min(meta.h, vh * 14); y += vh, i++) {
    await page.evaluate((s) => window.scrollTo(0, s), y);
    await page.waitForTimeout(350);
    const buf = await page.screenshot({ type: "png" });
    tiles.push({ y, buf });
  }
  await ctx.close();
  return { meta, tiles, issues };
}

// ---- pixel diff (pngjs, no native deps) ----
function diffPng(aBuf, bBuf, maskRects, scale) {
  const a = PNG.sync.read(aBuf), b = PNG.sync.read(bBuf);
  let maskedCount = 0;
  const w = Math.min(a.width, b.width), h = Math.min(a.height, b.height);
  let changed = 0, total = 0, maxDelta = 0;
  const sum = { a: [0, 0, 0], b: [0, 0, 0] };
  const out = new PNG({ width: w, height: h });
  const inMask = (x, y) => maskRects.some((r) => x >= r.x * scale && x < (r.x + r.w) * scale && y >= r.y * scale - 0 && y < (r.y + r.h) * scale);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ia = (y * a.width + x) * 4, ib = (y * b.width + x) * 4, io = (y * w + x) * 4;
    if (inMask(x, y)) { maskedCount++; out.data[io] = 255; out.data[io + 1] = 0; out.data[io + 2] = 255; out.data[io + 3] = 255; continue; }
    const d = Math.abs(a.data[ia] - b.data[ib]) + Math.abs(a.data[ia + 1] - b.data[ib + 1]) + Math.abs(a.data[ia + 2] - b.data[ib + 2]);
    total++;
    if (d > 48) { changed++; maxDelta = Math.max(maxDelta, d); }
    sum.a[0] += a.data[ia]; sum.a[1] += a.data[ia + 1]; sum.a[2] += a.data[ia + 2];
    sum.b[0] += b.data[ib]; sum.b[1] += b.data[ib + 1]; sum.b[2] += b.data[ib + 2];
    // diff viz: grey where same, red where different
    const g = Math.round((a.data[ia] + a.data[ia + 1] + a.data[ia + 2]) / 3) * (d > 48 ? 0.25 : 0.9);
    out.data[io] = d > 48 ? 255 : g; out.data[io + 1] = d > 48 ? 40 : g; out.data[io + 2] = d > 48 ? 70 : g; out.data[io + 3] = 255;
  }
  if (total === 0) return { changedPct: 0, similarity: 100, colorShift: 0, fullyMasked: true, diff: PNG.sync.write(out) };
  const changedPct = (changed / total) * 100;
  const maskedPct = (maskedCount / (maskedCount + total)) * 100;
  const meanA = sum.a.map((v) => v / total), meanB = sum.b.map((v) => v / total);
  const colorShift = Math.round(Math.hypot(...meanA.map((v, i) => v - meanB[i])));
  return { changedPct, similarity: 100 - changedPct, colorShift, maskedPct, diff: PNG.sync.write(out) };
}

const report = { generatedAt: new Date().toISOString(), pages: [] };
for (const pathname of PAGES) {
  const slug = pathname === "/" ? "home" : pathname.slice(1).replace(/\//g, "_");
  const pageReport = { path: pathname, viewports: {} };
  for (const vpn of VP_NAMES) {
    const vp = VIEWPORTS[vpn];
    const o = await capture(ORIG, pathname, vp);
    const c = await capture(CLONE, pathname, vp);
    const tiles = [];
    const maskAll = (m) => [...m.volatileRects, ...o.meta.volatileRects];
    for (let i = 0; i < Math.min(o.tiles.length, c.tiles.length); i++) {
      // masks are in page coordinates; the tile screenshot starts at tiles[i].y
      const shift = (r) => ({ ...r, y: r.y - o.tiles[i].y });
      const masks = [...maskAll(o.meta), ...c.meta.volatileRects].map(shift);
      const d = diffPng(o.tiles[i].buf, c.tiles[i].buf, masks, vp.deviceScaleFactor);

      const fn = `${slug}-${vpn}-t${i}`;
      fs.writeFileSync(`${OUT}/${fn}-diff.png`, d.diff);
      tiles.push({ y: o.tiles[i].y, similarity: +d.similarity.toFixed(2), colorShift: d.colorShift, maskedPct: +d.maskedPct.toFixed(1), diff: `${fn}-diff.png` });
    }
    const avgSim = tiles.length ? tiles.reduce((s, t) => s + t.similarity, 0) / tiles.length : 0;
    const minTile = tiles.reduce((m, t) => (t.similarity < m.similarity ? t : m), tiles[0] ?? { similarity: 100 });
    pageReport.viewports[vpn] = {
      height: { orig: o.meta.h, clone: c.meta.h, delta: Math.abs(o.meta.h - c.meta.h) },
      h1Match: o.meta.h1 === c.meta.h1,
      sections: { orig: o.meta.sections, clone: c.meta.sections },
      fontsOrig: o.meta.fonts.join(","), fontsClone: c.meta.fonts.join(","),
      similarity: +avgSim.toFixed(2),
      worstTile: { y: minTile.y, similarity: minTile.similarity, diff: minTile.diff },
      tiles,
      issues: { errors: c.issues.errors.length, failed: c.issues.failed.length, bad: c.issues.bad.length, detail: [...c.issues.errors, ...c.issues.failed, ...c.issues.bad].slice(0, 6) },
    };
    const r = pageReport.viewports[vpn];
    const maskedAvg = (tiles.reduce((a, t) => a + (t.maskedPct ?? 0), 0) / Math.max(1, tiles.length)).toFixed(0);
    console.log(`${vpn.padEnd(8)} ${pathname.padEnd(22)} sim ${String(r.similarity).padStart(6)}%  worst ${String(minTile.similarity).padStart(6)}% @y=${minTile.y}  Δh=${r.height.delta}  h1 ${r.h1Match ? "✓" : "✗"}  errs=${r.issues.errors + r.issues.failed + r.issues.bad}  masked≈${maskedAvg}%`);
  }
  report.pages.push(pageReport);
}
await browser.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));

// ---- summary ----
let all = [], perVp = {};
for (const p of report.pages) for (const [vp, r] of Object.entries(p.viewports)) { all.push(r.similarity); (perVp[vp] ??= []).push(r.similarity); }
const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
console.log("\n════════ OVERALL ════════");
for (const [vp, a] of Object.entries(perVp)) console.log(`${vp.padEnd(8)} mean ${avg(a).toFixed(2)}%   min ${Math.min(...a).toFixed(2)}%`);
console.log(`ALL      mean ${avg(all).toFixed(2)}%   min ${Math.min(...all).toFixed(2)}%   (${all.length} page×viewport captures)`);
console.log(`report → ${OUT}/report.json`);
