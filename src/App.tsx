import React, { Suspense } from "react";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeaderEn } from "./components/SiteHeaderEn";
import { SiteFooterEn } from "./components/SiteFooterEn";
import { ChatLauncher } from "./components/ChatLauncher";
import { HomePage } from "./pages/HomePage";
import { PDownload } from "./pages/PDownload";
import { PFee } from "./pages/PFee";
import { PPrices } from "./pages/PPrices";
import { PCoins } from "./pages/PCoins";
import { PShop } from "./pages/PShop";
import { PBox } from "./pages/PBox";
import { PTelegram } from "./pages/PTelegram";
import { PContact } from "./pages/PContact";
import { PSupport } from "./pages/PSupport";
import { PTokenizedStocks } from "./pages/PTokenizedStocks";
import { PChangelog } from "./pages/PChangelog";
import { PBlog } from "./pages/PBlog";
import { PAmlChecker } from "./pages/PAmlChecker";
import { PCurrencyConverter } from "./pages/PCurrencyConverter";
import { PAbout } from "./pages/PAbout";
import { PSecurity } from "./pages/PSecurity";
import { PTerms } from "./pages/PTerms";
import { PPrivacy } from "./pages/PPrivacy";
import { PTags } from "./pages/PTags";
import { PDocs } from "./pages/PDocs";
import { PMcpServer } from "./pages/PMcpServer";
import { PLab } from "./pages/PLab";
import { PExternalPrices } from "./pages/PExternalPrices";
import { PEn } from "./pages/PEn";
import { PEnDownload } from "./pages/PEnDownload";
import { PEnFee } from "./pages/PEnFee";
import { PEnPrices } from "./pages/PEnPrices";
import { PEnCoins } from "./pages/PEnCoins";
import { PEnShop } from "./pages/PEnShop";
import { PEnBox } from "./pages/PEnBox";
import { PEnTelegram } from "./pages/PEnTelegram";
import { PEnContact } from "./pages/PEnContact";
import { PEnTokenizedStocks } from "./pages/PEnTokenizedStocks";
import { PEnCurrencyConverter } from "./pages/PEnCurrencyConverter";
import { LinkInterceptor, useRoute } from "./router";
import { DYNAMIC_PAGES } from "./routes.generated";
import { useOriginalBehaviours } from "./hooks/useOriginalBehaviours";
import { useImageLoad } from "./hooks/useImageLoad";

type Page = { comp: React.ComponentType; title: string; lang?: string };

/** path → page (markup captured 1:1 from the original). */
const PAGES: Record<string, Page> = {
  "/download": { comp: PDownload, title: "دانلود اپلیکیشن برای اندروید و آیفون · سواپ‌ولت" },
  "/fee": { comp: PFee, title: "کارمزد معاملات و برداشت · سواپ‌ولت" },
  "/prices": { comp: PPrices, title: "قیمت لحظه‌ای ارزهای دیجیتال به تومان و دلار · سواپ‌ولت" },
  "/coins": { comp: PCoins, title: "لیست ارزهای دیجیتال قابل خرید و فروش · سواپ‌ولت" },
  "/shop": { comp: PShop, title: "خرید گیفت‌کارت و اشتراک خارجی با تومان · سواپ‌ولت" },
  "/box": { comp: PBox, title: "باکس؛ پس‌انداز جداگانه و سبد ارز دیجیتال · سواپ‌ولت" },
  "/telegram": { comp: PTelegram, title: "صرافی تلگرامی؛ خرید و فروش تتر در تلگرام · سواپ‌ولت" },
  "/contact": { comp: PContact, title: "تماس با ما · سواپ‌ولت" },
  "/support": { comp: PSupport, title: "مرکز راهنما · سواپ‌ولت" },
  "/tokenized-stocks": { comp: PTokenizedStocks, title: "خرید سهام شرکت‌های بزرگ جهانی در ایران · سواپ‌ولت" },
  "/changelog": { comp: PChangelog, title: "تغییرات · سواپ‌ولت" },
  "/blog": { comp: PBlog, title: "وبلاگ · سواپ‌ولت" },
  "/aml-checker": { comp: PAmlChecker, title: "چک کردن ولت و تشخیص تتر تمیز (بررسی AML رایگان)" },
  "/currency-converter": { comp: PCurrencyConverter, title: "مبدل ارز | تبدیل ارز دیجیتال، دلار و طلا به تومان" },
  "/about": { comp: PAbout, title: "درباره ما · سواپ‌ولت" },
  "/security": { comp: PSecurity, title: "امنیت و گزارش آسیب‌پذیری · سواپ‌ولت" },
  "/terms": { comp: PTerms, title: "قوانین و مقررات · سواپ‌ولت" },
  "/privacy": { comp: PPrivacy, title: "سیاست حریم خصوصی · سواپ‌ولت" },
  "/tags": { comp: PTags, title: "موضوع‌های وبلاگ · سواپ‌ولت" },
  "/docs": { comp: PDocs, title: "مستندات API سواپ‌ولت" },
  "/mcp-server": { comp: PMcpServer, title: "سرور MCP سواپ‌ولت: اتصال Claude و ChatGPT به صرافی" },
  "/lab": { comp: PLab, title: "آزمایشگاه؛ ابزارهای کوچک با قیمت زنده‌ی بازار · سواپ‌ولت" },
  "/external-prices": { comp: PExternalPrices, title: "قیمت لحظه‌ای دلار، یورو، سکه و طلا · سواپ‌ولت" },
  // English (LTR)
  "/en": { comp: PEn, title: "SwapWallet: Crypto Exchange in Iran | Buy, Sell & Send Crypto", lang: "en" } as Page,
  "/en/download": { comp: PEnDownload, title: "Download the SwapWallet App for Android (APK) & iPhone", lang: "en" } as Page,
  "/en/fee": { comp: PEnFee, title: "Trading Fees & Crypto Withdrawal Fees by Network", lang: "en" } as Page,
  "/en/prices": { comp: PEnPrices, title: "Live Crypto Prices in Toman (IRT) and USD", lang: "en" } as Page,
  "/en/coins": { comp: PEnCoins, title: "Buy & Sell Crypto in Iran: Supported Coins", lang: "en" } as Page,
  "/en/shop": { comp: PEnShop, title: "Buy Gift Cards & Subscriptions with USDT", lang: "en" } as Page,
  "/en/box": { comp: PEnBox, title: "Boxes: Crypto Savings and a Crypto Pie in One Buy", lang: "en" } as Page,
  "/en/telegram": { comp: PEnTelegram, title: "Buy, Sell & Send USDT in Telegram", lang: "en" } as Page,
  "/en/contact": { comp: PEnContact, title: "Contact SwapWallet Support", lang: "en" } as Page,
  "/en/tokenized-stocks": { comp: PEnTokenizedStocks, title: "Buy Tokenized Stocks (xStocks) in Iran", lang: "en" } as Page,
  "/en/currency-converter": { comp: PEnCurrencyConverter, title: "Currency Converter: Crypto, Dollars and Gold to Toman", lang: "en" } as Page,
};

export function App() {
  const path = useRoute();
  const page = PAGES[path] ?? DYNAMIC_PAGES[path];
  const isHome = path === "/";
  const isEn = path.startsWith("/en");
  document.title = isHome ? "سواپ‌ولت | خرید، فروش و انتقال تتر و ارز دیجیتال" : page?.title ?? "سواپ‌ولت";
  document.documentElement.lang = isEn ? "en" : "fa";
  document.documentElement.dir = isEn ? "ltr" : "rtl";
  // /docs has its own shell: light theme + its own font-variable classes on <html> (as on the original)
  const html = document.documentElement;
  const DOCS_CLASSES = ["plexsans_e3a2b1bc-module__TENYcG__variable", "plexmono_390a8996-module__XzpizW__variable", "azarmehr_c8157b81-module__nMYTTW__variable", "pinar_6918eeac-module__EmKgtG__variable"];
  const isDocs = path === "/docs" || path.startsWith("/docs/");
  // theme: blog/tags/docs are light (same rule as the original's inline head script)
  const light = isDocs || /^\/(blog|tags)(\/|$)/.test(path.replace(/^\/en(?=\/|$)/, ""));
  html.setAttribute("data-theme", light ? "light" : "dark");
  DOCS_CLASSES.forEach((c) => isDocs ? html.classList.add(c) : html.classList.remove(c));
  // /docs also carries its locale + shell classes on <body> (".ad-body-root.ad-fa" / ".ad-en")
  const docsBody = isDocs ? "ad-body-root " + (isEn ? "ad-en" : "ad-fa") : "";
  if (document.body.className !== docsBody) document.body.className = docsBody;

  useOriginalBehaviours(path);
  useImageLoad(path);

  // /docs ships its own shell (.ad-root with its own header/footer) — render it bare
  if (path === "/docs" || path.startsWith("/docs/")) return <LinkInterceptor>{page ? <Suspense fallback={null}><page.comp /></Suspense> : <NotFound />}</LinkInterceptor>;

  const Header = isEn ? SiteHeaderEn : SiteHeader;
  const Footer = isEn ? SiteFooterEn : SiteFooter;
  return (
    <LinkInterceptor>
      <Header />
      {isHome ? <HomePage /> : page ? <Suspense fallback={null}><page.comp /></Suspense> : <NotFound />}
      <Footer />
      <ChatLauncher />
    </LinkInterceptor>
  );
}

function NotFound() {
  return (
    <main className="container" style={{ paddingBlock: "6rem", textAlign: "center" } as React.CSSProperties}>
      <h1>صفحه پیدا نشد</h1>
      <p className="land-sub" style={{ marginInline: "auto" } as React.CSSProperties}>آدرس مورد نظر وجود ندارد. <a href="/" style={{ color: "var(--brand-ink)" } as React.CSSProperties}>بازگشت به خانه</a></p>
    </main>
  );
}
