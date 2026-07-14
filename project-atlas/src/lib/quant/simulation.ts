import { AllocationSchema, type Assumption, type Allocation, type AssetClass, type FinancialTwin } from "@/lib/types";
import { digestDraws, createStandardNormalDraws } from "@/lib/quant/prng";
import {
  BASELINE_SCENARIO,
  applyScenario,
  type AtlasScenario,
  type ScenarioTransform,
} from "@/lib/quant/scenarios";
import { cholesky3, correlate3, percentile, percentiles, sampleStandardDeviation } from "@/lib/quant/statistics";
import {
  BASELINE_STRATEGIES,
  compareSuccessProbabilities,
  findSensitivityReversal,
  type FrontierPoint,
  type SensitivityResult,
  type Strategy,
  type StrategyResult,
} from "@/lib/quant/strategies";

export type { FrontierPoint } from "@/lib/quant/strategies";

const ASSET_CLASSES: AssetClass[] = ["cash", "equities", "bonds"];
const CORRELATION = [
  [1, 0.05, 0.1],
  [0.05, 1, 0.2],
  [0.1, 0.2, 1],
];
const CORRELATION_FACTOR = cholesky3(CORRELATION);
export const DEFAULT_RUN_COUNT = 2_000;
export const MAX_RUN_COUNT = 10_000;
export const MODEL_VERSION = "atlas-mc-1.0.0";

export interface AtlasAnalysisInput {
  twin: FinancialTwin;
  assumptions: Assumption[];
  scenario?: AtlasScenario;
  seed?: number;
  runCount?: number;
  /** Internal bounded-work switches used by frontier and sensitivity helpers. */
  includeFrontier?: boolean;
  includeSensitivity?: boolean;
}

export interface AtlasAnalysisResult {
  provenance: {
    modelVersion: string;
    seed: number;
    runCount: number;
    horizonYears: number;
    commonDrawsDigest: string;
  };
  scenario: {
    id: string;
    name: string;
    before: Assumption[];
    after: Assumption[];
    changes: ScenarioTransform["changes"];
  };
  startingInvestableWealth: number;
  annualContribution: number;
  propertyContextValue: number;
  strategies: StrategyResult[];
  frontier: FrontierPoint[];
  ranking: {
    orderedStrategyIds: string[];
    indifferenceThreshold: number;
    indeterminatePairs: Array<[string, string]>;
  };
  sensitivity: SensitivityResult;
}

export function getLeadingStrategy(analysis: AtlasAnalysisResult): StrategyResult {
  const leaderId = analysis.ranking.orderedStrategyIds[0];
  const leader = analysis.strategies.find((strategy) => strategy.strategy.id === leaderId);
  if (!leader) throw new Error("Analysis result has no leading strategy.");
  return leader;
}

interface AssetParameter {
  nominalReturn: number;
  volatility: number;
  logMean: number;
  logVolatility: number;
}

interface PreparedModel {
  parameters: Record<AssetClass, AssetParameter>;
  inflation: number;
}

interface StrategyPathOutput {
  terminalWealth: number[];
  annualReturns: number[];
  drawdowns: number[];
}

export function simulateSimpleReturns(logReturns: number[]): number[] {
  return logReturns.map((value) => Math.max(-1 + Number.EPSILON, Math.expm1(value)));
}

function assumptionValue(
  assumptions: Assumption[],
  unit: Assumption["unit"],
  assetClass?: AssetClass,
): number {
  const matching = assumptions.filter((assumption) =>
    assumption.unit === unit && assumption.assetClass === assetClass,
  );
  if (matching.length === 0) {
    throw new Error(`Missing ${unit}${assetClass ? ` for ${assetClass}` : ""}.`);
  }
  return matching.reduce((sum, assumption) => sum + assumption.value, 0);
}

function prepareModel(assumptions: Assumption[]): PreparedModel {
  const inflation = assumptionValue(assumptions, "decimal annual inflation");
  if (inflation <= -1) throw new Error("Inflation must be greater than -100%.");
  const parameters = Object.fromEntries(ASSET_CLASSES.map((assetClass) => {
    const baseReturn = assumptionValue(assumptions, "decimal annual return", assetClass);
    const adjustments = assumptions
      .filter((assumption) => assumption.unit === "decimal return adjustment" &&
        assumption.assetClass === assetClass)
      .reduce((sum, assumption) => sum + assumption.value, 0);
    const nominalReturn = baseReturn + adjustments;
    const volatility = assumptionValue(
      assumptions, "decimal annual volatility", assetClass,
    );
    if (nominalReturn <= -1) throw new Error(`${assetClass} return must be greater than -100%.`);
    if (volatility < 0) throw new Error(`${assetClass} volatility cannot be negative.`);
    const logVolatility = Math.sqrt(Math.log(1 +
      (volatility ** 2) / ((1 + nominalReturn) ** 2)));
    const logMean = Math.log(1 + nominalReturn) - 0.5 * logVolatility ** 2;
    return [assetClass, { nominalReturn, volatility, logMean, logVolatility }];
  })) as Record<AssetClass, AssetParameter>;
  return { parameters, inflation };
}

function realAssetReturns(model: PreparedModel, independentDraw: number[]): Allocation {
  const correlated = correlate3(independentDraw, CORRELATION_FACTOR);
  const simple = simulateSimpleReturns(ASSET_CLASSES.map((assetClass, index) => {
    const parameter = model.parameters[assetClass];
    return parameter.logMean + parameter.logVolatility * correlated[index];
  }));
  return {
    cash: (1 + simple[0]) / (1 + model.inflation) - 1,
    equities: (1 + simple[1]) / (1 + model.inflation) - 1,
    bonds: (1 + simple[2]) / (1 + model.inflation) - 1,
  };
}

function allocationReturn(allocation: Allocation, returns: Allocation): number {
  return allocation.cash * returns.cash + allocation.equities * returns.equities +
    allocation.bonds * returns.bonds;
}

function validateAllocation(allocation: Allocation): void {
  const result = AllocationSchema.safeParse(allocation);
  if (!result.success) {
    throw new Error(`Invalid strategy allocation: ${result.error.issues[0]?.message}`);
  }
}

function maxDrawdown(observations: number[]): number {
  let peak = observations[0];
  let largest = 0;
  for (const observation of observations) {
    peak = Math.max(peak, observation);
    if (peak > 0) largest = Math.max(largest, (peak - observation) / peak);
  }
  return Math.min(1, Math.max(0, largest));
}

function startingTaxableWealth(twin: FinancialTwin): number {
  const grossTaxable = twin.portfolio.cash.amount + twin.portfolio.equities.amount +
    twin.portfolio.etfs.amount + twin.portfolio.bonds.amount;
  return Math.max(0, grossTaxable - twin.constraints.liabilities.amount);
}

function strategiesForTwin(twin: FinancialTwin): Strategy[] {
  const grossTaxable = twin.portfolio.cash.amount + twin.portfolio.equities.amount +
    twin.portfolio.etfs.amount + twin.portfolio.bonds.amount;
  if (grossTaxable === 0) return BASELINE_STRATEGIES;
  return [
    {
      ...BASELINE_STRATEGIES[0],
      allocation: {
        cash: twin.portfolio.cash.amount / grossTaxable,
        equities: (twin.portfolio.equities.amount + twin.portfolio.etfs.amount) / grossTaxable,
        bonds: twin.portfolio.bonds.amount / grossTaxable,
      },
    },
    ...BASELINE_STRATEGIES.slice(1),
  ];
}

function simulateStrategy(
  twin: FinancialTwin,
  strategy: Strategy,
  returnsByStep: Allocation[],
  runCount: number,
): StrategyPathOutput {
  validateAllocation(strategy.allocation);
  const startingTaxable = startingTaxableWealth(twin);
  const startingSuper = twin.superannuation.balance.amount;
  const horizon = twin.goal.horizonYears;
  const terminalWealth: number[] = [];
  const annualReturns: number[] = [];
  const drawdowns: number[] = [];

  for (let path = 0; path < runCount; path += 1) {
    let taxable = startingTaxable;
    let superBalance = startingSuper;
    const wealthObservations = [taxable + superBalance];
    for (let year = 0; year < horizon; year += 1) {
      const returns = returnsByStep[path * horizon + year];
      const taxableReturn = allocationReturn(strategy.allocation, returns);
      const superReturn = allocationReturn(twin.superannuation.underlyingAllocation, returns);
      const openingWealth = taxable + superBalance;
      const combinedReturn = openingWealth > 0
        ? (taxable * taxableReturn + superBalance * superReturn) / openingWealth
        : 0;
      annualReturns.push(combinedReturn);
      taxable = taxable * (1 + taxableReturn) + twin.portfolio.annualContribution.amount;
      superBalance = superBalance * (1 + superReturn) +
        twin.superannuation.annualContribution.amount;
      wealthObservations.push(taxable + superBalance);
    }
    terminalWealth.push(taxable + superBalance);
    drawdowns.push(maxDrawdown(wealthObservations));
  }
  return { terminalWealth, annualReturns, drawdowns };
}

function scoreStrategy(
  twin: FinancialTwin,
  strategy: Strategy,
  output: StrategyPathOutput,
  model: PreparedModel,
): Omit<StrategyResult, "rank" | "rankAssessment"> {
  const successCount = output.terminalWealth.filter(
    (wealth) => wealth >= twin.goal.target.amount,
  ).length;
  const maxDrawdownMetric = percentile(output.drawdowns, 0.5);
  const [p10, p50, p90] = percentiles(output.terminalWealth, [0.1, 0.5, 0.9]);
  const liquidityMet = strategy.allocation.cash * startingTaxableWealth(twin) >=
    twin.constraints.requiredLiquidity.amount;
  const drawdownMet = maxDrawdownMetric <= twin.constraints.maximumAcceptableDrawdown;
  const reasons = [
    ...(!liquidityMet ? ["Starting cash allocation is below required liquidity."] : []),
    ...(!drawdownMet ? ["Median simulated drawdown exceeds the stated limit."] : []),
  ];
  const expectedRealReturn = ASSET_CLASSES.reduce((sum, assetClass) =>
    sum + strategy.allocation[assetClass] *
      ((1 + model.parameters[assetClass].nominalReturn) / (1 + model.inflation) - 1), 0);
  return {
    strategy,
    successProbability: successCount / output.terminalWealth.length,
    successCount,
    terminalWealth: {
      p10,
      p50,
      p90,
    },
    expectedRealReturn,
    annualizedVolatility: sampleStandardDeviation(output.annualReturns),
    maxDrawdown: maxDrawdownMetric,
    constraints: { liquidityMet, drawdownMet, viable: liquidityMet && drawdownMet, reasons },
  };
}

function rankStrategies(
  results: Array<Omit<StrategyResult, "rank" | "rankAssessment">>,
  runCount: number,
): StrategyResult[] {
  const ordered = [...results].sort((left, right) =>
    Number(right.constraints.viable) - Number(left.constraints.viable) ||
    right.successProbability - left.successProbability ||
    left.maxDrawdown - right.maxDrawdown ||
    left.strategy.id.localeCompare(right.strategy.id),
  );
  return ordered.map((result, index) => {
    let rankAssessment: StrategyResult["rankAssessment"] = "indeterminate";
    if (!result.constraints.viable) rankAssessment = "not viable";
    else if (index === 0 && ordered[1] && compareSuccessProbabilities(
      result.successProbability, ordered[1].successProbability, runCount,
    ).assessment === "material") rankAssessment = "material leader";
    return { ...result, rank: index + 1, rankAssessment };
  });
}

function makeFrontierStrategies(): Strategy[] {
  return Array.from({ length: 11 }, (_, index) => {
    const equities = 0.15 + index * 0.065;
    const cash = 0.12;
    return {
      id: `frontier-${index.toString().padStart(2, "0")}`,
      name: `Frontier ${index + 1}`,
      description: "Deterministic no-short candidate allocation.",
      allocation: { cash, equities, bonds: 1 - cash - equities },
    };
  });
}

function removeDominated(points: FrontierPoint[], runCount: number): FrontierPoint[] {
  return points.filter((candidate) => !points.some((other) =>
    other.id !== candidate.id &&
    other.annualizedVolatility <= candidate.annualizedVolatility &&
    other.successProbability >= candidate.successProbability &&
    compareSuccessProbabilities(
      other.successProbability, candidate.successProbability, runCount,
    ).assessment === "material",
  ));
}

export function runAtlasAnalysis(input: AtlasAnalysisInput): AtlasAnalysisResult {
  const runCount = input.runCount ?? DEFAULT_RUN_COUNT;
  const seed = input.seed ?? 271828;
  if (!Number.isInteger(runCount) || runCount < 1) {
    throw new Error("Simulation run count must be an integer of at least 1.");
  }
  if (runCount > MAX_RUN_COUNT) throw new Error("Simulation run count cannot exceed 10,000.");
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffff_ffff) {
    throw new Error("Simulation seed must be an unsigned 32-bit integer.");
  }
  const scenarioTransform = applyScenario(
    input.assumptions,
    input.scenario ?? BASELINE_SCENARIO,
  );
  const model = prepareModel(scenarioTransform.after);
  const horizon = input.twin.goal.horizonYears;
  const draws = createStandardNormalDraws(runCount * horizon, 3, seed);
  const digest = digestDraws(draws);
  const returnsByStep = draws.map((draw) => realAssetReturns(model, draw));
  const scored = strategiesForTwin(input.twin).map((strategy) => scoreStrategy(
    input.twin,
    strategy,
    simulateStrategy(input.twin, strategy, returnsByStep, runCount),
    model,
  ));
  const strategies = rankStrategies(scored, runCount);
  const comparisons: Array<[string, string]> = [];
  for (let left = 0; left < strategies.length; left += 1) {
    for (let right = left + 1; right < strategies.length; right += 1) {
      if (compareSuccessProbabilities(
        strategies[left].successProbability,
        strategies[right].successProbability,
        runCount,
      ).assessment === "indeterminate") {
        comparisons.push([strategies[left].strategy.id, strategies[right].strategy.id]);
      }
    }
  }
  const leadingComparison = strategies[1]
    ? compareSuccessProbabilities(
      strategies[0].successProbability, strategies[1].successProbability, runCount,
    )
    : { threshold: 0 };

  let frontier: FrontierPoint[] = [];
  if (input.includeFrontier !== false) {
    frontier = removeDominated(makeFrontierStrategies().map((strategy) => {
      const result = scoreStrategy(
        input.twin,
        strategy,
        simulateStrategy(input.twin, strategy, returnsByStep, runCount),
        model,
      );
      return {
        id: strategy.id,
        name: strategy.name,
        allocation: strategy.allocation,
        successProbability: result.successProbability,
        expectedRealReturn: result.expectedRealReturn,
        annualizedVolatility: result.annualizedVolatility,
        maxDrawdown: result.maxDrawdown,
        viable: result.constraints.viable,
      };
    }), runCount);
  }

  const grossTaxable = input.twin.portfolio.cash.amount + input.twin.portfolio.equities.amount +
    input.twin.portfolio.etfs.amount + input.twin.portfolio.bonds.amount;
  const result: AtlasAnalysisResult = {
    provenance: {
      modelVersion: MODEL_VERSION,
      seed,
      runCount,
      horizonYears: horizon,
      commonDrawsDigest: digest,
    },
    scenario: {
      id: scenarioTransform.scenario.id,
      name: scenarioTransform.scenario.name,
      before: scenarioTransform.before,
      after: scenarioTransform.after,
      changes: scenarioTransform.changes,
    },
    startingInvestableWealth: Math.max(0, grossTaxable -
      input.twin.constraints.liabilities.amount) + input.twin.superannuation.balance.amount,
    annualContribution: input.twin.portfolio.annualContribution.amount +
      input.twin.superannuation.annualContribution.amount,
    propertyContextValue: input.twin.context.propertyValue.amount,
    strategies,
    frontier,
    ranking: {
      orderedStrategyIds: strategies.map((item) => item.strategy.id),
      indifferenceThreshold: leadingComparison.threshold,
      indeterminatePairs: comparisons,
    },
    sensitivity: {
      testedAdjustments: [-0.03, -0.015, 0, 0.015, 0.03],
      reversalFound: false,
      conclusion: "Sensitivity analysis was not requested for this bounded internal run.",
      summary: "Sensitivity analysis was not requested for this bounded internal run.",
    },
  };
  if (input.includeSensitivity !== false) {
    result.sensitivity = findSensitivityReversal({
      twin: input.twin,
      assumptions: scenarioTransform.after,
      scenario: BASELINE_SCENARIO,
      seed,
      runCount,
    });
  }
  return result;
}
