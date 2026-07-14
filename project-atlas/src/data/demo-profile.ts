import { evidenceRegistry } from "@/data/evidence";
import type { Assumption, AtlasData, FinancialTwin, Money } from "@/lib/types";

const AS_OF = "2026-07-14";

const aud = (amount: number): Money => ({ amount, currency: "AUD", asOf: AS_OF });

export const demoFinancialTwin: FinancialTwin = {
  id: "atlas-demo-twin",
  displayName: "Alex Morgan — fictional example",
  fictional: true,
  currency: "AUD",
  asOf: AS_OF,
  goal: {
    id: "goal-financial-independence",
    name: "Fund financial independence",
    target: aud(2_400_000),
    horizonYears: 20,
  },
  portfolio: {
    cash: aud(180_000),
    equities: aud(260_000),
    etfs: aud(420_000),
    bonds: aud(140_000),
    annualContribution: aud(48_000),
  },
  superannuation: {
    balance: aud(380_000),
    annualContribution: aud(27_000),
    preservationAge: 60,
    underlyingAllocation: { cash: 0.08, equities: 0.72, bonds: 0.2 },
  },
  constraints: {
    annualIncome: aud(280_000),
    annualExpenses: aud(135_000),
    liabilities: aud(620_000),
    requiredLiquidity: aud(120_000),
    maximumAcceptableDrawdown: 0.28,
  },
  context: {
    propertyValue: aud(1_700_000),
    propertyRole: "Context only — excluded from investable goal wealth",
  },
  preferences: {
    riskTolerance: "Balanced",
    investmentPreference:
      "Prefer diversified broad asset classes and retain a visible liquidity reserve.",
    behaviouralProfile:
      "Research-oriented; values scenario testing and a documented decision process.",
  },
};

export const demoAssumptions: Assumption[] = [
  {
    id: "assumption-cash-return",
    name: "Cash nominal return",
    label: "Illustrative Belief",
    value: 0.035,
    unit: "decimal annual return",
    assetClass: "cash",
    description: "Versioned demonstration input, not a live cash-rate observation.",
  },
  {
    id: "assumption-equity-return",
    name: "Broad-equity nominal return",
    label: "Illustrative Belief",
    value: 0.08,
    unit: "decimal annual return",
    assetClass: "equities",
    description: "Versioned demonstration input, not a market forecast.",
  },
  {
    id: "assumption-bond-return",
    name: "Broad-bond nominal return",
    label: "Illustrative Belief",
    value: 0.047,
    unit: "decimal annual return",
    assetClass: "bonds",
    description: "Versioned demonstration input, not a market forecast.",
  },
  {
    id: "assumption-cash-volatility",
    name: "Cash volatility",
    label: "Illustrative Belief",
    value: 0.01,
    unit: "decimal annual volatility",
    assetClass: "cash",
    description: "Illustrative annual dispersion used by the seeded model.",
  },
  {
    id: "assumption-equity-volatility",
    name: "Broad-equity volatility",
    label: "Illustrative Belief",
    value: 0.17,
    unit: "decimal annual volatility",
    assetClass: "equities",
    description: "Illustrative annual dispersion used by the seeded model.",
  },
  {
    id: "assumption-bond-volatility",
    name: "Broad-bond volatility",
    label: "Illustrative Belief",
    value: 0.065,
    unit: "decimal annual volatility",
    assetClass: "bonds",
    description: "Illustrative annual dispersion used by the seeded model.",
  },
  {
    id: "assumption-inflation",
    name: "Inflation",
    label: "Illustrative Belief",
    value: 0.027,
    unit: "decimal annual inflation",
    description: "Illustrative conversion from nominal to real-dollar outcomes.",
  },
  {
    id: "assumption-user-equity-tilt",
    name: "Fictional equity-return view",
    label: "User Assumption",
    value: 0.005,
    unit: "decimal return adjustment",
    assetClass: "equities",
    description:
      "A fictional investor view included to demonstrate visible user assumptions.",
  },
];

export const demoAtlasData: AtlasData = {
  schemaVersion: "atlas-data-1.0.0",
  twin: demoFinancialTwin,
  assumptions: demoAssumptions,
  evidence: evidenceRegistry,
  provenance: {
    modelVersion: "atlas-mc-1.0.0",
    seed: 271828,
    runCount: 2_000,
    horizonYears: demoFinancialTwin.goal.horizonYears,
    assumptionIds: demoAssumptions.map(({ id }) => id),
    limitations: [
      "Illustrative lognormal annual returns omit fat tails and persistent market regimes.",
      "Property is contextual and excluded from investable goal wealth.",
      "Tax, fees, and jurisdiction-specific superannuation rules are not modelled.",
    ],
    warnings: [
      "Estimates are educational model outputs, not forecasts or guarantees.",
      "The capital-market assumptions are synthetic and are not live market data.",
    ],
  },
};
