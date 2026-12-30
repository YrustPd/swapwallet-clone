// flight → JSX: render an RSC element tree as real React elements (bundle's jsx runtime).
// Handles the client refs the coin/buy/converter pages use by rendering their SSR output
// (which we don't have) as nothing — but those are only interactive widgets (charts, forms),
// and we replace them with captured static markup where available.
import type React from "react";

type FlightNode = null | undefined | string | number | boolean | FlightElement | FlightNode[] | Record<string, unknown>;
type FlightElement = ["$", string | null, string | null, Record<string, unknown> | null];

let O: { jsx: typeof import("react/jsx-runtime"); react: typeof React } | null = null;
function rt() { O ??= (window as unknown as { __SW_ORIGINAL__: { jsx: typeof import("react/jsx-runtime"); react: typeof React } }).__SW_ORIGINAL__; if (!O) throw new Error("bridge not ready"); return O; }

export function fromFlight(node: FlightNode): React.ReactNode {
  const { jsx, jsxs, Fragment } = rt().jsx;
  const R = rt().react;

  const conv = (n: FlightNode): React.ReactNode => {
    if (n === null || n === undefined || typeof n !== "object") return n as React.ReactNode;
    if (Array.isArray(n)) {
      if (n[0] === "$") {
        const [, type, , props] = n as FlightElement;
        const p = { ...(props ?? {}) } as Record<string, unknown>;
        if (p.ref === "$undefined") delete p.ref;
        if ("children" in p) p.children = conv(p.children as unknown as FlightNode);
        if (typeof type !== "string") return null;
        if (type === "$Sreact.fragment") return jsx(Fragment, p);
        if (type.startsWith("$L")) {
          if (type === "$L16") { delete p.prefetch; return jsx("a", p); }
          return null; // other client components (charts, forms) — not renderable offline
        }
        return Array.isArray(p.children) ? jsxs(type as React.ElementType, p) : jsx(type as React.ElementType, p);
      }
      if (!Array.isArray(n)) return n as unknown as React.ReactNode;
      const out: React.ReactNode[] = [];
      for (let i = 0; i < n.length; i++) { const r = conv(n[i]); out.push(typeof r === "object" && r !== null ? R.cloneElement(r as React.ReactElement, { key: i }) : r); }
      return out;
    }
    return n as unknown as React.ReactNode;
  };
  return conv(node);
}

/** Parse the RSC flight payload of a captured page into its rows (id → parsed JSON). */
export function parseFlight(payload: string): Record<string, unknown> {
  const rows: Record<string, unknown> = {};
  for (const line of payload.split("\n")) {
    const m = line.match(/^([0-9a-fA-F]+):([A-Z])([\s\S]*)$/);
    if (!m) continue;
    try { rows[m[1]] = JSON.parse(m[3]); } catch { /* I/E rows are not JSON */ }
  }
  return rows;
}

/** Find the row that is the page's root element: ["$","main",null,{...}] or has the deepest tree. */
export function findMain(rows: Record<string, unknown>): FlightElement | null {
  let best: FlightElement | null = null, bestLen = 0;
  for (const v of Object.values(rows)) {
    if (Array.isArray(v) && v[0] === "$" && typeof v[1] === "string") {
      const len = JSON.stringify(v).length;
      if (v[1] === "main" || v[1] === "div" || v[1] === "section") if (len > bestLen) { best = v as FlightElement; bestLen = len; }
    }
  }
  return best;
}
