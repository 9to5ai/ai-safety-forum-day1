import type { Assumption, AssetClass } from "@/lib/types";

export interface ScenarioAdjustment {
  unit: Assumption["unit"];
  assetClass?: AssetClass;
  delta: number;
}

export interface AtlasScenario {
  id: string;
  name: string;
  description: string;
  adjustments: ScenarioAdjustment[];
}

export const BASELINE_SCENARIO: AtlasScenario = {
  id: "baseline",
  name: "Baseline assumptions",
  description: "The versioned illustrative assumptions without a macro shock.",
  adjustments: [],
};

export const SCENARIOS: AtlasScenario[] = [
  BASELINE_SCENARIO,
  {
    id: "recession",
    name: "Global recession",
    description: "Lower broad-asset returns and higher equity volatility.",
    adjustments: [
      { unit: "decimal return adjustment", assetClass: "equities", delta: -0.035 },
      { unit: "decimal return adjustment", assetClass: "bonds", delta: -0.005 },
      { unit: "decimal annual volatility", assetClass: "equities", delta: 0.05 },
    ],
  },
  {
    id: "high-inflation",
    name: "Inflation remains high",
    description: "Inflation rises while bonds and equities face a modest return drag.",
    adjustments: [
      { unit: "decimal annual inflation", delta: 0.03 },
      { unit: "decimal return adjustment", assetClass: "bonds", delta: -0.012 },
      { unit: "decimal return adjustment", assetClass: "equities", delta: -0.01 },
    ],
  },
  {
    id: "ai-boom",
    name: "Productivity-led growth",
    description: "A user-testable upside case for broad equities with greater dispersion.",
    adjustments: [
      { unit: "decimal return adjustment", assetClass: "equities", delta: 0.025 },
      { unit: "decimal annual volatility", assetClass: "equities", delta: 0.02 },
    ],
  },
];

export interface ScenarioTransform {
  scenario: AtlasScenario;
  before: Assumption[];
  after: Assumption[];
  changes: Array<{ assumptionId: string; before: number; after: number }>;
}

export function applyScenario(
  assumptions: Assumption[],
  scenario: AtlasScenario = BASELINE_SCENARIO,
): ScenarioTransform {
  const before = structuredClone(assumptions);
  const changes: ScenarioTransform["changes"] = [];
  const after = before.map((assumption) => {
    let delta = 0;
    for (const adjustment of scenario.adjustments) {
      const assetMatches = adjustment.assetClass === undefined ||
        adjustment.assetClass === assumption.assetClass;
      if (!assetMatches) continue;
      if (adjustment.unit === "decimal return adjustment" &&
        assumption.unit === "decimal annual return") {
        delta += adjustment.delta;
      } else if (adjustment.unit === assumption.unit) {
        delta += adjustment.delta;
      }
    }
    if (delta === 0) return assumption;
    const value = assumption.unit === "decimal annual volatility"
      ? Math.max(0, assumption.value + delta)
      : assumption.value + delta;
    changes.push({ assumptionId: assumption.id, before: assumption.value, after: value });
    return { ...assumption, value };
  });
  return { scenario, before, after, changes };
}
