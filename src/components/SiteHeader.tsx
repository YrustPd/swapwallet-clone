import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MegaBuy, MegaShop, MegaHelp } from "./MegaMenus";

const MENUS = [
  { label: "خرید ارز دیجیتال", Comp: MegaBuy },
  { label: "فروشگاه", Comp: MegaShop },
  { label: "راهنما", Comp: MegaHelp },
];

/**
 * Site header — same markup/classes as the original, with the mega-menu behaviour:
 * opens on hover (and on click), closes on leave/Escape/outside click.
 * The panel animates its `height` from 0 → content height (same as the original's JS).
 */
export function SiteHeader() {
  const [open, setOpen] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const [h, setH] = useState(0);
  const megaRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    if (open === null) { setH(0); return; }
    const el = megaRef.current;
    if (!el) return;
    // measure the inner content after it rendered for this menu
    const inner = el.firstElementChild as HTMLElement | null;
    setH(inner ? inner.offsetHeight : el.scrollHeight);
  }, [open]);

  // re-measure on resize while open
  useEffect(() => {
    if (open === null) return;
    const on = () => {
      const inner = megaRef.current?.firstElementChild as HTMLElement | null;
      if (inner) setH(inner.offsetHeight);
    };
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, [open]);

  const openNow = (i: number) => { window.clearTimeout(closeTimer.current); setOpen(i); };
  const closeSoon = () => { closeTimer.current = window.setTimeout(() => setOpen(null), 180); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setMenu(false); } };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); window.clearTimeout(closeTimer.current); };
  }, []);

  return (
    <header className="site-header" data-open={open !== null} data-menu={menu}>
      <div className="header-inner">
        <button type="button" className="nav-burger" aria-label="منو" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <a className="brand" href="/">
          <span className="brand-mark" />
          <span className="brand-name">سواپ‌ولت</span>
        </a>
        <nav className="site-nav" aria-label="اصلی" onMouseLeave={closeSoon}>
          {MENUS.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              className="nav-trigger"
              aria-expanded={open === i}
              aria-haspopup={true}
              onMouseEnter={() => openNow(i)}
              onClick={() => setOpen(open === i ? null : i)}
            >
              {label}
              <svg className="nav-caret" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="nav-search" aria-label="جستجو">
            <svg className="nav-search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span className="nav-search-label">جستجو</span>
            <kbd className="nav-search-kbd">/</kbd>
          </button>
          <a className="nav-login" href="/webapp/dashboard">ورود</a>
          <a className="nav-signup" href="/download">دریافت اپلیکیشن</a>
          <a className="nav-auth" href="/webapp/dashboard">ورود / ثبت‌نام</a>
        </div>
      </div>
      <div
        className="mega"
        ref={megaRef}
        data-state={open !== null ? "open" : "closed"}
        aria-hidden={open === null}
        style={{ height: open !== null ? h : 0 }}
        onMouseEnter={() => window.clearTimeout(closeTimer.current)}
        onMouseLeave={closeSoon}
      >
        <div className="mega-inner" key={open ?? -1}>
          {open === 0 && <MegaBuy />}
          {open === 1 && <MegaShop />}
          {open === 2 && <MegaHelp />}
        </div>
      </div>
      <div className="mega-scrim" data-state={open !== null ? "open" : "closed"} onClick={() => setOpen(null)} />
      {menu && (
        <div className="mobile-nav">
          <div className="mobile-nav-scroll">
            <div className="mobile-nav-inner">
              {MENUS.map(({ label, Comp }) => (
                <details className="m-nav-section" key={label}>
                  <summary className="m-nav-summary">
                    {label}
                    <svg className="nav-caret" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                  </summary>
                  <div className="m-nav-body"><Comp /></div>
                </details>
              ))}
            </div>
          </div>
          <div className="mobile-nav-foot">
            <a className="nav-signup" href="/download">دریافت اپلیکیشن</a>
            <a className="mobile-nav-login" href="/webapp/dashboard">ورود</a>
          </div>
        </div>
      )}
    </header>
  );
}
