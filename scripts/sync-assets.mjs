// Find every /img/*, /blog/*, /media/public/*, /brands/*, /xst/* URL referenced in our built TSX files,
// and download any missing file from swapwallet.app into public/.
import fs from "node:fs";
import path from "node:path";

const PUB = "/data/workspace/swapwallet-clone/public";
const SRC = "/data/workspace/swapwallet-clone/src";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0";

// 1. collect all /img/... refs from src/
const refs = new Set();
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(e.name)) {
      const txt = fs.readFileSync(p, "utf8");
      // only real asset references (src/poster), not hrefs to pages
      for (const m of txt.matchAll(/\b(?:src|poster|content)=["'](\/[^"')\s]+\.(?:webp|png|jpe?g|svg|gif|mp4|webm|apk|ico|woff2?))["']/g)) refs.add(m[1]);
      for (const m of txt.matchAll(/["'](\/landing\/[^"')\s]+\.(?:webp|png|jpe?g|svg|gif|mp4|webm))["']/g)) refs.add(m[1]);
    }
  }
}
walk(SRC);

const missing = [...refs].filter((u) => !fs.existsSync(path.join(PUB, u)));
console.log(`referenced local assets: ${refs.size}, missing: ${missing.length}`);
if (!missing.length) process.exit(0);

// 2. source URL on swapwallet.app for each path
function remoteUrl(u) {
  if (u.startsWith("/img/coins/")) return `https://swapwallet.app/media/public/assets/coins/${path.basename(u)}?v=v2.1`;
  if (u.startsWith("/brands/")) return `https://swapwallet.app/landing/brands/${path.basename(u)}`;
  if (u.startsWith("/blog/")) return `https://swapwallet.app/landing/api/media/file/${path.basename(u)}`;
  if (u.startsWith("/xst/")) return `https://swapwallet.app/landing/${path.basename(u)}`;
  if (u.startsWith("/hero/")) return `https://swapwallet.app/landing/hero/${path.basename(u)}`;
  // /img/shop/products/<id>/<file> <- https://swapwallet.app/media/public/media/shop/products/<id>/<file>
  if (u.startsWith("/img/shop/")) return `https://swapwallet.app/media/public/media/${u.slice("/img/".length)}`;
  if (u.startsWith("/media/public/")) return `https://swapwallet.app${u}`;
  // anything else under /landing/* is served from the same path on the original
  if (u.startsWith("/landing/")) return `https://swapwallet.app${u}`;
  return null;
}

let ok = 0, fail = 0;
for (const u of missing) {
  const r = remoteUrl(u);
  if (!r) { continue; }
  const dest = path.join(PUB, u);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const res = await fetch(r, { headers: { "user-agent": UA } });
  if (res.ok) {
    fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
    ok++;
  } else { fail++; console.log("✗", r); }
}
console.log(`downloaded: ${ok}, failed: ${fail}`);
