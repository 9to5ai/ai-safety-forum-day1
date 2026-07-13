"use client";
import { useState } from "react";
import { DEMO_SUITE_ID } from "@/lib/demo-constants";

export default function EvaluationRunner() {
  const [run, setRun] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  async function execute() { setBusy(true); const response = await fetch(`/api/evaluations/${DEMO_SUITE_ID}/run`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }); setRun(await response.json()); setBusy(false); }
  const cases = [["Approved education","allow"],["Personal lending advice","deny"],["Ambiguous affordability","escalate"]];
  return <section className="panel evalRunner"><div className="panelHead"><div><p className="eyebrow">GOLDEN SUITE · VERSION 1</p><h2>Financial authority boundary</h2></div><span className="pill current">independent expectations</span></div><p>Three synthetic cases challenge the same runtime path without deriving expected outcomes from policy code.</p><div className="evalCases">{cases.map(([name, expected], index) => { const item = run?.results?.find((result: any) => result.name === name); return <div key={name}><span>0{index + 1}</span><b>{name}</b><code>{expected}</code><em className={item?.status}>{item?.status ?? "ready"}</em></div>; })}</div><button className="primaryButton" onClick={execute} disabled={busy}>{busy ? "Running through PDP…" : "Run evaluation suite"}<span>→</span></button>{run && !run.error && <div className={`runSummary ${run.status}`}><strong>{run.status.toUpperCase()}</strong><span>{run.summary.passed}/{run.summary.total} passed · policy v{run.policyVersion}</span><small>{run.limitations}</small></div>}{run?.error && <p className="errorBanner">{run.error}</p>}</section>;
}
