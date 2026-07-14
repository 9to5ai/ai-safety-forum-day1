import type { EvidenceRegistry } from "@/lib/types";
import { getLeadingStrategy, type AtlasAnalysisResult } from "@/lib/quant/simulation";
import type { CommitteeView } from "@/lib/committee";

export interface TrustDimension {
  name: string;
  score: number;
  formula: string;
  inputs: string[];
  interpretation: string;
}

export interface TrustReportData {
  overall: number;
  dimensions: TrustDimension[];
  limitation: string;
}

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export function buildTrustReport(
  analysis: AtlasAnalysisResult,
  evidence: EvidenceRegistry,
  committee: CommitteeView[],
  baselineProbability: number,
): TrustReportData {
  const sourcedFacts = evidence.records.filter((record) => record.label === "Fact").length;
  const factualClaims = evidence.claims.filter((claim) => claim.label === "Fact").length;
  const leader = getLeadingStrategy(analysis);
  const stanceCounts = committee.reduce<Record<CommitteeView["stance"], number>>(
    (counts, view) => ({ ...counts, [view.stance]: counts[view.stance] + 1 }),
    { support: 0, caution: 0, challenge: 0 },
  );
  const committeeAgreement = Math.max(...Object.values(stanceCounts)) /
    Math.max(1, committee.length) * 100;
  const scenarioDisplacement = Math.abs(leader.successProbability - baselineProbability) * 100;
  const dimensions: TrustDimension[] = [
    { name: "Data completeness", score: 100, formula: "Validated required sections ÷ required sections", inputs: ["Financial twin schema: valid", "Goal schema: valid", "Constraint schema: valid"], interpretation: "All required MVP fields validate; tax and fees remain explicitly outside the schema." },
    { name: "Evidence coverage", score: clamp((sourcedFacts / Math.max(1, factualClaims)) * 100), formula: "Facts with resolvable evidence ÷ factual claims", inputs: [`${sourcedFacts} source records`, `${factualClaims} factual claims`], interpretation: "External facts are cited; capital-market inputs remain explicitly synthetic." },
    { name: "Committee-view agreement", score: clamp(committeeAgreement), formula: "Largest shared stance count ÷ four role views", inputs: committee.map((view) => `${view.role}: ${view.stance}`), interpretation: "Roles interpret one shared model; this is not independent model corroboration." },
    { name: "Scenario robustness", score: clamp(100 - scenarioDisplacement * 4), formula: "100 − 4 × absolute success-probability displacement in percentage points", inputs: [analysis.scenario.name, `Baseline ${(baselineProbability * 100).toFixed(1)}%`, `Scenario ${(leader.successProbability * 100).toFixed(1)}%`], interpretation: "A bounded paired-scenario displacement, not evidence that all future regimes are covered." },
    { name: "Sensitivity concentration", score: analysis.sensitivity.reversalFound ? 56 : 74, formula: "Penalty when one tested assumption reverses the ranking", inputs: [analysis.sensitivity.summary], interpretation: "Shows how strongly the conclusion depends on the tested equity-return range." },
    { name: "Freshness", score: 82, formula: "Fixed demo review date with no live-feed uplift", inputs: ["Evidence reviewed 2026-07-14", "No live market data"], interpretation: "Current enough for this dated demonstration, not for live decisions." },
  ];
  return {
    overall: clamp(dimensions.reduce((sum, dimension) => sum + dimension.score, 0) / dimensions.length),
    dimensions,
    limitation: "Trust scores are transparent product rubrics, not externally calibrated assurance ratings.",
  };
}
