import type { AtlasScenario } from "@/lib/quant/scenarios";
import { SCENARIOS } from "@/lib/quant/scenarios";

export function ScenarioBuilder({ selected, onChange }: { selected: AtlasScenario; onChange: (scenario: AtlasScenario) => void }) {
  const [equityAdjustment, setEquityAdjustment] = useState(0);
  const [inflationAdjustment, setInflationAdjustment] = useState(0);
  const customScenario: AtlasScenario = {
    id: "custom",
    name: "Custom assumption set",
    description: "User-defined equity-return and inflation adjustments.",
    adjustments: [
      { unit: "decimal return adjustment", assetClass: "equities", delta: equityAdjustment / 100 },
      { unit: "decimal annual inflation", delta: inflationAdjustment / 100 },
    ],
  };
  return (
    <section className="workspace-section scenario-section" id="stage-3" aria-labelledby="scenario-title">
      <div className="section-heading"><p className="eyebrow">03 · Scenario lab</p><h2 id="scenario-title">Challenge the baseline.</h2><p>Activate one macro lens at a time. Each rerun keeps the before-and-after assumptions visible.</p></div>
      <div className="scenario-grid">
        {SCENARIOS.map((scenario) => <button type="button" key={scenario.id} aria-pressed={selected.id === scenario.id} onClick={() => onChange(scenario)}><span>{scenario.id === "baseline" ? "00" : `0${SCENARIOS.indexOf(scenario)}`}</span><strong>{scenario.name}</strong><small>{scenario.description}</small></button>)}
        <div className={selected.id === "custom" ? "custom-scenario active" : "custom-scenario"}>
          <span className="custom-number">04</span><strong>Custom assumptions</strong>
          <label>Equity return adjustment ({equityAdjustment > 0 ? "+" : ""}{equityAdjustment.toFixed(1)} pp)<input aria-label="Custom equity return adjustment" type="range" min="-5" max="5" step="0.5" value={equityAdjustment} onChange={(event) => setEquityAdjustment(Number(event.target.value))}/></label>
          <label>Inflation adjustment ({inflationAdjustment > 0 ? "+" : ""}{inflationAdjustment.toFixed(1)} pp)<input aria-label="Custom inflation adjustment" type="range" min="-3" max="5" step="0.5" value={inflationAdjustment} onChange={(event) => setInflationAdjustment(Number(event.target.value))}/></label>
          <button type="button" className="secondary" onClick={() => onChange(customScenario)}>Apply custom assumptions</button>
        </div>
      </div>
    </section>
  );
}
import { useState } from "react";
