// Convert scraped homepage HTML into React JSX components (1 component per top-level section).
// Keeps real class names/structure 1:1 so the original stylesheet applies unchanged.
import fs from "node:fs";

const SRC = "/data/workspace/swapwallet/landing/home.html";
const OUT = "/data/workspace/swapwallet-clone/src/components";
fs.mkdirSync(OUT, { recursive: true });

let html = fs.readFileSync(SRC, "utf8");
html = html.replace(/<script[^>]*>.*?<\/script>/gs, "").replace(/<style[^>]*>.*?<\/style>/gs, "");
html = html.replace(/<noscript[^>]*>.*?<\/noscript>/gs, "").replace(/<!--.*?-->/gs, "");
html = html.replace(/<(link|meta)[^>]*>/g, "");

const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];
const headerHtml = body.slice(body.indexOf('<header class="site-header"'), body.indexOf("<main>"));
const mainHtml = body.slice(body.indexOf("<main>"), body.indexOf('<footer class="site-footer"'));
const footerHtml = body.slice(body.indexOf('<footer class="site-footer"'), body.lastIndexOf("</footer>") + 9);

// ---- URL rewriting ----
const shopByAlt = {
  "تلگرام پرمیوم": "telegram-premium.jpg", "تلگرام استارز": "telegram-stars.jpg", "اسپاتیفای": "spotify.jpg", "چت‌جی‌پی‌تی": "chatgpt.jpg",
  "اشتراک ایکس | Grok و Cursor": "product-1402.jpg", "نتفلیکس": "netflix.jpg", "یوتیوب پریمیوم": "youtube-premium.jpg", "جمنای": "gemini.jpg",
  "گیفت‌کارت فروشگاه پلی‌استیشن": "playstation-gift-card.jpg", "گیفت‌کارت ایکس‌باکس": "xbox-gift-card.jpg",
};
function rewriteUrl(u, alt) {
  u = u.replace(/&amp;/g, "&");
  const m = u.match(/\/landing\/_next\/image\?url=([^&]+)/);
  if (m) u = decodeURIComponent(m[1]);
  u = u.replace(/^https?:\/\/swapwallet\.app/, "").replace(/[?]v=[^"]*$/, "");
  u = u.replace(/^\/landing\/_next\/static\/media\/savings\..*/, "/img/savings.webp");
  u = u.replace(/^\/landing\/_next\/static\/media\/coins\..*/, "/img/coins-box.webp");
  u = u.replace(/^\/landing\/_next\/static\/media\/gold\..*/, "/img/gold.webp");
  u = u.replace(/^\/landing\/_next\/static\/media\/growth\..*/, "/img/growth.webp");
  u = u.replace(/^\/landing\/_next\/static\/media\/travel\..*/, "/img/travel.webp");
  u = u.replace(/^\/landing\/_next\/static\/media\/coinflip-poster\..*/, "/hero/coinflip-poster.webp");
  // generic: /landing/_next/static/media/<name>.<hash>.<ext> -> /img/<name>.<ext> (all downloaded locally)
  u = u.replace(/^\/landing\/_next\/static\/media\/([a-zA-Z-]+)\.[^)"'\/]+\.(webp|png|svg|jpe?g|gif|mp4|webm)$/, "/img/$1.$2");
  u = u.replace(/^\/landing\/_next\/static\/media\/phone-bezel\..*/, "/img/phone-bezel.png");
  u = u.replace(/^\/landing\/brands\//, "/brands/").replace(/^\/landing\/hero\//, "/hero/");
  u = u.replace(/^\/landing\/(xstocks-[a-z-]+\.(mp4|webp))$/, "/xst/$1");
  u = u.replace(/^\/landing\/api\/media\/file\//, "/blog/");
  u = u.replace(/^\/landing\/swapwallet-/, "/img/swapwallet-");
  u = u.replace(/^\/media\/public\/assets\/coins\//, "/img/coins/");
  if (u.includes("/media/public/media/shop/products/")) u = "/img/shop/" + (shopByAlt[alt] || "chatgpt.jpg");
  return u;
}

// ---- JSX conversion ----
const VOID = new Set(["img", "br", "input", "source", "hr", "path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "use", "stop"]);const RENAME = { class: "className", for: "htmlFor", srcset: "srcSet", tabindex: "tabIndex", readonly: "readOnly", autoplay: "autoPlay", playsinline: "playsInline", crossorigin: "crossOrigin", frameborder: "frameBorder", allowfullscreen: "allowFullScreen", datetime: "dateTime", fetchpriority: "fetchPriority", hreflang: "hrefLang", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "stroke-width": "strokeWidth", "fill-rule": "fillRule", "clip-rule": "clipRule", "stroke-dasharray": "strokeDasharray", "stroke-dashoffset": "strokeDashoffset", "stroke-miterlimit": "strokeMiterlimit", "fill-opacity": "fillOpacity", "stroke-opacity": "strokeOpacity", "clip-path": "clipPath", "xml:space": "xmlSpace", "xlink:href": "xlinkHref", "accept-charset": "acceptCharset", "http-equiv": "httpEquiv" };
const escText = (s) => s.replace(/\{/g, "&#123;").replace(/\}/g, "&#125;").replace(/&(?!#\d+;|#x[0-9a-f]+;|amp;|lt;|gt;|quot;|apos;)/g, "&amp;");

function convertTag(tag, ctx) {
  const selfClose = tag.endsWith("/>");
  const name = tag.match(/^<([a-zA-Z][a-zA-Z0-9-]*)/)?.[1];
  const attrsStr = tag.slice(name.length + 1, selfClose ? -2 : -1);
  // pre-scan: if this is an <img>, grab its alt BEFORE processing src (alt comes after src in the HTML)
  const preAlt = name === "img" ? (tag.match(/\balt="([^"]*)"/)?.[1] ?? ctx.alt) : ctx.alt;
  const attrs = [];
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;
  let am;
  const seen = new Set();
  while ((am = re.exec(attrsStr))) {
    let [, rawName, rawVal] = am;
    if (!rawName || rawName === name) continue;
    if (seen.has(rawName)) continue; seen.add(rawName);
    let n = RENAME[rawName] || rawName;
    if (rawName === "xmlns" || rawName === "xmlns:xlink") { n = rawName === "xmlns" ? "xmlns" : "xmlnsXlink"; }
    let v = rawVal ? rawVal.replace(/^["']|["']$/g, "") : null;
    if (v != null) {
      if (["src", "href", "poster"].includes(n)) v = rewriteUrl(v, preAlt);
      if (rawName === "alt") ctx.alt = v;
      if (rawName === "srcset" || rawName === "srcSet") {
        // we ship single-size local assets; src already points there, so drop srcSet entirely
        continue;
      }
      if (n === "style") {
        // HTML inline style -> JSX object; cast so CSS custom props (--rd, --a, ...) type-check
        const obj = v.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
          const k = d.slice(0, d.indexOf(":")).trim();
          let val = d.slice(d.indexOf(":") + 1).trim();
          const key = k.startsWith("--") ? JSON.stringify(k) : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
          return `${key}: ${JSON.stringify(val)}`;
        });
        attrs.push(`style={{${obj.join(", ")}} as CSSProperties}`);
        continue;
      }
      if (n === "tabIndex") { attrs.push(`tabIndex={${v}}`); continue; }
      // aria-* boolean values: emit real booleans
      if (n.startsWith("aria-") && (v === "true" || v === "false")) { attrs.push(`${n}={${v}}`); continue; }
      if (rawName === "muted" || rawName === "playsinline" || rawName === "open" || rawName === "inert" || rawName === "loop") { attrs.push(RENAME[rawName] || rawName); continue; }
      // JSX string literal needs escaping of quotes and braces
      const safe = v.replace(/\\/g, "\\\\").replace(/"/g, "&quot;").replace(/\n/g, " ");
      attrs.push(`${n}="${safe}"`);
    } else {
      attrs.push(n === "muted" ? "muted" : n); // boolean attrs stay boolean
    }
  }
  const attrStr = attrs.length ? " " + attrs.join(" ") : "";
  if (VOID.has(name) || selfClose) return `<${name}${attrStr} />`;
  return `<${name}${attrStr}>`;
}

function toJsx(input) {
  let out = "", i = 0;
  const ctx = { alt: "" };
  while (i < input.length) {
    const lt = input.indexOf("<", i);
    if (lt === -1) { out += escText(input.slice(i)); break; }
    if (lt > i) out += escText(input.slice(i, lt));
    const gt = input.indexOf(">", lt);
    if (gt === -1) { out += escText(input.slice(lt)); break; }
    const tag = input.slice(lt, gt + 1);
    i = gt + 1;
    if (tag.startsWith("</")) {
      // closing tags for void/SVG-leaf elements are invalid in JSX (we already self-closed them)
      const closed = tag.match(/^<\/([a-zA-Z0-9-]+)/)?.[1];
      if (VOID.has(closed)) continue;
      out += tag; continue;
    }
    out += convertTag(tag, ctx);
  }
  return out;
}

// ---- top-level sections via depth tracking ----
const landing = mainHtml.slice(mainHtml.indexOf('<div class="landing">') + '<div class="landing">'.length);
const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
const sections = [];
{
  let depth = 0, m;
  tagRe.lastIndex = 0;
  while ((m = tagRe.exec(landing))) {
    const [, closing, name, selfc] = m;
    if (VOID.has(name)) continue;
    if (closing) { depth--; continue; }
    if (!selfc) {
      depth++;
      if (name === "section" && depth === 1) {
        let d = 1, end = landing.length;
        tagRe.lastIndex = m.index + m[0].length;
        let mm;
        while ((mm = tagRe.exec(landing))) {
          const [, c2, n2, s2] = mm;
          if (VOID.has(n2)) continue;
          if (n2 === "section") { if (c2) d--; else if (!s2) d++; if (d === 0) { end = mm.index + mm[0].length; break; } }
          else if (!c2 && !s2) { /* nested non-section: ignore */ }
        }
        const cls = m[0].match(/class="([^"]+)"/)?.[1] || "sec";
        sections.push({ cls, jsx: landing.slice(m.index, end) });
        tagRe.lastIndex = end;
        // recompute depth: we are back at 0 inside landing
        depth = 0;
      }
    }
  }
}

const wrap = (name, jsx) => `${jsx.includes("CSSProperties") ? 'import type { CSSProperties } from "react";' : ""}\n\n/** ${name} — mirrors the original markup 1:1; styled by src/styles/site.css */\nexport function ${name}() {\n  return (\n    <>\n${jsx
    .split("\n")
    .map((l) => (l.trim() ? "      " + l.trim() : ""))
    .filter(Boolean)
    .join("\n")}\n    </>\n  );\n}\n`;

const compName = (cls) => {
  const base = cls.split(" ").find((c) => !["land-sec", "reveal-armed"].includes(c)) || "sec";
  return "S" + base.replace(/[^a-zA-Z0-9]/g, "").replace(/^./, (c) => c.toUpperCase());
};

// the FAQ block is a <div class="land-sec land-faq"> (not a <section>) — capture it explicitly
const faqStart = landing.indexOf('<div class="land-sec land-faq"');
if (faqStart !== -1) {
  // the block is: div.land-faq > div.land-faq-inner > section.faq + p.land-faq-more
  const moreStart = landing.indexOf('<p class="land-faq-more"', faqStart);
  const moreEnd = moreStart === -1 ? landing.indexOf("</section>", faqStart) + "</section>".length : landing.indexOf("</p>", moreStart) + "</p>".length;
  sections.push({ cls: "land-faq", jsx: landing.slice(faqStart, moreEnd) + "</div></div>" });
}

// SiteHeader is hand-written (has mega-menu behaviour) — don't overwrite it here.
fs.writeFileSync(`${OUT}/SiteFooter.tsx`, wrap("SiteFooter", toJsx(footerHtml)));
const used = new Set();
for (const s of sections) {
  let n = compName(s.cls); let k = 2;
  while (used.has(n)) n = compName(s.cls) + k++;
  used.add(n);
  fs.writeFileSync(`${OUT}/${n}.tsx`, wrap(n, toJsx(s.jsx)));
  console.log(`${n}.tsx`.padEnd(24), `<section class="${s.cls}">`);
}
// Hero: replace the static .hero-stage inner with the original <HeroStage/> component
try {
  const f = `${OUT}/SHero.tsx`;
  let t = fs.readFileSync(f, "utf8");
  t = t.replace(/^(import type[^\n]*\n)?/, (m) => `${m ?? ""}import { HeroStage } from "./HeroStage";\n`);
  // .hero-stage (with .hero-glow + .hero-coin) → .hero-stage containing <HeroStage/> (glow + real <HeroCoin/>)
  const hs = t.indexOf('<div className="hero-stage"');
  const hse = t.lastIndexOf("</section>");
  if (hs !== -1 && hse > hs) t = t.slice(0, hs) + '<HeroStage /></div></section>' + t.slice(hse + "</section>".length);
  fs.writeFileSync(f, t);
  console.log("SHero.tsx: hero-stage → <HeroStage/>");
} catch (e) { console.log("SHero patch skipped:", e.message); }

// Chapters ("one balance, four uses"): keep the static header, replace the rest with the original
// <UsesWalkthrough/> (phone stage + counter + steps are all rendered by it).
try {
  const f = `${OUT}/SLandchapters.tsx`;
  let t = fs.readFileSync(f, "utf8");
  t = t.replace(/^(import type[^\n]*\n)?/, (m) => `${m ?? ""}import { UsesStage } from "./UsesStage";\n`);
  // container > header + .hm-uw(…) → container > header + <UsesStage/>
  const hIdx = t.indexOf("</header>");
  const uwIdx = t.indexOf('<div className="hm-uw tgm-scope">', hIdx);
  const secEnd = t.lastIndexOf("</section>");
  if (hIdx !== -1 && uwIdx !== -1 && secEnd > uwIdx) {
    t = t.slice(0, hIdx + "</header>".length) + "<UsesStage /></div>" + t.slice(secEnd);
  }
  fs.writeFileSync(f, t);
  console.log("SLandchapters.tsx: body → <UsesStage/>");
} catch (e) { console.log("SLandchapters patch skipped:", e.message); }

// .hm-box-art is rendered by a client-only <Play once className="hm-box-art"> in the original
// (so SSR HTML has no data-play). Arm it here so the Play behaviour picks it up like the others.
try {
  const f = `${OUT}/SHmbox.tsx`;
  let t = fs.readFileSync(f, "utf8");
  t = t.replace('<div className="hm-box-art">', '<div className="hm-box-art" data-play="armed">');
  fs.writeFileSync(f, t);
} catch (e) { console.log("SHmbox patch skipped:", e.message); }

for (const f of ["SHero", "SLandchapters"]) {
  const fp = `${OUT}/${f}.tsx`;
  let t = fs.readFileSync(fp, "utf8");
  if (!t.includes("as CSSProperties")) t = t.replace(/^import type \{ CSSProperties \} from "react";\n/, "");
  fs.writeFileSync(fp, t);
}

console.log(`\n${sections.length} sections + header + footer`);
