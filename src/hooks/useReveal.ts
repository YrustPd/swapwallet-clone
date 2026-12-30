import { useEffect } from "react";

/**
 * Scroll-reveal — same behaviour as the original site:
 * `[data-reveal]` elements start at opacity 0 (class `reveal-armed`), then get `is-in`
 * when they enter the viewport, which plays the `landReveal` keyframe with an optional `--rd` delay.
 * Re-runs on every route change.
 */
export function useReveal(path: string) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
}
