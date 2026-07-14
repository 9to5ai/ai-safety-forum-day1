import { describe, expect, it } from "vitest";

import { demoAssumptions, demoFinancialTwin } from "@/data/demo-profile";
import { createSeededRandom, createStandardNormalDraws } from "@/lib/quant/prng";
import {
  BASELINE_SCENARIO,
  SCENARIOS,
  applyScenario,
} from "@/lib/quant/scenarios";
import {
  runAtlasAnalysis,
  simulateSimpleReturns,
} from "@/lib/quant/simulation";
import {
  BASELINE_STRATEGIES,
  compareSuccessProbabilities,
  findSensitivityReversal,
  generateEfficientFrontier,
} from "@/lib/quant/strategies";

const cloneTwin = () => structuredClone(demoFinancialTwin);

describe("seeded random source", () => {
  it("is stable for a seed and changes for another seed", () => {
    const first = createSeededRandom(271828);
    const replay = createSeededRandom(271828);
    const changed = createSeededRandom(271829);
    const sample = Array.from({ length: 8 }, () => first());

    expect(Array.from({ length: 8 }, () => replay())).toEqual(sample);
    expect(Array.from({ length: 8 }, () => changed())).not.toEqual(sample);
  });

  it("creates reusable common draws", () => {
    expect(createStandardNormalDraws(5, 3, 42)).toEqual(
      createStandardNormalDraws(5, 3, 42),
    );
  });
});

describe("scenario assumptions", () => {
  it("retains before and after assumptions", () => {
    const transformed = applyScenario(demoAssumptions, SCENARIOS[1]);
    expect(BASELINE_SCENARIO.adjustments).toHaveLength(0);
    expect(transformed.before).toEqual(demoAssumptions);
    expect(transformed.after).not.toEqual(transformed.before);
    expect(transformed.changes.length).toBeGreaterThan(0);
  });
});

describe("Atlas simulation", () => {
  it("replays exactly for the same seed and changes for a different seed", () => {
    const first = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, seed: 17, runCount: 240,
    });
    const replay = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, seed: 17, runCount: 240,
    });
    const changed = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, seed: 18, runCount: 240,
    });

    expect(replay).toEqual(first);
    expect(changed.strategies[0].terminalWealth).not.toEqual(
      first.strategies[0].terminalWealth,
    );
  });

  it("is deterministic when all volatility is zero", () => {
    const assumptions = demoAssumptions.map((assumption) =>
      assumption.unit === "decimal annual volatility"
        ? { ...assumption, value: 0 }
        : assumption,
    );
    const result = runAtlasAnalysis({
      twin: cloneTwin(), assumptions, seed: 1, runCount: 25,
    });
    expect(result.strategies[0].terminalWealth.p10).toBeCloseTo(
      result.strategies[0].terminalWealth.p90,
      8,
    );
  });

  it("converts log returns to simple returns above the total-loss floor", () => {
    const returns = simulateSimpleReturns([-100, -4, 0, 1, 100]);
    expect(returns.every((value) => value > -1 && Number.isFinite(value))).toBe(true);
  });

  it("respects monotonic goal and contribution relationships", () => {
    const base = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, runCount: 400, seed: 91,
    });
    const harderTwin = cloneTwin();
    harderTwin.goal.target.amount *= 2;
    const harder = runAtlasAnalysis({
      twin: harderTwin, assumptions: demoAssumptions, runCount: 400, seed: 91,
    });
    const fundedTwin = cloneTwin();
    fundedTwin.portfolio.annualContribution.amount *= 2;
    const funded = runAtlasAnalysis({
      twin: fundedTwin, assumptions: demoAssumptions, runCount: 400, seed: 91,
    });

    expect(harder.strategies[0].successProbability).toBeLessThanOrEqual(
      base.strategies[0].successProbability,
    );
    expect(funded.strategies[0].successProbability).toBeGreaterThanOrEqual(
      base.strategies[0].successProbability,
    );
  });

  it("returns finite, ordered, bounded metrics and valid allocations", () => {
    const result = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, runCount: 300, seed: 73,
    });
    expect(result.strategies).toHaveLength(4);
    for (const item of result.strategies) {
      const { p10, p50, p90 } = item.terminalWealth;
      expect(p10).toBeLessThanOrEqual(p50);
      expect(p50).toBeLessThanOrEqual(p90);
      expect(Object.values(item).flatMap((value) =>
        typeof value === "number" ? [value] : [],
      ).every(Number.isFinite)).toBe(true);
      expect(item.successProbability).toBeGreaterThanOrEqual(0);
      expect(item.successProbability).toBeLessThanOrEqual(1);
      expect(item.maxDrawdown).toBeGreaterThanOrEqual(0);
      expect(item.maxDrawdown).toBeLessThanOrEqual(1);
      expect(Object.values(item.strategy.allocation).reduce((a, b) => a + b, 0))
        .toBeCloseTo(1, 10);
    }
    expect(result.provenance.runCount).toBe(300);
    expect(result.provenance.commonDrawsDigest).toMatch(/^[a-f0-9]{8}$/);
  });

  it("caps paths, rejects invalid path counts, and validates inputs", () => {
    expect(() => runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, runCount: 10_001,
    })).toThrow(/10,000/);
    expect(() => runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, runCount: 0,
    })).toThrow(/at least 1/);
  });

  it("excludes property and models super only through underlying allocation", () => {
    const initial = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, runCount: 120, seed: 8,
    });
    const propertyTwin = cloneTwin();
    propertyTwin.context.propertyValue.amount *= 20;
    const propertyChanged = runAtlasAnalysis({
      twin: propertyTwin, assumptions: demoAssumptions, runCount: 120, seed: 8,
    });
    expect(propertyChanged.strategies).toEqual(initial.strategies);
    expect(propertyChanged.startingInvestableWealth).toBe(initial.startingInvestableWealth);
    expect(propertyChanged.propertyContextValue).not.toBe(initial.propertyContextValue);

    const superTwin = cloneTwin();
    superTwin.superannuation.underlyingAllocation = { cash: 1, equities: 0, bonds: 0 };
    const superChanged = runAtlasAnalysis({
      twin: superTwin, assumptions: demoAssumptions, runCount: 120, seed: 8,
    });
    expect(superChanged.strategies[0].terminalWealth).not.toEqual(
      initial.strategies[0].terminalWealth,
    );
  });

  it("records scenario deltas and uses common draws across comparisons", () => {
    const result = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, scenario: SCENARIOS[1],
      runCount: 180, seed: 42,
    });
    expect(result.scenario.before).not.toEqual(result.scenario.after);
    const baseline = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, scenario: BASELINE_SCENARIO,
      runCount: 180, seed: 42,
    });
    expect(result.provenance.commonDrawsDigest).toBe(baseline.provenance.commonDrawsDigest);
  });

  it("derives current course from imported holdings and tests liquidity after debt", () => {
    const twin = cloneTwin();
    twin.portfolio.cash.amount = 500_000;
    twin.portfolio.equities.amount = 300_000;
    twin.portfolio.etfs.amount = 0;
    twin.portfolio.bonds.amount = 200_000;
    twin.constraints.liabilities.amount = 900_000;
    twin.constraints.requiredLiquidity.amount = 60_000;
    const result = runAtlasAnalysis({ twin, assumptions: demoAssumptions, runCount: 120, seed: 9 });
    const current = result.strategies.find((item) => item.strategy.id === "current-course");
    expect(current?.strategy.allocation).toEqual({ cash: 0.5, equities: 0.3, bonds: 0.2 });
    expect(current?.constraints.liquidityMet).toBe(false);
  });

  it("reports viable constraint flags", () => {
    const result = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, runCount: 250, seed: 55,
    });
    for (const item of result.strategies) {
      expect(item.constraints.viable).toBe(
        item.constraints.liquidityMet && item.constraints.drawdownMet,
      );
    }
    expect(result.strategies.some((item) => !item.constraints.viable)).toBe(true);
  });

  it("labels comparisons inside sampling uncertainty indeterminate", () => {
    expect(compareSuccessProbabilities(0.5, 0.51, 2_000)).toMatchObject({
      assessment: "indeterminate",
    });
    expect(compareSuccessProbabilities(0.5, 0.7, 2_000)).toMatchObject({
      assessment: "material",
    });
  });

  it("produces a bounded frontier and sensitivity conclusion", () => {
    const frontier = generateEfficientFrontier({
      twin: cloneTwin(), assumptions: demoAssumptions, seed: 4, runCount: 120,
    });
    expect(frontier.length).toBeGreaterThan(2);
    expect(frontier.every((point) => point.successProbability >= 0 &&
      point.successProbability <= 1 && point.annualizedVolatility >= 0)).toBe(true);

    const sensitivity = findSensitivityReversal({
      twin: cloneTwin(), assumptions: demoAssumptions, seed: 4, runCount: 120,
    });
    expect(sensitivity.testedAdjustments).toEqual([-0.03, -0.015, 0, 0.015, 0.03]);
    expect(sensitivity.conclusion.length).toBeGreaterThan(20);
  });

  it("matches the version-one golden fixture", () => {
    const result = runAtlasAnalysis({
      twin: cloneTwin(), assumptions: demoAssumptions, seed: 271828, runCount: 2_000,
    });
    expect(BASELINE_STRATEGIES.map(({ allocation }) => allocation)).toEqual([
      { cash: 0.18, equities: 0.68, bonds: 0.14 },
      { cash: 0.3, equities: 0.25, bonds: 0.45 },
      { cash: 0.15, equities: 0.5, bonds: 0.35 },
      { cash: 0.08, equities: 0.72, bonds: 0.2 },
    ]);
    expect(result.strategies.map((item) => ({
      id: item.strategy.id,
      successCount: item.successCount,
      p50: Math.round(item.terminalWealth.p50),
      drawdown: Number(item.maxDrawdown.toFixed(4)),
    }))).toMatchInlineSnapshot(`
      [
        {
          "drawdown": 0.0746,
          "id": "capital-preservation",
          "p50": 3472523,
          "successCount": 1845,
        },
        {
          "drawdown": 0.107,
          "id": "resilient-balance",
          "p50": 3711511,
          "successCount": 1819,
        },
        {
          "drawdown": 0.1318,
          "id": "current-course",
          "p50": 3827471,
          "successCount": 1792,
        },
        {
          "drawdown": 0.1393,
          "id": "long-term-growth",
          "p50": 3889935,
          "successCount": 1791,
        },
      ]
    `);
  });
});
