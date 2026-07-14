import { z } from "zod";

const identifier = z
  .string()
  .min(1, "An identifier is required.")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase kebab-case identifiers.");

const isoDate = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const candidate = new Date(Date.UTC(year, month - 1, day));
  return (
    candidate.getUTCFullYear() === year &&
    candidate.getUTCMonth() === month - 1 &&
    candidate.getUTCDate() === day
  );
}, "Use a real calendar date in YYYY-MM-DD format.");

export const ContentLabelSchema = z.enum([
  "Fact",
  "Model Output",
  "User Assumption",
  "Illustrative Belief",
]);
export type ContentLabel = z.infer<typeof ContentLabelSchema>;

export const DEMO_ASSUMPTION_DISCLOSURE =
  "Atlas demo assumption — not observed market data" as const;

export const CurrencySchema = z.enum(["AUD", "USD", "GBP"]);
export type Currency = z.infer<typeof CurrencySchema>;

export const MoneySchema = z
  .object({
    amount: z
      .number({ error: "Enter a numeric monetary amount." })
      .finite("Money must be finite.")
      .nonnegative("Money cannot be negative.")
      .max(1_000_000_000_000, "Money exceeds the supported demonstration bound."),
    currency: CurrencySchema,
    asOf: isoDate,
  })
  .strict();
export type Money = z.infer<typeof MoneySchema>;

export const AssetClassSchema = z.enum(["cash", "equities", "bonds"]);
export type AssetClass = z.infer<typeof AssetClassSchema>;

export const AllocationSchema = z
  .object({
    cash: z.number().finite().min(0).max(1),
    equities: z.number().finite().min(0).max(1),
    bonds: z.number().finite().min(0).max(1),
  })
  .strict()
  .superRefine((allocation, context) => {
    const total = allocation.cash + allocation.equities + allocation.bonds;
    if (Math.abs(total - 1) > 0.000_001) {
      context.addIssue({
        code: "custom",
        path: [],
        message: `Allocation weights must total 100%; received ${(total * 100).toFixed(2)}%.`,
      });
    }
  });
export type Allocation = z.infer<typeof AllocationSchema>;

export const GoalSchema = z
  .object({
    id: identifier,
    name: z.string().trim().min(1).max(120),
    target: MoneySchema.refine((money) => money.amount > 0, {
      message: "The goal amount must be greater than zero.",
    }),
    horizonYears: z
      .number()
      .int()
      .min(1, "The horizon must be at least one year.")
      .max(60, "The MVP supports horizons up to 60 years."),
  })
  .strict();

const PortfolioSchema = z
  .object({
    cash: MoneySchema,
    equities: MoneySchema,
    etfs: MoneySchema,
    bonds: MoneySchema,
    annualContribution: MoneySchema,
  })
  .strict();

const SuperannuationSchema = z
  .object({
    balance: MoneySchema,
    annualContribution: MoneySchema,
    preservationAge: z.number().int().min(55).max(75),
    underlyingAllocation: AllocationSchema,
  })
  .strict();

const ConstraintSchema = z
  .object({
    annualIncome: MoneySchema,
    annualExpenses: MoneySchema,
    liabilities: MoneySchema,
    requiredLiquidity: MoneySchema,
    maximumAcceptableDrawdown: z.number().finite().min(0).max(1),
  })
  .strict();

const ContextSchema = z
  .object({
    propertyValue: MoneySchema,
    propertyRole: z.literal("Context only — excluded from investable goal wealth"),
  })
  .strict();

const PreferenceSchema = z
  .object({
    riskTolerance: z.enum(["Conservative", "Balanced", "Growth"]),
    investmentPreference: z.string().trim().min(1).max(240),
    behaviouralProfile: z.string().trim().min(1).max(240),
  })
  .strict();

export const FinancialTwinSchema = z
  .object({
    id: identifier,
    displayName: z.string().trim().min(1).max(80),
    fictional: z.literal(true),
    currency: z.literal("AUD"),
    asOf: isoDate,
    goal: GoalSchema,
    portfolio: PortfolioSchema,
    superannuation: SuperannuationSchema,
    constraints: ConstraintSchema,
    context: ContextSchema,
    preferences: PreferenceSchema,
  })
  .strict()
  .superRefine((twin, context) => {
    const datedMoney = [
      twin.goal.target,
      ...Object.values(twin.portfolio),
      twin.superannuation.balance,
      twin.superannuation.annualContribution,
      twin.constraints.annualIncome,
      twin.constraints.annualExpenses,
      twin.constraints.liabilities,
      twin.constraints.requiredLiquidity,
      twin.context.propertyValue,
    ];
    if (datedMoney.some((money) => money.currency !== twin.currency)) {
      context.addIssue({
        code: "custom",
        path: ["currency"],
        message: "All MVP financial values must use the twin currency.",
      });
    }
  });
export type FinancialTwin = z.infer<typeof FinancialTwinSchema>;

export const AssumptionSchema = z
  .object({
    id: identifier,
    name: z.string().trim().min(1).max(120),
    label: z.enum(["User Assumption", "Illustrative Belief"]),
    value: z.number().finite(),
    unit: z.enum([
      "decimal annual return",
      "decimal annual volatility",
      "decimal annual inflation",
      "decimal return adjustment",
    ]),
    assetClass: AssetClassSchema.optional(),
    description: z.string().trim().min(1).max(300),
  })
  .strict();
export type Assumption = z.infer<typeof AssumptionSchema>;

const ClaimSchema = z
  .object({
    id: identifier,
    label: ContentLabelSchema,
    text: z.string().trim().min(1).max(500),
    evidenceIds: z.array(identifier).max(12).default([]),
    assumptionId: identifier.optional(),
    outputKey: z.string().trim().min(1).max(120).optional(),
  })
  .strict()
  .superRefine((claim, context) => {
    if (claim.label === "Fact" && claim.evidenceIds.length === 0) {
      context.addIssue({ code: "custom", message: "Facts require factual evidence." });
    }
    if (
      (claim.label === "User Assumption" ||
        claim.label === "Illustrative Belief") &&
      !claim.assumptionId
    ) {
      context.addIssue({
        code: "custom",
        path: ["assumptionId"],
        message: "Synthetic claims must identify their assumption.",
      });
    }
    if (claim.label === "Model Output" && !claim.outputKey) {
      context.addIssue({
        code: "custom",
        path: ["outputKey"],
        message: "Model outputs must identify the generated output field.",
      });
    }
  });

const FactualEvidenceSchema = z
  .object({
    id: identifier,
    label: z.literal("Fact"),
    title: z.string().trim().min(1).max(180),
    publisher: z.string().trim().min(1).max(120),
    date: isoDate,
    url: z.string().url().refine((value) => value.startsWith("https://"), {
      message: "Factual sources must use HTTPS.",
    }),
    supportedClaimId: identifier,
    supportedClaim: z.string().trim().min(1).max(500),
  })
  .strict();

const SyntheticEvidenceSchema = z
  .object({
    id: identifier,
    label: z.enum(["User Assumption", "Illustrative Belief"]),
    title: z.string().trim().min(1).max(180),
    supportedAssumptionId: identifier,
    disclosure: z.literal(DEMO_ASSUMPTION_DISCLOSURE),
  })
  .strict();

export const EvidenceRecordSchema = z.discriminatedUnion("label", [
  FactualEvidenceSchema,
  SyntheticEvidenceSchema,
]);
export type EvidenceRecord = z.infer<typeof EvidenceRecordSchema>;

export const EvidenceRegistrySchema = z
  .object({
    version: z.string().trim().min(1).max(40),
    reviewedAsOf: isoDate,
    claims: z.array(ClaimSchema).min(1).max(100),
    records: z.array(EvidenceRecordSchema).min(1).max(100),
  })
  .strict();
export type EvidenceRegistry = z.infer<typeof EvidenceRegistrySchema>;

export const AnalysisProvenanceSchema = z
  .object({
    modelVersion: z.string().trim().min(1).max(60),
    seed: z.number().int().min(0).max(4_294_967_295),
    runCount: z.number().int().min(1).max(10_000),
    horizonYears: z.number().int().min(1).max(60),
    assumptionIds: z.array(identifier).min(1),
    limitations: z.array(z.string().trim().min(1).max(400)).min(1),
    warnings: z.array(z.string().trim().min(1).max(400)).min(1),
  })
  .strict();
export type AnalysisProvenance = z.infer<typeof AnalysisProvenanceSchema>;

export const AtlasDataSchema = z
  .object({
    schemaVersion: z.literal("atlas-data-1.0.0"),
    twin: FinancialTwinSchema,
    assumptions: z.array(AssumptionSchema).min(1).max(50),
    evidence: EvidenceRegistrySchema,
    provenance: AnalysisProvenanceSchema,
  })
  .strict();
export type AtlasData = z.infer<typeof AtlasDataSchema>;

function assertUnique(values: string[], noun: string) {
  if (new Set(values).size !== values.length) {
    throw new Error(`${noun} identifiers must be unique.`);
  }
}

/** Validate references that span otherwise independently reusable schemas. */
export function validateAtlasRelationships(data: AtlasData): void {
  const assumptionIds = data.assumptions.map(({ id }) => id);
  const claimIds = data.evidence.claims.map(({ id }) => id);
  const evidenceIds = data.evidence.records.map(({ id }) => id);
  assertUnique(assumptionIds, "Assumption");
  assertUnique(claimIds, "Claim");
  assertUnique(evidenceIds, "Evidence");

  const assumptions = new Set(assumptionIds);
  const claims = new Map(data.evidence.claims.map((claim) => [claim.id, claim]));
  const evidence = new Map(data.evidence.records.map((record) => [record.id, record]));

  for (const assumptionId of data.provenance.assumptionIds) {
    if (!assumptions.has(assumptionId)) {
      throw new Error(`Analysis provenance links to missing assumption ${assumptionId}.`);
    }
  }
  for (const claim of data.evidence.claims) {
    for (const evidenceId of claim.evidenceIds) {
      if (!evidence.has(evidenceId)) {
        throw new Error(`Claim ${claim.id} links to missing evidence ${evidenceId}.`);
      }
    }
    if (claim.assumptionId && !assumptions.has(claim.assumptionId)) {
      throw new Error(`Claim ${claim.id} links to missing assumption ${claim.assumptionId}.`);
    }
  }
  for (const record of data.evidence.records) {
    if (record.label === "Fact") {
      const claim = claims.get(record.supportedClaimId);
      if (!claim || claim.label !== "Fact") {
        throw new Error(
          `Factual evidence ${record.id} must link to an existing Fact claim.`,
        );
      }
      if (!claim.evidenceIds.includes(record.id)) {
        throw new Error(`Fact claim ${claim.id} must link back to evidence ${record.id}.`);
      }
    } else if (!assumptions.has(record.supportedAssumptionId)) {
      throw new Error(
        `Synthetic evidence ${record.id} links to missing assumption ${record.supportedAssumptionId}.`,
      );
    }
  }
}
