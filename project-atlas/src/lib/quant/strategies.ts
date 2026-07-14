import type { Assumption, Allocation, FinancialTwin } from "@/lib/types";
import type { AtlasScenario } from "@/lib/quant/scenarios";
import { runAtlasAnalysis } from "@/lib/quant/simulation";

export interface Strategy {
  id: string;
  name: string;
  description: string;
  allocation: Allocation;
}

export interface ConstraintResult {
  liquidityMet: boolean;
  drawdownMet: boolean;
  viable: boolean;
  reasons: string[];
}

export interface StrategyResult {
  strategy: Strategy;
  successProbability: number;
  successCount: number;
  terminalWealth: { p10: number; p50: number; p90: number };
  expectedRealReturn: number;
  annualizedVolatility: number;
  maxDrawdown: number;
  constraints: ConstraintResult;
  rank: number;
  rankAssessment: "material leader" | "indeterminate" | "not viable";
}

export interface FrontierPoint {
  id: string;
  name: string;
  allocation: Allocation;
  successProbability: number;
  expectedRealReturn: number;
  annualizedVolatility: number;
  maxDrawdown: number;
  viable: boolean;
}

export const BASELINE_STRATEGIES: Strategy[] = [
  {
    id: "current-course",
    name: "Current course",
    description: "Keeps the fictional portfolio's broad starting allocation.",
    allocation: { cash: 0.18, equities: 0.68, bonds: 0.14 },
  },
  {
    id: "capital-preservation",
    name: "Capital preservation",
    description: "More liquidity and bonds, with lower equity exposure.",
    allocation: { cash: 0.3, equities: 0.25, bonds: 0.45 },
  },
  {
    id: "resilient-balance",
    name: "Resilient balance",
    description: "A diversified middle path with a visible liquidity reserve.",
    allocation: { cash: 0.15, equities: 0.5, bonds: 0.35 },
  },
  {
    id: "long-term-growth",
    name: "Long-term growth",
    description: "Higher equity exposure in exchange for greater drawdown risk.",
    allocation: { cash: 0.08, equities: 0.72, bonds: 0.2 },
  },
];

export interface QuantRunOptions {
  twin: FinancialTwin;
  assumptions: Assumption[];
  scenario?: AtlasScenario;
  seed?: number;
  runCount?: number;
}

export function compareSuccessProbabilities(left: number, right: number, runCount: number) {
  if (runCount < 1) throw new Error("Run count must be at least 1.");
  const pooled = Math.min(1, Math.max(0, (left + right) / 2));
  const threshold = 1.96 * Math.sqrt(Math.max(0, 2 * pooled * (1 - pooled) / runCount));
  const difference = Math.abs(left - right);
  return {
    difference,
    threshold,
    assessment: difference <= threshold ? "indeterminate" as const : "material" as const,
  };
}

export function generateEfficientFrontier(options: QuantRunOptions): FrontierPoint[] {
  return runAtlasAnalysis({ ...options, includeFrontier: true, includeSensitivity: false }).frontier;
}

export interface SensitivityResult {
  testedAdjustments: number[];
  reversal?: { adjustment: number; priorLeaderId: string; newLeaderId: string };
  reversalFound: boolean;
  conclusion: string;
  summary: string;
}

export function findSensitivityReversal(options: QuantRunOptions): SensitivityResult {
  const testedAdjustments = [-0.03, -0.015, 0, 0.015, 0.03];
  const results = testedAdjustments.map((adjustment) => {
    const adjusted = options.assumptions.map((assumption) =>
      assumption.assetClass === "equities" && assumption.unit === "decimal annual return"
        ? { ...assumption, value: assumption.value + adjustment }
        : assumption,
    );
    const analysis = runAtlasAnalysis({
      ...options,
      assumptions: adjusted,
      includeFrontier: false,
      includeSensitivity: false,
    });
    return { adjustment, analysis };
  });
  const baseline = results[2].analysis;
  const baselineLeader = baseline.ranking.orderedStrategyIds[0];
  for (const result of results) {
    const leader = result.analysis.ranking.orderedStrategyIds[0];
    if (leader === baselineLeader) continue;
    const former = result.analysis.strategies.find((item) => item.strategy.id === baselineLeader);
    const replacement = result.analysis.strategies.find((item) => item.strategy.id === leader);
    if (former && replacement && compareSuccessProbabilities(
      former.successProbability, replacement.successProbability,
      result.analysis.provenance.runCount,
    ).assessment === "material") {
      const conclusion = `A material ranking reversal appears at an equity-return adjustment of ${(result.adjustment * 100).toFixed(1)} percentage points.`;
      return {
        testedAdjustments,
        reversal: { adjustment: result.adjustment, priorLeaderId: baselineLeader, newLeaderId: leader },
        reversalFound: true,
        conclusion,
        summary: conclusion,
      };
    }
  }
  const conclusion = "No material ranking reversal appears within the tested equity-return range of −3.0 to +3.0 percentage points.";
  return {
    testedAdjustments,
    reversalFound: false,
    conclusion,
    summary: conclusion,
  };
}
