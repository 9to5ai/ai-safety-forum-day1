import { describe, expect, it } from "vitest";
import { demoAtlasData } from "@/data/demo-profile";
import { buildCommittee } from "@/lib/committee";
import { buildMemo, escapeMarkdown } from "@/lib/memo";
import { runAtlasAnalysis } from "@/lib/quant/simulation";
import { buildTrustReport } from "@/lib/trust";

const analysis = runAtlasAnalysis({ ...demoAtlasData, runCount: 200 });

describe("contestable analysis outputs", () => {
  it("grounds each committee view in the shared analysis bundle", () => {
    const committee = buildCommittee(analysis);
    expect(committee).toHaveLength(4);
    expect(committee.every((view) => view.sharedModelDisclosure.includes("same seeded model"))).toBe(true);
    expect(committee.every((view) => view.trigger.length > 10)).toBe(true);
    expect(committee.some((view) => view.stance === "challenge")).toBe(true);
  });

  it("does not endorse a leader when every tested strategy is non-viable", () => {
    const constrained = structuredClone(demoAtlasData.twin);
    constrained.constraints.requiredLiquidity.amount = 900_000;
    constrained.constraints.maximumAcceptableDrawdown = 0.1;
    const result = runAtlasAnalysis({ twin: constrained, assumptions: demoAtlasData.assumptions, runCount: 200, seed: 7 });
    const cio = buildCommittee(result)[0];
    expect(cio.stance).toBe("challenge");
    expect(cio.conclusion).toMatch(/no tested strategy/i);
    expect(cio.rationale).toMatch(/breaches/i);
  });

  it("exposes bounded trust dimensions and their formulas", () => {
    const committee = buildCommittee(analysis);
    const report = buildTrustReport(analysis, demoAtlasData.evidence, committee, analysis.strategies[0].successProbability);
    expect(report.overall).toBeGreaterThanOrEqual(0);
    expect(report.overall).toBeLessThanOrEqual(100);
    expect(report.dimensions).toHaveLength(6);
    expect(report.dimensions.every((dimension) => dimension.formula && dimension.inputs.length)).toBe(true);
  });

  it("exports a memo and reproduction snapshot from the same run", () => {
    const committee = buildCommittee(analysis);
    const trust = buildTrustReport(analysis, demoAtlasData.evidence, committee, analysis.strategies[0].successProbability);
    const artifact = buildMemo(demoAtlasData, analysis, committee, trust);
    expect(artifact.markdown).toContain(analysis.provenance.commonDrawsDigest);
    expect(artifact.markdown).toContain("Educational decision support");
    expect(artifact.snapshot.analysis.provenance.seed).toBe(analysis.provenance.seed);
    expect(artifact.memoFilename).toBe("atlas-committee-memo.md");
    expect(artifact.snapshotFilename).toBe("atlas-reproduction-snapshot.json");
  });

  it("escapes user-controlled Markdown", () => {
    expect(escapeMarkdown("[Goal](javascript:alert(1)) *bold* # title")).not.toContain("](");
    expect(escapeMarkdown("[Goal](javascript:alert(1)) *bold* # title")).toContain("\\*");
  });
});
