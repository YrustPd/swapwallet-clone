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
 */
export function useOriginalBehaviours(path: string) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // --- Reveal (verbatim from module 404990) ---
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>(".landing [data-reveal]"));
    let revealIo: IntersectionObserver | null = null;
    if (revealEls.length) {
      revealIo = new IntersectionObserver(
        (entries) => { for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); revealIo!.unobserve(e.target); } },
        { rootMargin: "0px 0px -9% 0px", threshold: 0.1 }
      );
      for (const el of revealEls) {
        if (el.getBoundingClientRect().top < 0.92 * window.innerHeight) continue; // already in view → no reveal
        el.classList.add("reveal-armed");
        revealIo.observe(el);
      }
    }

    // --- Play once (verbatim from module 455073, `once` branch) ---
    const players = Array.from(document.querySelectorAll<HTMLElement>('[data-play]'));
    const ios: IntersectionObserver[] = [];
    for (const el of players) {
      el.setAttribute("data-play", "");
      if (el.getBoundingClientRect().top < 0.92 * window.innerHeight) continue; // in view at mount → stays off (no arm)
      el.setAttribute("data-play", "armed");
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.setAttribute("data-play", "on"); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });
      io.observe(el);
      ios.push(io);
    }

    return () => { revealIo?.disconnect(); ios.forEach((i) => i.disconnect()); };
  }, [path]);
}
