// Build the single source-of-truth stylesheet from the site's real CSS chunks.
// - concatenates the 9 real stylesheets in original load order
// - rewrites /landing/_next/* asset URLs to local /public paths
// - rewrites /media/public/assets/* to local /img/coins/*
import fs from "node:fs";
import path from "node:path";

const A = "/data/workspace/swapwallet/landing/assets";
const OUT = "/data/workspace/swapwallet-clone/src/styles/site.css";
const idx = JSON.parse(fs.readFileSync("/data/workspace/swapwallet/landing/assets-index.json", "utf8"));

// original order as the browser loaded them
// load order: home chunks first (as captured), then per-page chunks — see collect-css.mjs
const order = JSON.parse(fs.readFileSync("/data/workspace/swapwallet/landing/css-order.json", "utf8"));
let css = order.map((f) => { try { return fs.readFileSync(path.join(A, f), "utf8"); } catch { return ""; } }).join("\n");

const fontMap = {
  "AzarMehr_Bold-s.p.0v.jka_om.sql.woff2": "/fonts/AzarMehr-Bold.woff2",
  "AzarMehr_Regular-s.p.0ulmzut44-r45.woff2": "/fonts/AzarMehr-Regular.woff2",
  "Pinar_DS2_Bold.p.0g1ghge4ixt3t.woff2": "/fonts/Pinar-DS2-Bold.woff2",
  "IBMPlexSans_Variable-s.p.09.f.n_ccld80.woff2": "/fonts/IBMPlexSans-Variable.woff2",
  "IBMPlexMono_Regular-s.p.0zci0fh8pcr5h.woff2": "/fonts/IBMPlexMono-Regular.woff2",
  "IBMPlexMono_Medium-s.p.0pr49rb8n~frn.woff2": "/fonts/IBMPlexMono-Medium.woff2",
};
for (const [k, v] of Object.entries(fontMap)) css = css.split(k).join(v);
// relative form used by Next.js chunks: url(../media/<file>) -> already mapped to /fonts/<file> by fontMap
css = css.replace(/url\(\.\.\/media\/\/fonts\//g, "url(/fonts/");
// PriceNum (tabular digits) — real file, served from /fonts/
css = css.replace(/\/landing\/fonts\//g, "/fonts/");
// brand mark + any svg masks/images from /landing/
css = css.replace(/url\((['"]?)\/landing\/swapwallet-mark\.svg\1\)/g, "url(/img/swapwallet-mark.svg)");
css = css.replace(/\/landing\/_next\/static\/media\//g, "/img/");

// Vite mis-parses `url(x)format("woff2")` (no space) as a relative asset path — insert a space
css = css.replace(/\)format\(/g, ") format(");
fs.writeFileSync(OUT, css);

// Split @font-face rules into /public/css/fonts.css so Vite never rewrites their url(/fonts/*) paths.
const faces = [...css.matchAll(/@font-face\s*\{[^}]*\}\s*/g)].map((m) => m[0].trim());
fs.mkdirSync("/data/workspace/swapwallet-clone/public/css", { recursive: true });
fs.writeFileSync("/data/workspace/swapwallet-clone/public/css/fonts.css", faces.join("\n") + "\n");
fs.writeFileSync(OUT, css.replace(/@font-face\s*\{[^}]*\}\s*/g, ""));
const bytes = fs.statSync(OUT).size;
const leftover = (css.match(/\/landing\/_next\/[^)"'\s]+/g) || []).length;
console.log(`site.css: ${(bytes / 1024).toFixed(0)} KB, leftover /landing/_next refs: ${leftover}`);
console.log("font-faces:", [...new Set(faces.map((f) => (f.match(/font-family:\s*([^;]+)/) || [])[1]).filter(Boolean))].join(", "));
