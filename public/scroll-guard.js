// swapwallet-clone · early scroll guard
// Must run before any other script (it's a classic <script> in <head>): the app's modules
// only evaluate after the bridge loads (~1–2 s on mobile), and until then the document is a
// single viewport tall, so the browser swallows wheel/touch scrolling and scroll restoration.
// We remember the intent here and replay it once the page has grown.
(function () {
  // Theme + device detection — verbatim from the original's inline <head> script:
  //   blog/tags pages are light; device comes from the UA (ios | android | desktop) and drives
  //   [data-device=…] CSS (store buttons, QR card, platform picker).
  try {
    var p = location.pathname.replace(/^\/en(?=\/|$)/, "");
    var light = /^\/(blog|tags|docs)(\/|$)/.test(p);
    var h = document.documentElement;
    h.setAttribute("data-theme", light ? "light" : "dark");
    var u = navigator.userAgent;
    h.setAttribute("data-device", /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? "ios" : /Android/i.test(u) ? "android" : "desktop");
  } catch (e) {}

  if (!("scrollRestoration" in history)) return;
  history.scrollRestoration = "manual";

  var KEY = "sw:scrollY";
  var wantsY = Number(sessionStorage.getItem(KEY) || 0);
  var pending = 0;
  var touchY = null;
  var short = function () { return document.documentElement.scrollHeight <= window.innerHeight + 1; };

  var remember = function () { sessionStorage.setItem(KEY, String(window.scrollY)); if (!pending) wantsY = window.scrollY; };
  window.addEventListener("scroll", remember, { passive: true });
  window.addEventListener("pagehide", remember);

  var nativeScrollTo = window.scrollTo.bind(window);
  window.scrollTo = function (x, y) { if (typeof y === "number") wantsY = y; return nativeScrollTo(x, y); };

  window.addEventListener("wheel", function (e) { if (short()) pending += e.deltaY; else flush(); }, { passive: true });
  window.addEventListener("touchstart", function (e) { touchY = e.touches[0] ? e.touches[0].clientY : null; }, { passive: true });
  window.addEventListener("touchmove", function (e) {
    if (touchY == null) return;
    var y = e.touches[0] ? e.touches[0].clientY : null; if (y == null) return;
    if (short()) pending += touchY - y; else flush();
    touchY = y;
  }, { passive: true });

  function flush() {
    if (!pending) return;
    if (short()) return;
    wantsY = Math.max(0, window.scrollY + pending);
    pending = 0;
  }

  // Replay the wanted position for up to 12 s after load (the page grows in steps).
  var started = Date.now();
  (function tick() {
    if (Date.now() - started > 12000) return;
    flush();
    if (wantsY > 0 && window.scrollY !== wantsY && document.documentElement.scrollHeight - window.innerHeight >= wantsY) {
      nativeScrollTo(0, wantsY);
    }
    window.setTimeout(tick, 200);
  })();

  window.__SW_SCROLL__ = { flush: flush };
})();
