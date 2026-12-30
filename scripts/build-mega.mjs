// Convert the 3 captured mega-menu HTMLs to JSX and build SiteHeader with hover/click behaviour.
import fs from "node:fs";

const menus = JSON.parse(fs.readFileSync("/data/workspace/swapwallet/landing/mega-menus.json", "utf8"));

function rewriteUrl(u) {
  u = u.replace(/&amp;/g, "&");
  const m = u.match(/\/landing\/_next\/image\?url=([^&]+)/);
  if (m) u = decodeURIComponent(m[1]);
  u = u.replace(/^https?:\/\/swapwallet\.app/, "").replace(/[?]v=[^"]*$/, "");
  u = u.replace(/^\/landing\/brands\//, "/brands/");
  u = u.replace(/^\/media\/public\/assets\/coins\//, "/img/coins/");
  u = u.replace(/^\/media\/public\/media\/shop\/[^"]*/, "/img/shop/chatgpt.jpg");
  return u;
}
const VOID = new Set(["img", "br", "input", "source", "hr", "path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "use", "stop"]);
const RENAME = { class: "className", for: "htmlFor", srcset: "srcSet", tabindex: "tabIndex", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "stroke-width": "strokeWidth", "fill-rule": "fillRule", "clip-rule": "clipRule", hreflang: "hrefLang" };
const escText = (s) => s.replace(/\{/g, "&#123;").replace(/\}/g, "&#125;").replace(/&(?!#\d+;|#x[0-9a-f]+;|amp;|lt;|gt;|quot;|apos;)/g, "&amp;");
function convertTag(tag, ctx) {
  const selfClose = tag.endsWith("/>");
  const name = tag.match(/^<([a-zA-Z][a-zA-Z0-9-]*)/)?.[1];
  const attrsStr = tag.slice(name.length + 1, selfClose ? -2 : -1);
  const preAlt = name === "img" ? (tag.match(/\balt="([^"]*)"/)?.[1] ?? ctx.alt) : ctx.alt;
  const attrs = [];
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g;
  let am; const seen = new Set();
  while ((am = re.exec(attrsStr))) {
    const [, rawName, rawVal] = am;
    if (!rawName || rawName === name || seen.has(rawName)) continue; seen.add(rawName);
    const n = RENAME[rawName] || rawName;
    const v = rawVal ? rawVal.replace(/^["']|["']$/g, "") : null;
    if (v != null) {
      if (["src", "href", "poster"].includes(n)) { attrs.push(`${n}="${rewriteUrl(v).replace(/"/g, "&quot;")}"`); continue; }
      if (rawName === "alt") ctx.alt = v;
      if (rawName === "srcset" || rawName === "srcSet") continue;
      if (n === "tabIndex") { attrs.push(`tabIndex={${v}}`); continue; }
      if (n.startsWith("aria-") && (v === "true" || v === "false")) { attrs.push(`${n}={${v}}`); continue; }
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
      attrs.push(`${n}="${v.replace(/\\/g, "\\\\").replace(/"/g, "&quot;")}"`);
    } else attrs.push(n);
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
    const gt = input.indexOf(">", lt);
    if (gt === -1) { out += escText(input.slice(lt)); break; }
    const tag = input.slice(lt, gt + 1); i = gt + 1;
    if (tag.startsWith("</")) { const c = tag.match(/^<\/([a-zA-Z0-9-]+)/)?.[1]; if (VOID.has(c)) continue; out += tag; continue; }
    out += convertTag(tag, ctx);
  }
  return out;
}

// extract <div class="mega-inner">…</div> (balanced)
function extractInner(html) {
  const s = html.indexOf('<div class="mega-inner"');
  let depth = 0;
  const re = /<(\/?)div\b[^>]*?(\/?)>/g; re.lastIndex = s;
  let m;
  while ((m = re.exec(html))) {
    if (m[1]) depth--; else if (!m[2]) depth++;
    if (depth === 0) return html.slice(s, m.index + m[0].length);
  }
  return html.slice(s);
}
const inner = Object.fromEntries(Object.entries(menus).map(([k, v]) => [k, toJsx(extractInner(v.html))]));

const megaFile = `import type { CSSProperties } from "react";

/* Mega-menu content — markup captured 1:1 from the live site (prices are static snapshots). */

/** خرید ارز دیجیتال */
export function MegaBuy() {
  return (
    <>
      ${inner["menu-0"]}
    </>
  );
}

/** فروشگاه */
export function MegaShop() {
  return (
    <>
      ${inner["menu-1"]}
    </>
  );
}

/** راهنما */
export function MegaHelp() {
  return (
    <>
      ${inner["menu-2"]}
    </>
  );
}
`;
fs.writeFileSync("/data/workspace/swapwallet-clone/src/components/MegaMenus.tsx", megaFile);
console.log("MegaMenus.tsx written:", Object.fromEntries(Object.entries(inner).map(([k, v]) => [k, v.length])));
