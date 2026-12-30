// Generate English SiteHeaderEn / SiteFooterEn from dom-en.html
import fs from "node:fs";
import path from "node:path";
const src = fs.readFileSync("scripts/build-pages.mjs", "utf8");
// reuse its converter by eval'ing the functions (they're module-scoped; simplest is to import the module's behaviour via a tiny shim)
const mod = await import("data:text/javascript;base64," + Buffer.from(src.replace(/const pages = process.argv[\s\S]*$/, "") + "\nexport { toJsx, clean, rewriteUrl };").toString("base64"));
const { toJsx, clean } = mod;
const h = clean(fs.readFileSync("/data/workspace/swapwallet/landing/dom-en.html", "utf8"));
const hs = h.indexOf('<header class="site-header'), he = h.indexOf("</header>") + 9;
const fs_ = h.indexOf('<footer class="site-footer'), fe = h.indexOf("</footer>") + 9;
const wrap = (name, jsx, note) => `${jsx.includes("CSSProperties") ? 'import type { CSSProperties } from "react";\n\n' : ""}/** ${note} */\nexport function ${name}() {\n  return (\n    <>\n${jsx.split("\n").map((l) => (l.trim() ? "      " + l.trim() : "")).filter(Boolean).join("\n")}\n    </>\n  );\n}\n`;
fs.writeFileSync("src/components/SiteHeaderEn.tsx", wrap("SiteHeaderEn", toJsx(h.slice(hs, he)), "English header — markup captured 1:1 from swapwallet.app/en"));
fs.writeFileSync("src/components/SiteFooterEn.tsx", wrap("SiteFooterEn", toJsx(h.slice(fs_, fe)), "English footer — markup captured 1:1 from swapwallet.app/en"));
console.log("SiteHeaderEn.tsx + SiteFooterEn.tsx written");
