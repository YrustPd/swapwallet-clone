import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

/**
 * Next.js image optimizer stub (`/landing/_next/image?url=…&w=…&q=…`).
 * The original <Image> component builds these URLs. We resolve `url` to a local file and serve it
 * as-is (no resizing: our copies are already the sizes the page uses).
 */
function nextImageStub(): Plugin {
  const MIME: Record<string, string> = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".gif": "image/gif" };
  const PUBLIC = path.resolve("public");
  const resolveLocal = (u: string): string | null => {
    // patterns the site uses (absolute URLs appear in RSC props / mini-app screens)
    let p = u.replace(/^https?:\/\/swapwallet\.app/, "").replace(/[?&]v=[^&]*/, "").replace(/[?]w=[^&]*/, "");
    if (p.startsWith("/landing/_next/static/media/")) {
      const base = path.basename(p);
      // "name.<hash>.<ext>" → "name.<ext>" (clean name = everything before the first dot)
      const dot = base.indexOf(".");
      const clean = dot > 0 ? base.slice(0, dot) + path.extname(base) : base;
      for (const cand of [`/img/${clean}`, `/img/${base}`, `/${p}`]) if (fs.existsSync(path.join(PUBLIC, cand))) return cand;
    }
    if (p.startsWith("/landing/")) { const cand = "/" + p.slice("/landing/".length); if (fs.existsSync(path.join(PUBLIC, cand))) return cand; if (fs.existsSync(path.join(PUBLIC, p))) return p; }
    if (p.startsWith("/media/public/")) {
      for (const cand of [p.replace("/media/public/assets/", "/img/").replace("/media/public/media/", "/img/"), p.replace("/media/public/media/", "/img/shop/").replace("/img/shop/shop/", "/img/shop/")]) if (fs.existsSync(path.join(PUBLIC, cand))) return cand;
    }
    if (fs.existsSync(path.join(PUBLIC, p))) return p;
    return null;
  };
  return {
    name: "sw-next-image",
    configureServer(server) { server.middlewares.use(handler); },
    configurePreviewServer(server) { server.middlewares.use(handler); },
  };
  function handler(req: any, res: any, next: () => void) {
    const url = req.url ?? "";
    if (!url.startsWith("/landing/_next/image")) return next();
    const q = new URL(url, "http://x").searchParams;
    const inner = q.get("url") ?? "";
    const local = resolveLocal(inner);
    if (!local) { res.statusCode = 404; res.end("no local asset for " + inner); return; }
    const file = path.join(PUBLIC, local);
    res.setHeader("Content-Type", MIME[path.extname(file)] ?? "application/octet-stream");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    fs.createReadStream(file).pipe(res);
  }
}

export default defineConfig({
  plugins: [react(), singleReact(), nextImageStub()],
  build: { target: "esnext" },
  preview: { historyApiFallback: true },
});

/**
 * `react`, `react/jsx-runtime` and `react-dom/client` resolve to the *original site's* copies at
 * runtime (loaded by /original/bridge.js), so every component in the clone shares one React
 * instance with the original components we instantiate from the bundle.
 */
function singleReact(): Plugin {
  const virtual = (id: string) => "\0sw:" + id;
  const awaitOrig = `const __o = await (globalThis.__SW_ORIGINAL__ ?? await globalThis.__SW_ORIGINAL_READY__);`;
  const table: Record<string, string[]> = {
    react: ["Children","Component","Fragment","Profiler","PureComponent","StrictMode","Suspense","__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE","cache","cloneElement","createContext","createElement","createRef","forwardRef","isValidElement","lazy","memo","startTransition","use","useActionState","useCallback","useContext","useDebugValue","useDeferredValue","useEffect","useId","useImperativeHandle","useInsertionEffect","useLayoutEffect","useMemo","useOptimistic","useReducer","useRef","useState","useSyncExternalStore","useTransition","version"],
    jsx: ["Fragment","jsx","jsxs"],
    "react-dom/client": ["createRoot","hydrateRoot"],
  };
  return {
    name: "sw-single-react",
    enforce: "pre",
    resolveId(source) {
      if (["react", "react/jsx-runtime", "react/jsx-dev-runtime", "react-dom/client", "react-dom"].includes(source)) return virtual(source);
      return null;
    },
    async load(id) {
      const key = id.slice("\0sw:".length);
      const src = (obj: string, names: string[], def: string) => `${awaitOrig}
const ${def} = ${obj};
export default ${def};
${names.map((n) => `export const ${n} = ${def}.${n};`).join("\n")}
`;
      if (key === "react") return src("__o.react", table.react, "React");
      if (key === "react/jsx-runtime" || key === "react/jsx-dev-runtime") return src("__o.jsx", table.jsx, "rt");
      if (key === "react-dom/client" || key === "react-dom") return src('__o["react-dom-client"]', table["react-dom/client"], "rd");
      return null;
    },
  };
}
