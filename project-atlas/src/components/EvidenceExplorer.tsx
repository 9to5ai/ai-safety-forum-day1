import type { AtlasData } from "@/lib/types";

export function EvidenceExplorer({ data }: { data: AtlasData }) {
  return <section className="evidence-explorer" aria-labelledby="evidence-title"><div className="section-heading"><p className="eyebrow">Evidence ledger</p><h2 id="evidence-title">Facts, beliefs and outputs stay separate.</h2></div><div className="evidence-grid">{data.evidence.claims.map((claim) => <article key={claim.id}><span className={`label ${claim.label.toLowerCase().replace(" ", "-")}`}>{claim.label}</span><p>{claim.text}</p>{claim.evidenceIds.map((id) => { const record = data.evidence.records.find((item) => item.id === id); return record?.label === "Fact" ? <a key={id} href={record.url} target="_blank" rel="noreferrer">{record.publisher} · {record.date} <span aria-hidden="true">↗</span></a> : null; })}</article>)}</div></section>;
}
