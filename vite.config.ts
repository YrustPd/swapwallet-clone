import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * `react`, `react/jsx-runtime` and `react-dom/client` resolve to the *original site's* copies at
 * runtime (loaded by /original/bridge.js), so every component in the clone shares one React
 * instance with the original components we instantiate from the bundle.
 *
 * ESM named exports are live bindings, but they must be *initialized* at module-eval time.
 * The bridge loads before anything renders, so we can top-level-await it: Vite supports
 * `await` at the top level of ES modules (target: esnext).
 */
function singleReact(): Plugin {
  const virtual = (id: string) => "\0sw:" + id;
  const awaitOrig = `const __o = await (globalThis.__SW_ORIGINAL__ ?? await globalThis.__SW_ORIGINAL_READY__);`;
  return {
    name: "sw-single-react",
    enforce: "pre",
    resolveId(source) {
      if (["react", "react/jsx-runtime", "react/jsx-dev-runtime", "react-dom/client", "react-dom"].includes(source)) return virtual(source);
      return null;
    },
    async load(id) {
      const key = id.slice("\0sw:".length);
      if (key === "react") {
        const names = await listExports("react");
        return `${awaitOrig}
const React = __o.react;
export default React;  // the real namespace object (not a Proxy) so <React.StrictMode> has a function type
${names.map((n) => `export const ${n} = React.${n};`).join("\n")}
`;
      }
      if (key === "react/jsx-runtime" || key === "react/jsx-dev-runtime") {
        const names = await listExports("jsx");
        return `${awaitOrig}
const rt = __o.jsx;
export default rt;
${names.map((n) => `export const ${n} = rt.${n};`).join("\n")}
`;
      }
      if (key === "react-dom/client" || key === "react-dom") {
        const names = await listExports("react-dom-client");
        return `${awaitOrig}
const rd = __o["react-dom-client"];
export default rd;
${names.map((n) => `export const ${n} = rd.${n};`).join("\n")}
`;
      }
      return null;
    },
  };
}

// Export names of the three runtime modules — introspected once from the real bundle (see scripts/extract-modules.mjs).
async function listExports(key: "react" | "jsx" | "react-dom-client"): Promise<string[]> {
  const table: Record<string, string[]> = {
    react: ["Children","Component","Fragment","Profiler","PureComponent","StrictMode","Suspense","__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE","cache","cloneElement","createContext","createElement","createRef","forwardRef","isValidElement","lazy","memo","startTransition","use","useActionState","useCallback","useContext","useDebugValue","useDeferredValue","useEffect","useId","useImperativeHandle","useInsertionEffect","useLayoutEffect","useMemo","useOptimistic","useReducer","useRef","useState","useSyncExternalStore","useTransition","version"],
    jsx: ["Fragment","jsx","jsxs"],
    "react-dom-client": ["createRoot","hydrateRoot"],
  };
  return table[key];
}

export default defineConfig({
  plugins: [react(), singleReact()],
  build: { target: "esnext" },
  preview: { historyApiFallback: true },
});
