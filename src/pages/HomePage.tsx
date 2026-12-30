import { SHero } from "../components/SHero";
import { SHmtrust } from "../components/SHmtrust";
import { SLandmarkets } from "../components/SLandmarkets";
import { SLandchapters } from "../components/SLandchapters";
import { SStory } from "../components/SStory";
import { SHmbox } from "../components/SHmbox";
import { STg } from "../components/STg";
import { SLandshop } from "../components/SLandshop";
import { SXst } from "../components/SXst";
import { SAi } from "../components/SAi";
import { SSec } from "../components/SSec";
import { SLandblog } from "../components/SLandblog";
import { SStart } from "../components/SStart";
import { SLandfaq } from "../components/SLandfaq";

/** Mirrors swapwallet.app landing page markup 1:1. Styling lives in src/styles/site.css (the site's real stylesheet). */
export function HomePage() {
  return (
    <main>
      <div className="landing">
        <SHero />
        <SHmtrust />
        <SLandmarkets />
        <SLandchapters />
        <SStory />
        <SHmbox />
        <STg />
        <SLandshop />
        <SXst />
        <SAi />
        <SSec />
        <SLandblog />
        <SStart />
        <SLandfaq />
      </div>
    </main>
  );
}
