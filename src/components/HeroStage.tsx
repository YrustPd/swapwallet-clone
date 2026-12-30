import { useEffect, useState } from "react";
import { loadOriginal } from "../original";

/**
 * The original <HeroCoin/> already renders `.hero-stage > .hero-glow + .hero-coin` (two alternating
 * webm loops, hq/light selection, alpha-format detection, visibility pausing) — all original code.
 * We only gate it until the bundle is ready.
 */
export function HeroStage() {
  const [HeroCoin, setHeroCoin] = useState<(() => React.JSX.Element) | null>(null);
  useEffect(() => {
    let alive = true;
    loadOriginal().then((o) => { if (alive) setHeroCoin(() => o.HeroCoin); });
    return () => { alive = false; };
  }, []);
  return HeroCoin ? <HeroCoin /> : <div className="hero-stage" aria-hidden="true"><div className="hero-glow" /><div className="hero-coin" /></div>;
}
