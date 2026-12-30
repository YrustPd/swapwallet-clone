import { useEffect } from "react";

/**
 * Images that fade in on load: the original sets `data-loaded` on the wrapper from the <img>
 * onLoad (and checks `.complete` on mount). CSS: `.prod-card-media img{opacity:0}` →
 * `[data-loaded] img{opacity:1}`. Our markup is static, so we do it for every such wrapper.
 */
export function useImageLoad(path: string) {
  useEffect(() => {
    const wrappers = Array.from(document.querySelectorAll<HTMLElement>(".prod-card-media, [data-img-fade]"));
    const pending: Array<() => void> = [];
    for (const w of wrappers) {
      const img = w.querySelector("img");
      if (!img) continue;
      if (img.complete && img.naturalWidth > 0) { w.setAttribute("data-loaded", ""); continue; }
      const onLoad = () => { w.setAttribute("data-loaded", ""); img.removeEventListener("load", onLoad); };
      img.addEventListener("load", onLoad);
      pending.push(() => img.removeEventListener("load", onLoad));
    }
    return () => pending.forEach((f) => f());
  }, [path]);
}
