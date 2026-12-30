// Convert React Flight (RSC) element arrays into real React elements at runtime.
// Flight element: ["$", type, key, props] where type is a tag string, "$Lxx" client ref, or "$Sreact.fragment".
import type React from "react";

type FlightNode = null | undefined | string | number | boolean | FlightElement | FlightNode[];
type FlightElement = ["$", string, string | null, Record<string, unknown> | null];

/** Convert a Flight element tree into React elements using the bundle's own jsx runtime. */
export function fromFlight(node: FlightNode): React.ReactNode {
  const O = window.__SW_ORIGINAL__;
  if (!O) throw new Error("bridge not ready");
  const { jsx, jsxs, Fragment } = O.jsx;
  const R = O.react;

  const conv = (n: FlightNode): React.ReactNode => {
    if (n === null || n === undefined || typeof n !== "object") return n as React.ReactNode;
    if (Array.isArray(n)) {
      // an element
      if (n[0] === "$") {
        const [, type, , props] = n as FlightElement;
        const p = { ...(props ?? {}) } as Record<string, unknown>;
        // React Flight encodes "no ref" as the string "$undefined"; the client replaces it before rendering.
        if (p.ref === "$undefined") delete p.ref;
        if ("children" in p) p.children = conv(p.children as FlightNode);
        // Client component refs: next/link ($L16) renders a plain <a> on the client (prefetch is a no-op here).
        // Any other client ref we can't resolve offline renders nothing.
        if (typeof type === "string" && type.startsWith("$L")) {
          if (type === "$L16") { delete p.prefetch; return jsx("a", p); }
          return null;
        }
        if (type === "$Sreact.fragment" || type === "react.fragment") return jsx(Fragment, p);
        const el = Array.isArray(p.children) ? jsxs(type as React.ElementType, p) : jsx(type as React.ElementType, p);
        return el;
      }
      // a list of nodes
      return (n as FlightNode[]).map((c, i) => {
        const r = conv(c);
        return typeof r === "object" && r !== null ? (R.cloneElement(r as React.ReactElement, { key: i })) : r;
      });
    }
    // plain object (e.g. style) — pass through
    return n as unknown as React.ReactNode;
  };
  return conv(node);
}

