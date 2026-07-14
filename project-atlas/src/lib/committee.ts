import { getLeadingStrategy, type AtlasAnalysisResult } from "@/lib/quant/simulation";

export interface CommitteeView {
  role: "Chief Investment Officer" | "Risk Manager" | "Economist" | "Devil’s Advocate";
  stance: "support" | "caution" | "challenge";
  conclusion: string;
  rationale: string;
  trigger: string;
  sharedModelDisclosure: string;
}

const disclosure = "This role interprets the same seeded model bundle; it is not an independent model.";

export function buildCommittee(analysis: AtlasAnalysisResult): CommitteeView[] {
  const leader = getLeadingStrategy(analysis);
  const probability = Math.round(leader.successProbability * 100);
  const drawdown = Math.round(leader.maxDrawdown * 100);
  const unresolved = leader.rankAssessment === "indeterminate";
  const viable = leader.constraints.viable;
  return [
    {
      role: "Chief Investment Officer",
      stance: viable ? (unresolved ? "caution" : "support") : "challenge",
      conclusion: !viable ? "No tested strategy satisfies every stated constraint." : unresolved ? "Treat the leading set as a shortlist, not a winner." : `${leader.strategy.name} leads this modelled comparison.`,
      rationale: viable ? `It reaches the goal in ${probability}% of seeded paths while respecting the modelled constraints.` : `${leader.strategy.name} has the strongest modelled rank, but breaches: ${leader.constraints.reasons.join(" ")}`,
      trigger: "Reconsider if the goal, contribution capacity, or long-run return assumptions materially change.",
      sharedModelDisclosure: disclosure,
    },
    {
      role: "Risk Manager",
      stance: leader.constraints.viable ? "caution" : "challenge",
      conclusion: leader.constraints.viable ? "The strategy is viable, with a material loss experience to prepare for." : "The leading modelled strategy breaches a stated constraint.",
      rationale: `The modelled maximum drawdown is ${drawdown}% and liquidity is ${leader.constraints.liquidityMet ? "within" : "outside"} the mandate.`,
      trigger: "Reconsider if the acceptable drawdown falls or near-term liquidity needs increase.",
      sharedModelDisclosure: disclosure,
    },
    {
      role: "Economist",
      stance: analysis.scenario.id === "baseline" ? "caution" : "support",
      conclusion: analysis.scenario.id === "baseline" ? "The baseline is only one macro path." : `The ${analysis.scenario.name} assumptions are reflected in this run.`,
      rationale: "Inflation and broad-asset return assumptions compound across the full horizon and should be treated as uncertain inputs.",
      trigger: "Reconsider when inflation persistence or the relationship between equities and bonds departs from the tested range.",
      sharedModelDisclosure: disclosure,
    },
    {
      role: "Devil’s Advocate",
      stance: "challenge",
      conclusion: "A precise probability can create more confidence than the model deserves.",
      rationale: "The simulation omits tax, fees, fat tails, persistent regimes and product-level risks; synthetic inputs are not forecasts.",
      trigger: "Do not rely on this comparison if omitted costs, tax or concentration could change the ordering.",
      sharedModelDisclosure: disclosure,
    },
  ];
}
