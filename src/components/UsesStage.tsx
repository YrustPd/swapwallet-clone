import { useEffect, useState } from "react";
import { loadOriginal } from "../original";
import { WALKTHROUGH_DATA, WALKTHROUGH_STEPS } from "../data/walkthrough";
import { fromFlight } from "../flight";

type UsesWalkthrough = (p: { steps: unknown[]; data: unknown; locale?: "fa" | "en" }) => React.JSX.Element;

/**
 * The original <UsesWalkthrough/>: renders the phone stage, the "۱ از ۴" counter and the step list,
 * and drives the animated mini-app screens (buy → swap → send → shop) as a timed state machine.
 * `steps` come from the RSC flight payload, so each step's `body` is converted to real React elements.
 */
export function UsesStage() {
  const [Comp, setComp] = useState<UsesWalkthrough | null>(null);
  useEffect(() => {
    let alive = true;
    loadOriginal().then((o) => { if (alive) setComp(() => o.UsesWalkthrough as UsesWalkthrough); });
    return () => { alive = false; };
  }, []);
  if (!Comp) return <div className="hm-uw tgm-scope" />;
  const steps = (WALKTHROUGH_STEPS as unknown as Array<Record<string, unknown>>).map((s) => ({ ...s, body: fromFlight(s.body as Parameters<typeof fromFlight>[0]) }));
  return <Comp steps={steps} data={WALKTHROUGH_DATA} locale="fa" />;
}
