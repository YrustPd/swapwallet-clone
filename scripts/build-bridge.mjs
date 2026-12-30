// Ship the site's real turbopack chunks + a bridge that instantiates ONLY the modules we need.
// Turbopack is lazy: nothing (no router, no Sentry, no analytics) runs unless required.
import fs from "node:fs";
import path from "node:path";

const JS = "/data/workspace/swapwallet/landing/js";
const OUT = "/data/workspace/swapwallet-clone/public/original";
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const files = fs.readdirSync(JS).filter((f) => f.endsWith(".js"));
// runtime first — the bridge awaits it before pushing the rest
files.sort((a, b) => (a.startsWith("turbopack-") ? -1 : b.startsWith("turbopack-") ? 1 : 0));
const runtimeFile = files.find((f) => f.startsWith("turbopack-"));
for (const f of files) fs.copyFileSync(path.join(JS, f), path.join(OUT, f));

// module ids verified with extract-modules.mjs
const MODULES = {
  react: 587291,            // react
  "react-dom-client": 853906, // react-dom/client (createRoot)
  jsx: 761456,              // react/jsx-runtime
  nextimage: 849401,        // next/image
  helpers: 560247,          // afterLoad / alphaClipFormat / prefersReducedMotion
  HeroCoin: 716162,
  Reveal: 404990,
  Play: 455073,
  UsesWalkthrough: 302729,
};
const HOME_CHUNK = "14x73w8jv_5it.js";

const bootstrap = `// swapwallet-clone · bridge to the original site's React components
// Loads the site's own turbopack runtime + chunks (unchanged), then instantiates only the
// modules listed below. Everything else in the bundle stays dormant (turbopack is lazy).
(function () {
  const BASE = "/original/";
  const MODULES = ${JSON.stringify(MODULES)};
  const FILES = ${JSON.stringify(files)};

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.async = false; s.dataset.swOriginal = "1";
      s.onload = res; s.onerror = () => rej(new Error("load fail " + src));
      document.head.appendChild(s);
    });
  }

  if (!window.__SW_ORIGINAL_READY__) {
    window.__SW_ORIGINAL_READY__ = (async () => {
      // Runtime first (it defines TURBOPACK.push); all other chunks push into its queue, so they
      // can be fetched in parallel — order of execution is preserved by the queue.
      await loadScript(BASE + FILES[0]);
      await Promise.all(FILES.slice(1).map((f) => loadScript(BASE + f)));

      // Probe module: when instantiated, re-export the wanted modules on window.
      const probeId = 999999;
      const cur = document.createElement("script");
      cur.setAttribute("src", BASE + ${JSON.stringify(HOME_CHUNK)});
      TURBOPACK.push([cur, probeId, (e) => {
        const out = {};
        // namespace modules (keep the whole object) vs. component modules (take the named export)
        const NAMESPACE = new Set(["react", "react-dom-client", "jsx", "nextimage", "helpers"]);
        for (const [k, id] of Object.entries(MODULES)) {
          try {
            const ns = e.i(id);
            if (NAMESPACE.has(k)) { out[k] = ns; continue; }
            const fn = ns && typeof ns === "object" ? (k in ns ? ns[k] : ns.default) : ns;
            if (typeof fn !== "function") console.warn("[sw-bridge] unexpected export for", k, typeof fn);
            out[k] = fn;
          } catch (err) { console.warn("[sw-bridge] cannot instantiate", k, err); }
        }
        window.__SW_ORIGINAL__ = out;
      }]);
      // Listing the probe as a "runtime module" makes registerChunk() instantiate it immediately.
      TURBOPACK.push([cur, { otherChunks: [], runtimeModuleIds: [probeId] }]);

      // registerChunk is async internally — wait until the probe has actually run.
      for (let i = 0; i < 200 && !window.__SW_ORIGINAL__; i++) await new Promise((r) => setTimeout(r, 25));
      if (!window.__SW_ORIGINAL__) throw new Error("[sw-bridge] probe never instantiated");
      return window.__SW_ORIGINAL__;
    })();
  }
})();
`;
fs.writeFileSync(path.join(OUT, "bridge.js"), bootstrap);
console.log(`bridge.js + ${files.length} chunks → public/original/  (${(fs.statSync(path.join(OUT, "bridge.js")).size / 1024).toFixed(1)} KB bridge)`);
