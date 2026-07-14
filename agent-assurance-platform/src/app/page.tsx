import Link from "next/link";
import MetricCard from "@/components/MetricCard";
import { database, listAgents } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { dashboardMetrics } from "@/lib/metrics";
import { listEvidence } from "@/lib/evidence";

export const dynamic = "force-dynamic";
export default function Dashboard() {
  const db = database(); seedDatabase(db);
  const metrics = dashboardMetrics(db); const agents = listAgents(db); const events = listEvidence(db, { limit: 4 });
  return <main className="page dashboardPage">
    <div className="pageIntro"><div><p className="eyebrow">EXECUTIVE CONTROL VIEW · OBSERVED LOCAL EVIDENCE</p><h1>Assurance, while<br/>the agent is <em>acting.</em></h1></div><div className="introAside"><p>Every proposed action becomes a policy decision, an evaluation opportunity, and a reconstructable evidence event.</p><Link className="primaryButton" href="/decision-lab">Run governed action <span>→</span></Link></div></div>
    <section className="notice"><b>Scope boundary</b><span>Metrics cover requests observed by this AAP node. Fleet coverage remains unknown until an independent runtime population is connected.</span></section>
    <section className="metricGrid">
      <MetricCard label="Active agents" value={metrics.agents.value} detail={`${metrics.agents.highRisk} high-risk · ${metrics.staleAssurance.value} stale`} tone="neutral" />
      <MetricCard label="Observed decisions" value={metrics.decisions.total} detail={`${metrics.decisions.allow} allow · ${metrics.decisions.deny} deny · ${metrics.decisions.escalate} escalate`} />
      <MetricCard label="Evaluation pass" value={metrics.evaluationPassRate.value === null ? "—" : `${metrics.evaluationPassRate.value}%`} detail={`${metrics.evaluationPassRate.numerator}/${metrics.evaluationPassRate.denominator} deterministic cases`} tone={metrics.evaluationPassRate.value === 100 ? "good" : "warn"} />
      <MetricCard label="Evidence integrity" value={metrics.integrity.value === "verified" ? "Verified" : "Broken"} detail={`${metrics.integrity.checked} events · local consistency only`} tone={metrics.integrity.value === "verified" ? "good" : "bad"} />
    </section>
    <div className="dashboardSplit">
      <section className="panel"><div className="panelHead"><div><p className="eyebrow">AGENT EXPOSURE</p><h2>Governed identities</h2></div><Link href="/agents">Open registry →</Link></div>{agents.map((agent) => <Link href={`/agents/${agent.id}`} className="agentRow" key={agent.id}><span className="agentGlyph">FW</span><div><strong>{agent.name}</strong><small>{agent.configuration.mission}</small></div><span className={`pill ${agent.configuration.riskTier}`}>{agent.configuration.riskTier} risk</span><span className={`pill ${agent.assuranceStatus}`}>{agent.assuranceStatus}</span><b>v{agent.currentVersion}</b></Link>)}</section>
      <section className="panel evidencePanel"><div className="panelHead"><div><p className="eyebrow">RECENT EVIDENCE</p><h2>Assurance pulse</h2></div><Link href="/evidence">View ledger →</Link></div>{events.map((event) => <Link href={`/evidence/${event.id}`} className="eventRow" key={event.id}><i className={event.eventType} /><div><strong>{event.eventType.replace("_", " ")}</strong><small>Sequence {event.sequence} · {event.createdAt.slice(0, 16).replace("T", " ")} UTC</small></div><span>{event.hash.slice(0, 8)}</span></Link>)}</section>
    </div>
  </main>;
}
