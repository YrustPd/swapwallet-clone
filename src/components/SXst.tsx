

/** SXst — mirrors the original markup 1:1; styled by src/styles/site.css */
export function SXst() {
  return (
    <>
      <section className="xst" id="stocks" aria-labelledby="xst-title"><div className="container"><header className="xst-head reveal-armed" data-reveal="true"><p className="eyebrow xst-eyebrow">سهام توکنیزه‌شده</p><h2 id="xst-title">سهام شرکت‌های جهانی، <em>با تومان</em></h2><p className="xst-lead">اپل، انویدیا، تسلا و صندوق S&amp;P500 را همان‌جا می‌خری که رمزارز می‌خری. پشت هر توکن xStock یک سهم واقعی است که نهادی نظارت‌شده در سوئیس نگه می‌دارد.</p><div className="xst-actions"><a className="btn xst-btn-primary" href="/webapp/dashboard" target="_blank" rel="noreferrer" data-analytics="xstocks-buy">خرید سهام</a><a className="btn xst-btn-ghost" href="/tokenized-stocks#explorer">دیدن قیمت‌ها</a></div></header></div><div className="xst-reel" aria-hidden={true}><video className="xst-reel-video" width="1800" height="900" muted loop playsInline preload="none" tabIndex={-1}></video><span className="xst-reel-veil"></span></div></section>
    </>
  );
}
