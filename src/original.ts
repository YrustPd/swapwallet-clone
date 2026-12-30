// Typed access to the original site's modules, instantiated from its own (unchanged) bundle.
// The bundle is loaded once by <script src="/original/bridge.js"> in index.html (before the app),
// and the react/* shims in vite.config.ts await the same promise, so everything shares one React.
import type React from "react";

export type Orig = {
  react: typeof React;
  jsx: { jsx: typeof import("react/jsx-runtime").jsx; jsxs: typeof import("react/jsx-runtime").jsxs; Fragment: React.JSXElementConstructor<React.ReactNode> };
  "react-dom-client": { createRoot: (el: Element | DocumentFragment) => { render: (n: React.ReactNode) => void } };
  HeroCoin: () => React.JSX.Element;
  Reveal: () => null;
  Play: (p: { className?: string; style?: React.CSSProperties; once?: boolean; children?: React.ReactNode }) => React.JSX.Element;
  UsesWalkthrough: (p: { steps: unknown[]; data: unknown; locale?: "fa" | "en" }) => React.JSX.Element;
  helpers: { afterLoad: (cb: () => void) => () => void; alphaClipFormat: (v: HTMLVideoElement) => "webm" | "mov" | null; prefersReducedMotion: () => boolean };
};

declare global {
  interface Window { __SW_ORIGINAL_READY__?: Promise<Orig>; __SW_ORIGINAL__?: Orig; }
}

export function loadOriginal(): Promise<Orig> {
  if (window.__SW_ORIGINAL__) return Promise.resolve(window.__SW_ORIGINAL__);
  if (window.__SW_ORIGINAL_READY__) return window.__SW_ORIGINAL_READY__;
  return Promise.reject(new Error("bridge.js must be loaded before the app (see index.html)"));
}
