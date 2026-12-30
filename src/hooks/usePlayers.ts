import { useEffect } from "react";

/**
 * The original site arms each animated "player" (`data-play="armed"`) and flips it to
 * `data-play="on"` when it scrolls into view; CSS keyframes take over from there.
 */
const PLAYERS = ['.hm-appcard[data-play="armed"]', '.hm-box-art[data-play="armed"]', '.hm-cw[data-play="armed"]', '.hm-tg-window[data-play="armed"]', '.hm-uw[data-play="armed"]'];

function ensurePlaying(el: HTMLElement) {
  el.querySelectorAll<HTMLVideoElement>("video").forEach((v) => {
    v.muted = true;
    v.defaultMuted = true;
    if (v.paused) v.play().catch(() => {});
  });
}

export function usePlayers(path: string) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          if (el.hasAttribute("data-play")) el.setAttribute("data-play", "on");
          ensurePlaying(el);
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.15 }
    );
    for (const p of PLAYERS) document.querySelectorAll(p).forEach((el) => io.observe(el));

    // hero coin: videos are muted webm loops; make sure they start as soon as metadata is ready
    const coin = document.querySelector<HTMLElement>(".hero-coin");
    if (coin) {
      coin.setAttribute("data-playing", "true");
      coin.querySelectorAll<HTMLVideoElement>("video").forEach((v) => {
        v.muted = true; v.defaultMuted = true; v.preload = "auto";
        v.addEventListener("loadedmetadata", () => v.play().catch(() => {}), { once: true });
        v.load();
        v.play().catch(() => {});
      });
    }
    return () => io.disconnect();
  }, [path]);
}

/**
 * "One balance, four uses" — the phone stage cycles through 4 steps on its own
 * (`.hm-uw-steps` → `.hm-uw-step[data-on]`, dots `.hm-uw-count i[data-on]`).
 * Advances every ~4.5s and pauses when hovered; a click pins a step.
 */
export function useUsesCarousel(path: string) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".hm-uw");
    if (!root) return;
    const steps = Array.from(root.querySelectorAll<HTMLElement>(".hm-uw-step"));
    const dots = Array.from(root.querySelectorAll<HTMLElement>(".hm-uw-count i"));
    if (!steps.length) return;
    let i = 0;
    let timer: number | undefined;
    let pinned = false;

    const apply = (n: number) => {
      i = (n + steps.length) % steps.length;
      steps.forEach((s, k) => s.toggleAttribute("data-on", k === i));
      dots.forEach((d, k) => d.toggleAttribute("data-on", k === i));
      const counter = root.querySelector<HTMLElement>(".hm-uw-count span");
      if (counter) counter.textContent = ["۱ از ۴", "۲ از ۴", "۳ از ۴", "۴ از ۴"][i];
    };
    const start = () => { stop(); timer = window.setInterval(() => { if (!pinned) apply(i + 1); }, 4500); };
    const stop = () => { if (timer) window.clearInterval(timer); timer = undefined; };

    apply(0);
    start();
    root.addEventListener("pointerenter", stop);
    root.addEventListener("pointerleave", start);
    steps.forEach((s, k) => {
      const btn = s.querySelector("h3 button") as HTMLButtonElement | null;
      const pin = () => { pinned = true; apply(k); };
      (btn ?? s).addEventListener("click", pin);
    });
    return () => {
      stop();
      root.removeEventListener("pointerenter", stop);
      root.removeEventListener("pointerleave", start);
    };
  }, [path]);
}
