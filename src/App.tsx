import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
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
import { LinkInterceptor, useRoute } from "./router";
import { useOriginalBehaviours } from "./hooks/useOriginalBehaviours";
import { useImageLoad } from "./hooks/useImageLoad";

type Page = { comp: () => React.JSX.Element; title: string };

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
};

export function App() {
  const path = useRoute();
  const page = PAGES[path];
  const isHome = path === "/";
  document.title = isHome ? "سواپ‌ولت | خرید، فروش و انتقال تتر و ارز دیجیتال" : page?.title ?? "سواپ‌ولت";

  useOriginalBehaviours(path);
  useImageLoad(path);

  return (
    <LinkInterceptor>
      <SiteHeader />
      {isHome ? <HomePage /> : page ? <page.comp /> : <NotFound />}
      <SiteFooter />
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
