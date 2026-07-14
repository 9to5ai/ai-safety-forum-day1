import type { CommitteeView } from "@/lib/committee";
import { getLeadingStrategy, type AtlasAnalysisResult } from "@/lib/quant/simulation";
import type { TrustReportData } from "@/lib/trust";
import type { AtlasData } from "@/lib/types";

export function escapeMarkdown(value: string): string {
  return value.replace(/([\\`*_{}\[\]()<>#+.!|~-])/g, "\\$1");
}

export function buildMemo(data: AtlasData, analysis: AtlasAnalysisResult, committee: CommitteeView[], trust: TrustReportData) {
  const leader = getLeadingStrategy(analysis);
  const factualSources = data.evidence.records.filter((record) => record.label === "Fact");
  const markdown = `# Atlas investment committee record

> Educational decision support—not financial advice. This fictional demonstration uses synthetic assumptions and broad asset classes. It does not recommend a financial product.

## Mandate

**Goal:** ${escapeMarkdown(data.twin.goal.name)}  
**Target:** A$${data.twin.goal.target.amount.toLocaleString("en-AU")} in ${data.twin.goal.horizonYears} years  
**Scenario:** ${escapeMarkdown(analysis.scenario.name)}

## Modelled comparison

The leading modelled strategy is **${escapeMarkdown(leader.strategy.name)}**, with a ${(leader.successProbability * 100).toFixed(1)}% goal-success estimate. This estimate is uncertain and is not a forecast or guarantee.

${analysis.strategies.map((item) => `- ${escapeMarkdown(item.strategy.name)}: ${(item.successProbability * 100).toFixed(1)}% success; median terminal wealth A$${Math.round(item.terminalWealth.p50).toLocaleString("en-AU")}; max drawdown ${(item.maxDrawdown * 100).toFixed(1)}%.`).join("\n")}

## Committee record

${committee.map((view) => `### ${view.role}\n\n**${view.stance.toUpperCase()}:** ${escapeMarkdown(view.conclusion)}\n\n${escapeMarkdown(view.rationale)}\n\n*Change trigger:* ${escapeMarkdown(view.trigger)}`).join("\n\n")}

## Trust report

Overall transparent-rubric score: **${trust.overall}/100**. ${trust.limitation}

${trust.dimensions.map((dimension) => `- ${dimension.name}: ${dimension.score}/100 — ${dimension.interpretation}`).join("\n")}

## Evidence and reproduction

${factualSources.map((source) => source.label === "Fact" ? `- [${escapeMarkdown(source.title)}](${source.url}) — ${escapeMarkdown(source.supportedClaim)}` : "").join("\n")}

- Model: ${analysis.provenance.modelVersion}
- Seed: ${analysis.provenance.seed}
- Paths: ${analysis.provenance.runCount}
- Common-draw digest: ${analysis.provenance.commonDrawsDigest}

## Limitations

${data.provenance.limitations.map((item) => `- ${escapeMarkdown(item)}`).join("\n")}
`;
  return {
    markdown,
    memoFilename: "atlas-committee-memo.md" as const,
    snapshotFilename: "atlas-reproduction-snapshot.json" as const,
    snapshot: { schemaVersion: "atlas-reproduction-1.0.0", createdAt: "2026-07-14", input: data, analysis, committee, trust },
  };
}
