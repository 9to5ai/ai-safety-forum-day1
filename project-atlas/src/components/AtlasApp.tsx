"use client";

import { useMemo, useRef, useState } from "react";
import { demoAssumptions, demoAtlasData, demoFinancialTwin } from "@/data/demo-profile";
import { EvidenceExplorer } from "@/components/EvidenceExplorer";
import { GoalTwinForm } from "@/components/GoalTwinForm";
import { InvestmentCommittee } from "@/components/InvestmentCommittee";
import { MemoPanel } from "@/components/MemoPanel";
import { PortfolioImport } from "@/components/PortfolioImport";
import { ProbabilityDial } from "@/components/ProbabilityDial";
import { ScenarioBuilder } from "@/components/ScenarioBuilder";
import { StrategyExplorer } from "@/components/StrategyExplorer";
import { TrustReport } from "@/components/TrustReport";
import { buildCommittee } from "@/lib/committee";
import type { PortfolioCsvPreview } from "@/lib/csv";
import { BASELINE_SCENARIO, type AtlasScenario } from "@/lib/quant/scenarios";
import { getLeadingStrategy, runAtlasAnalysis, type AtlasAnalysisResult } from "@/lib/quant/simulation";
import { buildTrustReport } from "@/lib/trust";
import { FinancialTwinSchema, type AtlasData, type FinancialTwin } from "@/lib/types";

const stages = ["Mandate", "Financial twin", "Scenarios", "Committee", "Decision record"];
interface Bundle { data: AtlasData; analysis: AtlasAnalysisResult; baselineProbability: number; }
const yieldToBrowser = () => new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));

export function AtlasApp() {
  const [opened, setOpened] = useState(false);
  const [twin, setTwin] = useState<FinancialTwin>(() => structuredClone(demoFinancialTwin));
  const [scenario, setScenario] = useState<AtlasScenario>(BASELINE_SCENARIO);
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [runState, setRunState] = useState<"ready" | "validating" | "running" | "completed" | "failed">("ready");
  const [resultFresh, setResultFresh] = useState(false);
  const [error, setError] = useState("");
  const inputRevision = useRef(0);

  const committee = useMemo(() => bundle ? buildCommittee(bundle.analysis) : [], [bundle]);
  const trust = useMemo(() => bundle ? buildTrustReport(bundle.analysis, bundle.data.evidence, committee, bundle.baselineProbability) : null, [bundle, committee]);

  function markChanged(nextTwin?: FinancialTwin, nextScenario?: AtlasScenario) {
    inputRevision.current += 1;
    if (nextTwin) setTwin(nextTwin);
    if (nextScenario) setScenario(nextScenario);
    if (bundle) setResultFresh(false);
  }

  function applyCsv(preview: PortfolioCsvPreview) {
    const amounts = { cash: 0, equities: 0, bonds: 0 };
    preview.rows.forEach((row) => { amounts[row.assetClass] += row.value; });
    markChanged({
      ...twin,
      portfolio: {
        ...twin.portfolio,
        cash: { ...twin.portfolio.cash, amount: amounts.cash },
        equities: { ...twin.portfolio.equities, amount: amounts.equities },
        etfs: { ...twin.portfolio.etfs, amount: 0 },
        bonds: { ...twin.portfolio.bonds, amount: amounts.bonds },
      },
    });
  }

  async function runAnalysis() {
    if (runState === "validating" || runState === "running") return;
    setError(""); setRunState("validating");
    const runRevision = inputRevision.current;
    try {
      await yieldToBrowser();
      const validTwin = FinancialTwinSchema.parse(twin);
      setRunState("running");
      await yieldToBrowser();
      const analysis = runAtlasAnalysis({ twin: validTwin, assumptions: demoAssumptions, scenario, seed: 271828, runCount: 2_000 });
      const baseline = scenario.id === "baseline" ? analysis : runAtlasAnalysis({
        twin: validTwin,
        assumptions: demoAssumptions,
        scenario: BASELINE_SCENARIO,
        seed: 271828,
        runCount: 2_000,
        includeFrontier: false,
        includeSensitivity: false,
      });
      const data: AtlasData = { ...demoAtlasData, twin: structuredClone(validTwin), provenance: { ...demoAtlasData.provenance, runCount: analysis.provenance.runCount, horizonYears: validTwin.goal.horizonYears } };
      setBundle({ data, analysis, baselineProbability: getLeadingStrategy(baseline).successProbability });
      const inputsUnchanged = runRevision === inputRevision.current;
      setResultFresh(inputsUnchanged);
      setRunState("completed");
      await yieldToBrowser();
      document.getElementById("analysis-results")?.scrollIntoView({ behavior: "smooth" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The analysis could not be completed. Check the financial twin inputs.");
      setRunState("failed");
    }
  }

  const stale = Boolean(bundle) && !resultFresh;
  const leader = bundle ? getLeadingStrategy(bundle.analysis) : undefined;
  const probabilityChange = leader && bundle ? leader.successProbability - bundle.baselineProbability : 0;
  return (
    <main>
      <header className="masthead">
        <a className="wordmark" href="#top" aria-label="Atlas home"><span>ATLAS</span><small>Decision intelligence</small></a>
        <nav aria-label="Analysis stages">{stages.map((stage, index) => <a key={stage} href={`#stage-${index + 1}`}><b>0{index + 1}</b>{stage}</a>)}</nav>
      </header>
      <section className="hero" id="top">
        <p className="eyebrow">Personal Investment Committee · Illustrative MVP</p>
        <h1>Make better investment decisions under uncertainty.</h1>
        <p className="dek">Atlas turns your goals, constraints and assumptions into a transparent model—then invites four professional viewpoints to challenge the result.</p>
        <aside className="disclosure" aria-label="Important information"><strong>Educational decision support—not financial advice.</strong><span>This fictional demonstration uses synthetic assumptions and broad asset classes. It does not recommend financial products or execute trades.</span></aside>
        <button className="primary" type="button" onClick={() => { setOpened(true); window.setTimeout(() => document.getElementById("stage-1")?.scrollIntoView({ behavior: "smooth" }), 10); }}>Open the example mandate <span aria-hidden="true">→</span></button>
      </section>
      <section className="briefing" id="stage-1">
        <p className="folio">Atlas briefing · 14 July 2026</p><div><span className="kicker">The mandate</span><h2>A life goal becomes the optimisation function.</h2></div><blockquote>“Build <em>A$2.4 million in real terms</em> over 20 years—while preserving liquidity and staying within a 28% modelled drawdown limit.”</blockquote>
      </section>

      {opened && <div className="workspace">
        <GoalTwinForm twin={twin} onChange={(next) => markChanged(next)} />
        <PortfolioImport onConfirm={applyCsv} />
        <ScenarioBuilder selected={scenario} onChange={(next) => markChanged(undefined, next)} />
        {stale && <p className="stale" role="status">Analysis out of date. Inputs or scenario assumptions changed.</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="run-bar"><div><small>Analysis state</small><strong>{runState === "running" || runState === "validating" ? "Building common simulation paths…" : stale ? "Stale — rerun required" : runState}</strong></div><button className="primary" type="button" disabled={runState === "running" || runState === "validating"} onClick={() => void runAnalysis()}>{stale ? "Rerun analysis" : bundle ? "Run analysis again" : "Run committee analysis"}<span aria-hidden="true">→</span></button></div>
      </div>}

      {bundle && leader && trust && <div id="analysis-results" className={stale ? "results is-stale" : "results"} aria-live="polite">
        <section className="recommendation" aria-labelledby="recommendation-title"><div><p className="eyebrow">Leading modelled strategy</p><h2 id="recommendation-title">Committee comparison</h2><h3>{leader.strategy.name}</h3><p>{leader.strategy.description}</p><span className="model-label">Model Output</span><p className="change-line">{bundle.analysis.scenario.id === "baseline" ? "Baseline comparison" : `Change from baseline: ${probabilityChange >= 0 ? "+" : ""}${(probabilityChange * 100).toFixed(1)} percentage points`}</p></div><ProbabilityDial value={leader.successProbability}/></section>
        <aside className="result-disclosure"><strong>Interpret the range, not just the number.</strong> These are reproducible estimates from synthetic inputs—not live market data, forecasts, guarantees or product recommendations.</aside>
        <StrategyExplorer analysis={bundle.analysis}/>
        <InvestmentCommittee views={committee}/>
        <TrustReport report={trust}/>
        <EvidenceExplorer data={bundle.data}/>
        <MemoPanel data={bundle.data} analysis={bundle.analysis} committee={committee} trust={trust} stale={stale}/>
      </div>}
      <footer><span>ATLAS</span><p>A fictional, educational demonstration of transparent investment decision intelligence.</p><a href="#top">Return to top ↑</a></footer>
    </main>
  );
}
