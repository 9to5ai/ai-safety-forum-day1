import type { CommitteeView } from "@/lib/committee";

export function InvestmentCommittee({ views }: { views: CommitteeView[] }) {
  return <section className="workspace-section committee" id="stage-4" aria-labelledby="committee-title"><div className="section-heading"><p className="eyebrow">04 · Deliberation</p><h2 id="committee-title">Inside the committee room.</h2><p>Four role-based interpretations of the same seeded result. Agreement is useful; disagreement is visible; neither is independent model validation.</p></div><div className="committee-grid">{views.map((view, index) => <article key={view.role}><header><span>0{index + 1}</span><div><p>{view.role}</p><small className={`stance ${view.stance}`}>{view.stance}</small></div></header><h3>{view.conclusion}</h3><p>{view.rationale}</p><details><summary>What would change this view?</summary><p>{view.trigger}</p><small>{view.sharedModelDisclosure}</small></details></article>)}</div></section>;
}
