// Generic: convert any scraped page DOM into a React page component.
// Strips header/footer (shared), rewrites asset URLs, emits one .tsx per page.
import fs from "node:fs";
import path from "node:path";

const LAND = "/data/workspace/swapwallet/landing";
const OUT = "/data/workspace/swapwallet-clone/src/pages";
fs.mkdirSync(OUT, { recursive: true });


function rewriteUrl(u) {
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
  u = u.replace(/^\/landing\/brands\//, "/brands/");
  u = u.replace(/^\/landing\/hero\//, "/hero/");
  u = u.replace(/^\/landing\/(xstocks-[a-z-]+\.(mp4|webp))$/, "/xst/$1");
  u = u.replace(/^\/landing\/api\/media\/file\//, "/blog/");
  u = u.replace(/^\/landing\/swapwallet-/, "/img/swapwallet-");
  u = u.replace(/^\/media\/public\/assets\/coins\//, "/img/coins/");
  u = u.replace(/^\/media\/public\/media\/shop\//, "/img/shop/");
  return u;
}

const VOID = new Set(["img", "br", "input", "source", "hr", "path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "use", "stop"]);
const RENAME = { class: "className", for: "htmlFor", srcset: "srcSet", tabindex: "tabIndex", readonly: "readOnly", autoplay: "autoPlay", playsinline: "playsInline", crossorigin: "crossOrigin", frameborder: "frameBorder", allowfullscreen: "allowFullScreen", datetime: "dateTime", fetchpriority: "fetchPriority", hreflang: "hrefLang", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "stroke-width": "strokeWidth", "fill-rule": "fillRule", "clip-rule": "clipRule", "stroke-dasharray": "strokeDasharray", "stroke-dashoffset": "strokeDashoffset", "stroke-miterlimit": "strokeMiterlimit", "fill-opacity": "fillOpacity", "stroke-opacity": "strokeOpacity", "clip-path": "clipPath", "xml:space": "xmlSpace", "xlink:href": "xlinkHref", "accept-charset": "acceptCharset", "http-equiv": "httpEquiv", novalidate: "noValidate", autocomplete: "autoComplete", autocorrect: "autoCorrect", autocapitalize: "autoCapitalize", inputmode: "inputMode", enterkeyhint: "enterKeyHint", spellcheck: "spellCheck", maxlength: "maxLength", minlength: "minLength", max: "max", min: "min", step: "step", list: "list", pattern: "pattern", cols: "cols", rows: "rows", wrap: "wrap", async: "async", defer: "defer", download: "download", target: "target", rel: "rel", media: "media", srcset: "srcSet" };
const escText = (s) => s.replace(/\{/g, "&#123;").replace(/\}/g, "&#125;").replace(/&(?!#\d+;|#x[0-9a-f]+;|amp;|lt;|gt;|quot;|apos;)/g, "&amp;");
const BOOL_ATTRS = new Set(["muted", "playsinline", "open", "inert", "loop", "disabled", "checked", "required", "hidden", "novalidate", "autofocus", "multiple", "readonly"]);

function convertTag(tag, ctx) {
  const selfClose = tag.endsWith("/>");
  const name = tag.match(/^<([a-zA-Z][a-zA-Z0-9-]*)/)?.[1];
  if (!name) return ""; // <!doctype>, <?xml?>, stray < — drop
  const attrsStr = tag.slice(name.length + 1, selfClose ? -2 : -1);
  const preAlt = name === "img" ? (tag.match(/\balt="([^"]*)"/)?.[1] ?? ctx.alt) : ctx.alt;
  const attrs = [];
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;
  let am; const seen = new Set();
  while ((am = re.exec(attrsStr))) {
    const [, rawName, rawVal] = am;
    if (!rawName || rawName === name || seen.has(rawName)) continue; seen.add(rawName);
    let n = RENAME[rawName] || rawName;
    if (rawName === "xmlns:xlink") n = "xmlnsXlink";
    let v = rawVal ? rawVal.replace(/^["']|["']$/g, "") : null;
    if (v != null) {
      if (["src", "href", "poster"].includes(n)) v = rewriteUrl(v);
      if (rawName === "alt") ctx.alt = v;
      if (rawName === "srcset" || rawName === "srcSet") continue;
      if (n === "tabIndex") { attrs.push(`tabIndex={${v}}`); continue; }
      // hidden="until-found" is valid HTML but not in React's TS types yet
      if (rawName === "hidden" && v === "until-found") { attrs.push(`hidden={"until-found" as unknown as boolean}`); continue; }
      if (n.startsWith("aria-") && (v === "true" || v === "false")) { attrs.push(`${n}={${v}}`); continue; }
      if (BOOL_ATTRS.has(rawName) && v === "") { attrs.push(n); continue; }
      if (n === "style") {
        const obj = v.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
          const k = d.slice(0, d.indexOf(":")).trim();
          const val = d.slice(d.indexOf(":") + 1).trim();
          const key = k.startsWith("--") ? JSON.stringify(k) : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
          return `${key}: ${JSON.stringify(val)}`;
        });
        attrs.push(`style={{${obj.join(", ")}} as CSSProperties}`);
        continue;
      }
      attrs.push(`${n}="${v.replace(/\\/g, "\\\\").replace(/"/g, "&quot;").replace(/\n/g, " ")}"`);
    } else {
      if (BOOL_ATTRS.has(rawName)) { attrs.push(n); continue; }
      attrs.push(n);
    }
  }
  const attrStr = attrs.length ? " " + attrs.join(" ") : "";
  if (VOID.has(name) || selfClose) return `<${name}${attrStr} />`;
  return `<${name}${attrStr}>`;
}

function toJsx(input) {
  let out = "", i = 0; const ctx = { alt: "" };
  while (i < input.length) {
    const lt = input.indexOf("<", i);
    if (lt === -1) { out += escText(input.slice(i)); break; }
    if (lt > i) out += escText(input.slice(i, lt));
    if (input.startsWith("<!--", lt)) { const e = input.indexOf("-->", lt); i = e + 3; continue; }
    const gt = input.indexOf(">", lt);
    if (gt === -1) { out += escText(input.slice(lt)); break; }
    const tag = input.slice(lt, gt + 1); i = gt + 1;
    if (tag.startsWith("</")) { const c = tag.match(/^<\/([a-zA-Z0-9-]+)/)?.[1]; if (VOID.has(c)) continue; out += tag; continue; }
    out += convertTag(tag, ctx);
  }
  return out;
}

// Strip scripts/styles/noscript/comments/link/meta; drop 3rd-party widgets & JSON-LD
function clean(html) {
  // Next.js client chrome (route announcer, error overlay mounts) — not part of the page
  html = html.replace(/<next-route-announcer[^>]*>[\s\S]*?<\/next-route-announcer>/g, "").replace(/<next-route-announcer[^>]*\/>/g, "");
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/g, "")
    .replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(link|meta)[^>]*>/g, "");
}

// Extract the page body: <main> when present; otherwise everything between </header> and <footer>
// (some pages, e.g. /docs, use a custom <div class="ad-shell"> layout without <main>).
function mainInner(html) {
  const s = html.indexOf("<main");
  const sEnd = html.indexOf(">", s) + 1;
  const e = html.lastIndexOf("</main>");
  if (s !== -1 && e !== -1) return html.slice(sEnd, e);
  // /docs uses its own shell (.ad-root) with a different header/footer — take the whole shell
  // and the page component will render without the SwapWallet chrome.
  const ad = html.indexOf('<div class="ad-root"');
  const bodyEnd = html.lastIndexOf("</body>");
  if (ad !== -1 && bodyEnd > ad) return html.slice(ad, bodyEnd);
  const hEnd = html.indexOf("</header>");
  const fStart = html.indexOf('<footer class="site-footer"');
  if (hEnd !== -1 && fStart !== -1) return html.slice(hEnd + "</header>".length, fStart);
  return html;
}

const slugToName = (slug) => "P" + slug.replace(/[^a-zA-Z0-9]/g, "_").replace(/(^|_)([a-z0-9])/g, (_, __, c) => c.toUpperCase());

const pages = process.argv.slice(2);
if (!pages.length) { console.error("usage: node build-pages.mjs <slug> [<slug> ...]"); process.exit(1); }
const TITLES_FILE = path.join(OUT, "..", "data", "titles.json");
const titles = fs.existsSync(TITLES_FILE) ? JSON.parse(fs.readFileSync(TITLES_FILE, "utf8")) : {};
for (const slug of pages) {
  // template pages (coins/*, buy/*, …) are captured into landing/tpl by batch-capture.mjs
  const file = fs.existsSync(path.join(LAND, `tpl/dom-${slug}.html`)) ? path.join(LAND, `tpl/dom-${slug}.html`) : path.join(LAND, `dom-${slug}.html`);
  if (!fs.existsSync(file)) { console.log(`✗ ${slug}: no dom file`); continue; }
  const raw = clean(fs.readFileSync(file, "utf8"));
  const inner = mainInner(raw);
  const title = (fs.readFileSync(file, "utf8").match(/<title[^>]*>([^<]*)<\/title>/) || [])[1] || slug;
  const comp = slugToName(slug);
  const jsx = toJsx(inner).split("\n").map((l) => (l.trim() ? "      " + l.trim() : "")).filter(Boolean).join("\n");
  const bare = jsx.trimStart().startsWith('<div className="ad-root"');
  const body = bare ? jsx : `<main>\n${jsx.replace(/^<main[^>]*>|<\/main>$/g, "")}\n</main>`;
  const src = `${jsx.includes("CSSProperties") ? 'import type { CSSProperties } from "react";\n\n' : ""}/** ${title.replace(/\*/g, "")} — markup captured 1:1 from swapwallet.app/${slug} */\nexport function ${comp}() {\n  return (\n    <>\n${body}\n    </>\n  );\n}\n`;
  fs.writeFileSync(path.join(OUT, `${comp}.tsx`), src);
  titles[slug] = title;
  console.log(`✓ ${comp}.tsx  (${(src.length / 1024).toFixed(0)} KB)  ${title.slice(0, 50)}`);
}
fs.mkdirSync(path.dirname(TITLES_FILE), { recursive: true });
fs.writeFileSync(TITLES_FILE, JSON.stringify(titles, null, 2));
