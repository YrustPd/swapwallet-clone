import { UsesStage } from "./UsesStage";

/** SLandchapters — mirrors the original markup 1:1; styled by src/styles/site.css */
export function SLandchapters() {
  return (
    <>
      <section className="land-sec land-chapters hm-uses" aria-labelledby="chapters-title"><div className="container"><header className="land-head reveal-armed" data-reveal="true"><p className="eyebrow">یک کیف پول</p><h2 id="chapters-title">یک موجودی، چهار کاربرد</h2><p className="land-sub">پولت در سواپ‌ولت بی‌کار نمی‌ماند: می‌خری، تبدیل می‌کنی، می‌فرستی و همان‌جا خرجش می‌کنی؛ همه از یک موجودی.</p></header><UsesStage /></div></section>
    </>
  );
}
