// Run the site's real turbopack runtime + all its chunks in a vm sandbox, then pull out the
// React components we want (HeroCoin, UsesWalkthrough, Reveal, Play, …) as real functions.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const JS = "/data/workspace/swapwallet/landing/js";
const files = fs.readdirSync(JS).filter((f) => f.endsWith(".js"));
const runtimeFile = files.find((f) => f.startsWith("turbopack-"));

// Minimal browser-like sandbox. The runtime needs: document.currentScript.src per chunk,
// a script loader that "resolves" chunk loads immediately, and a few globals React touches.
function makeSandbox() {
  const sb = {
    console, setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask,
    TextEncoder, TextDecoder, URL, URLSearchParams, Intl, Date, Math, JSON, Promise, Map, Set, WeakMap, WeakSet, Symbol, Error, TypeError, Object, Array, String, Number, Boolean, RegExp, Function, Proxy, Reflect, ArrayBuffer, Uint8Array, parseInt, parseFloat, isNaN, encodeURIComponent, decodeURIComponent,
    navigator: { userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36", language: "en-US", languages: ["en-US"], maxTouchPoints: 0, hardwareConcurrency: 4, platform: "Linux", vendor: "Google Inc." },
    location: { href: "https://swapwallet.app/", protocol: "https:", host: "swapwallet.app", hostname: "swapwallet.app", origin: "https://swapwallet.app", pathname: "/", search: "", hash: "" },
    matchMedia: () => ({ matches: false, media: "", addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }),
    requestIdleCallback: (f) => setTimeout(() => f({ didTimeout: false }), 0), cancelIdleCallback: clearTimeout,
    requestAnimationFrame: (f) => setTimeout(() => f(Date.now()), 16), cancelAnimationFrame: clearTimeout,
    IntersectionObserver: class { constructor(cb) { this.cb = cb; } observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } },
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    MutationObserver: class { observe() {} disconnect() {} },
    performance: { now: () => Date.now(), mark() {}, measure() {}, getEntriesByType: () => [] },
    localStorage: { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
    sessionStorage: { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
    history: { pushState() {}, replaceState() {}, state: null, length: 1 },
    fetch: () => new Promise(() => {}),
    Image: class { constructor() { this.style = {}; } },
    getComputedStyle: () => new Proxy({}, { get: () => () => "" }),
    screen: { width: 1440, height: 900, availWidth: 1440, availHeight: 900 },
    innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, outerWidth: 1440, outerHeight: 900,
    scrollX: 0, scrollY: 0, pageXOffset: 0, pageYOffset: 0,
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
    alert() {}, scrollTo() {}, scroll() {},
    HTMLIFrameElement: class { constructor() { this.style = {}; this.contentWindow = {}; } },
    HTMLImageElement: class {}, HTMLVideoElement: class {}, HTMLElement: class {}, Element: class {}, Node: class {}, Document: class {}, Window: class {},
    Event: class { constructor(t) { this.type = t; } }, CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } }, PopStateEvent: class {},
    DOMParser: class { parseFromString() { return { querySelector: () => null, querySelectorAll: () => [] }; } },
    WebAssembly: {},
    Text: class {}, Comment: class {}, DocumentFragment: class {},
    CSS: { supports: () => false, escape: (s) => s },
  };
  // document with per-chunk currentScript
  sb.document = {
    readyState: "complete", visibilityState: "visible", hidden: false, cookie: "", title: "", characterSet: "UTF-8", compatMode: "CSS1Compat",
    currentScript: null,
    documentElement: { lang: "fa", dir: "rtl", style: {}, dataset: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} }, getAttribute: () => null, setAttribute() {}, clientWidth: 1440, clientHeight: 900 },
    body: null,
    head: { appendChild() {}, insertBefore() {}, querySelector: () => null, querySelectorAll: () => [] },
    querySelector: () => null, querySelectorAll: () => [],
    getElementById: () => null, getElementsByTagName: () => [], getElementsByClassName: () => [],
    createElement(tag) { return { tagName: tag.toUpperCase(), style: {}, setAttribute() {}, getAttribute: () => null, appendChild() {}, removeChild() {}, addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 }), canPlayType: () => "", getContext: () => null, classList: { add() {}, remove() {} }, dataset: {}, children: [], childNodes: [], querySelector: () => null, querySelectorAll: () => [] }; },
    createTextNode: (t) => ({ textContent: t }), createDocumentFragment: () => ({ appendChild() {}, querySelector: () => null, querySelectorAll: () => [] }),
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
  };
  sb.document.body = sb.document.createElement("body");
  sb.window = sb; sb.self = sb; sb.globalThis = sb; sb.top = sb; sb.parent = sb;
  return sb;
}

const sb = makeSandbox();
vm.createContext(sb);

// 1) runtime — it starts by pushing its own chunk descriptor, which reads document.currentScript.src
const runtimeUrl = `https://swapwallet.app/landing/_next/static/chunks/${runtimeFile}`;
sb.document.currentScript = { getAttribute: (a) => (a === "src" ? runtimeUrl : null), src: runtimeUrl };
vm.runInContext(fs.readFileSync(path.join(JS, runtimeFile), "utf8"), sb, { filename: runtimeFile });
sb.document.currentScript = null;

// 2) chunks — the runtime's push handler reads chunk path from document.currentScript.src,
//    then calls loadChunkCached which appends a <script>; we make those resolve immediately.
// After the first run, globalThis.TURBOPACK.push is the runtime's real F().

// Pre-load every chunk file text so loadChunkCached can serve it synchronously
const chunkText = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(JS, f), "utf8")]));
// Intercept script insertion: the runtime creates <script src> and waits for onload. We run it inline instead.
sb.document.createElement = ((orig) => function (tag) {
  const el = orig.call(sb.document, tag);
  let _src = "";
  Object.defineProperty(el, "src", { get: () => _src, set(v) { _src = v; queueMicrotask(() => { const f = decodeURIComponent(v.split("/").pop().split("?")[0]); if (chunkText[f]) { sb.document.currentScript = { getAttribute: (a) => (a === "src" ? v : null), src: v }; try { vm.runInContext(chunkText[f], sb, { filename: f }); } catch (e) { console.log("chunk exec fail", f, e.message.slice(0, 100)); } sb.document.currentScript = null; } el.onload && el.onload(); }); } });
  return el;
})(sb.document.createElement);

// 3) push chunks in dependency-ish order: non-page chunks first, then everything else
const ordered = files.filter((f) => f !== runtimeFile).sort((a, b) => (a === "14x73w8jv_5it.js" ? 1 : b === "14x73w8jv_5it.js" ? -1 : 0));
for (const f of ordered) {
  const url = `https://swapwallet.app/landing/_next/static/chunks/${f}`;
  sb.document.currentScript = { getAttribute: (a) => (a === "src" ? url : null), src: url };
  try { vm.runInContext(chunkText[f], sb, { filename: f }); } catch (e) { console.log("push fail", f, e.message.slice(0, 120)); }
  sb.document.currentScript = null;
}

// 4) Give the runtime a tick to settle (chunk "loads" are microtasks)
await new Promise((r) => setTimeout(r, 300));

// 5) Introspect. Turbopack is lazy: a factory only runs when something requires it.
//    registerChunk() instantiates `runtimeModuleIds` synchronously — so we register the probe
//    factory and then a descriptor that lists it as a runtime module.
const WANT = { HeroCoin: 716162, Reveal: 404990, Play: 455073, UsesWalkthrough: 302729, helpers: 560247 };
const probeId = 999999;
const chunkUrl = `https://swapwallet.app/landing/_next/static/chunks/14x73w8jv_5it.js`;
const probeSrc = [
  `(globalThis.TURBOPACK||[]).push([document.currentScript,${probeId},e=>{`,
  `  const out={};`,
  `  for (const [k,id] of Object.entries(${JSON.stringify(WANT)})) {`,
  `    try { out[k]=e.i(id); } catch (err) { out[k]="ERR:"+String(err.message).slice(0,80); }`,
  `  }`,
  `  globalThis.__PROBE__=out;`,
  `}]);`,
  `(globalThis.TURBOPACK||[]).push([document.currentScript,{otherChunks:[],runtimeModuleIds:[${probeId}]}]);`,
].join("\n");
sb.document.currentScript = { getAttribute: (a) => (a === "src" ? chunkUrl : null), src: chunkUrl };
try { vm.runInContext(probeSrc, sb, { filename: "probe.js" }); } catch (e) { console.log("probe push fail", e.message.slice(0, 120)); }
sb.document.currentScript = null;
await new Promise((r) => setTimeout(r, 300));

if (sb.__PROBE__) {
  console.log("probe keys:", Object.keys(sb.__PROBE__).join(", "));
  const EX = "/data/workspace/swapwallet/landing/extracted";
  fs.mkdirSync(EX, { recursive: true });
  for (const [k, v] of Object.entries(sb.__PROBE__)) {
    if (typeof v === "string") { console.log(" ", k, "→", v); continue; }
    console.log(" ", k, "→", Object.keys(v).slice(0, 14).join(", "));
    for (const [name, val] of Object.entries(v)) {
      if (typeof val === "function") fs.writeFileSync(`${EX}/${k}.${name}.js`, val.toString());
    }
  }
  console.log("extracted →", fs.readdirSync(EX).join(", "));
} else {
  console.log("probe not instantiated");
}
