import type { TrustReportData } from "@/lib/trust";

export function TrustReport({ report }: { report: TrustReportData }) {
  return <section className="trust-report" aria-labelledby="trust-title"><div className="trust-score"><p className="eyebrow">Transparent rubric</p><strong>{report.overall}</strong><span>/100</span><h2 id="trust-title">Trust report</h2><p>{report.limitation}</p></div><div className="trust-dimensions">{report.dimensions.map((dimension) => <details key={dimension.name}><summary><span>{dimension.name}</span><b>{dimension.score}</b></summary><div className="meter" aria-hidden="true"><i style={{ width: `${dimension.score}%` }}/></div><p>{dimension.interpretation}</p><code>{dimension.formula}</code><small>Inputs: {dimension.inputs.join(" · ")}</small></details>)}</div></section>;
}
