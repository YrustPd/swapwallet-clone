import { useEffect } from "react";

/**
 * Wires the original site's <Reveal/> and <Play/> behaviours onto the static markup.
 *
 * The original renders `<Reveal/>` once (a null-rendering component that arms
 * `.landing [data-reveal]` with an IntersectionObserver) and wraps each animated block in
 * `<Play once className="hm-cw">…</Play>`, which toggles `data-play="armed" → "on"` on enter.
 *
 * Our markup was captured with those wrappers already present (data-play="armed"), so we run
 * the exact same observer logic against the existing DOM instead of re-wrapping.
 *
 * Two things differ from the original and must be handled:
 *  - layout settles late here (the bridge mounts HeroCoin/UsesWalkthrough, lazy images load),
 *    so "is it in the viewport?" must be re-evaluated after each settle, not only on mount;
 *  - the browser may restore a previous scroll position after reload, leaving elements that
 *    were armed at the top now in view without an intersection event → re-check on scroll settle.
 */
export function useOriginalBehaviours(path: string) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const revealEls = Array.from(document.querySelectorAll<HTMLElement>(".landing [data-reveal]"));
    const players = Array.from(document.querySelectorAll<HTMLElement>("[data-play]"));
    if (!revealEls.length && !players.length) return;

    let revealIo: IntersectionObserver | null = null;
    const playerIos = new Map<HTMLElement, IntersectionObserver>();
    const armed = new Set<HTMLElement>();
    const done = new Set<HTMLElement>();

    const inView = (el: HTMLElement) => el.getBoundingClientRect().top < 0.92 * window.innerHeight;

    const arm = (el: HTMLElement, isReveal: boolean) => {
      if (done.has(el) || armed.has(el)) return;
      if (inView(el)) {
        // already visible at (re)evaluation → show immediately, same as the original's mount path
        if (isReveal) el.classList.remove("reveal-armed"); else el.setAttribute("data-play", "on");
        done.add(el);
        return;
      }
      if (isReveal) { el.classList.add("reveal-armed"); }
      else { el.setAttribute("data-play", "armed"); }
      const io = new IntersectionObserver(
        (entries) => { for (const e of entries) if (e.isIntersecting) { if (isReveal) e.target.classList.add("is-in"); else e.target.setAttribute("data-play", "on"); done.add(el); armed.delete(el); io.disconnect(); } },
        isReveal ? { rootMargin: "0px 0px -9% 0px", threshold: 0.1 } : { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
      );
      io.observe(el);
      armed.add(el);
      if (!isReveal) playerIos.set(el, io); else revealIo = io;
    };

    const evaluateAll = () => {
      for (const el of revealEls) if (!done.has(el)) arm(el, true);
      for (const el of players) if (!done.has(el)) arm(el, false);
    };

    // 1) mount; 2) after the browser's scroll restoration (if any) settles; 3) as layout settles
    evaluateAll();
    const t1 = window.setTimeout(evaluateAll, 400);
    const t2 = window.setTimeout(evaluateAll, 1500);
    const t3 = window.setTimeout(evaluateAll, 3500);
    // an element we armed can become visible without an intersection event if the layout above it
    // shrinks (images/fonts settle) — poll cheaply a few times, then stop
    let polls = 0;
    const poll = window.setInterval(() => { if (++polls > 20) { window.clearInterval(poll); return; } evaluateAll(); }, 500);
    // when the user scrolls, anything armed that is now in view but didn't fire (restored scroll,
    // anchor jump) gets shown on the next scroll settle
    let scrollTimer: number | undefined;
    const onScroll = () => { window.clearTimeout(scrollTimer); scrollTimer = window.setTimeout(evaluateAll, 180); };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      for (const t of [t1, t2, t3]) window.clearTimeout(t);
      window.clearInterval(poll);
      window.clearTimeout(scrollTimer);
      window.removeEventListener("scroll", onScroll);
      revealIo?.disconnect();
      playerIos.forEach((io) => io.disconnect());
    };
  }, [path]);
}
