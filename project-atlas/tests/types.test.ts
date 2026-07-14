import { describe, expect, it } from "vitest";
import { demoAtlasData, demoFinancialTwin } from "@/data/demo-profile";
import { evidenceRegistry } from "@/data/evidence";
import {
  AllocationSchema,
  AnalysisProvenanceSchema,
  AssetClassSchema,
  AtlasDataSchema,
  EvidenceRegistrySchema,
  FinancialTwinSchema,
  MoneySchema,
  validateAtlasRelationships,
} from "@/lib/types";

describe("Atlas data contracts", () => {
  it("validates and losslessly serializes the fictional demo", () => {
    const parsed = AtlasDataSchema.parse(demoAtlasData);
    validateAtlasRelationships(parsed);

    expect(AtlasDataSchema.parse(JSON.parse(JSON.stringify(parsed)))).toEqual(
      parsed,
    );
    expect(parsed.twin.fictional).toBe(true);
  });

  it("rejects negative and non-finite money with an actionable path", () => {
    expect(
      MoneySchema.safeParse({
        amount: -1,
        currency: "AUD",
        asOf: "2026-07-14",
      }).success,
    ).toBe(false);
    expect(
      MoneySchema.safeParse({
        amount: Number.POSITIVE_INFINITY,
        currency: "AUD",
        asOf: "2026-07-14",
      }).success,
    ).toBe(false);

    const invalid = FinancialTwinSchema.safeParse({
      ...demoFinancialTwin,
      goal: { ...demoFinancialTwin.goal, horizonYears: 0 },
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.path.join(".")).toContain("horizonYears");
    }
  });

  it("requires valid ISO calendar dates", () => {
    const result = MoneySchema.safeParse({
      amount: 100,
      currency: "AUD",
      asOf: "2026-02-30",
    });
    expect(result.success).toBe(false);
  });

  it("requires allocation weights to total one within tolerance", () => {
    expect(
      AllocationSchema.safeParse({ cash: 0.1, equities: 0.6, bonds: 0.3 })
        .success,
    ).toBe(true);
    expect(
      AllocationSchema.safeParse({ cash: 0.1, equities: 0.6, bonds: 0.2 })
        .success,
    ).toBe(false);
  });

  it("models super as a wrapper, never as a fourth return asset", () => {
    expect(AssetClassSchema.options).toEqual(["cash", "equities", "bonds"]);
    expect(AssetClassSchema.safeParse("super").success).toBe(false);
    expect(
      AllocationSchema.parse(demoFinancialTwin.superannuation.underlyingAllocation),
    ).toEqual(demoFinancialTwin.superannuation.underlyingAllocation);
  });

  it("keeps preferences separate from financial values and constraints", () => {
    expect(demoFinancialTwin.preferences.riskTolerance).toBeDefined();
    expect("riskTolerance" in demoFinancialTwin.portfolio).toBe(false);
    expect("riskTolerance" in demoFinancialTwin.constraints).toBe(false);
  });
});

describe("evidence and output provenance", () => {
  it("accepts only the exact content taxonomy", () => {
    const labels = evidenceRegistry.claims.map((claim) => claim.label);
    expect(labels).toContain("Fact");
    expect(labels).toContain("Illustrative Belief");
    expect(labels).toContain("User Assumption");
    expect(labels).toContain("Model Output");
  });

  it("requires factual evidence publisher, date, URL, and supported claim", () => {
    for (const record of evidenceRegistry.records) {
      if (record.label !== "Fact") continue;
      expect(record.publisher).not.toHaveLength(0);
      expect(record.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new URL(record.url).protocol).toBe("https:");
      expect(record.supportedClaim).not.toHaveLength(0);
    }
    expect(EvidenceRegistrySchema.parse(evidenceRegistry)).toEqual(
      evidenceRegistry,
    );
  });

  it("does not let a synthetic assumption claim an empirical source", () => {
    const synthetic = evidenceRegistry.records.find(
      (record) => record.label === "Illustrative Belief",
    );
    expect(synthetic).toBeDefined();

    const result = EvidenceRegistrySchema.safeParse({
      ...evidenceRegistry,
      records: evidenceRegistry.records.map((record) =>
        record.id === synthetic?.id
          ? {
              ...record,
              publisher: "A fictional publisher",
              url: "https://example.com/not-a-real-source",
            }
          : record,
      ),
    });
    expect(result.success).toBe(false);
  });

  it("rejects dangling claim and assumption relationships", () => {
    expect(() =>
      validateAtlasRelationships({
        ...demoAtlasData,
        evidence: {
          ...demoAtlasData.evidence,
          records: [
            ...demoAtlasData.evidence.records,
            {
              id: "evidence-dangling",
              label: "Illustrative Belief" as const,
              title: "Unlinked demo assumption",
              supportedAssumptionId: "assumption-missing",
              disclosure:
                "Atlas demo assumption — not observed market data" as const,
            },
          ],
        },
      }),
    ).toThrow(/assumption/i);
  });

  it("requires reproducibility metadata and bounded run counts", () => {
    const valid = {
      modelVersion: "atlas-mc-1.0.0",
      seed: 271828,
      runCount: 2_000,
      horizonYears: 25,
      assumptionIds: demoAtlasData.assumptions.map(({ id }) => id),
      limitations: ["Illustrative lognormal return model."],
      warnings: ["Estimates are not forecasts or guarantees."],
    };
    expect(AnalysisProvenanceSchema.safeParse(valid).success).toBe(true);
    expect(
      AnalysisProvenanceSchema.safeParse({ ...valid, runCount: 10_001 })
        .success,
    ).toBe(false);
  });
});
