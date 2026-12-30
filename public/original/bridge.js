// swapwallet-clone · bridge to the original site's React components
// Loads the site's own turbopack runtime + chunks (unchanged), then instantiates only the
// modules listed below. Everything else in the bundle stays dormant (turbopack is lazy).
(function () {
  const BASE = "/original/";
  const MODULES = {"react":587291,"react-dom-client":853906,"jsx":761456,"nextimage":849401,"helpers":560247,"HeroCoin":716162,"Reveal":404990,"Play":455073,"UsesWalkthrough":302729};
  const FILES = ["turbopack-14m55koa13rx8.js","0..a43.ei-53j.js","03~yq9q893hmn.js","056fi9rev3u5u.js","05a-u_1nn6ftp.js","07krdb4yw~.gj.js","085vy4fvhih~g.js","0ca8_qqg-8sgx.js","0ejola_kzsrv..js","0knha9b1q8.qi.js","0o5akga2h4npk.js","0p9mis9w96_6q.js","0pq1_060msww3.js","0qxqrmcjla7a2.js","0tzsujb7r4zjy.js","0zr_ztnq3ndj8.js","10cvry-pyueum.js","12gworoctmx0x.js","13g2q1kg6umge.js","1443q-5.wyets.js","14x73w8jv_5it.js","15cfafe-.nelq.js"];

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
      cur.setAttribute("src", BASE + "14x73w8jv_5it.js");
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
