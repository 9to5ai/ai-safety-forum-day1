import Link from "next/link";
import { notFound } from "next/navigation";
import { database } from "@/lib/db";
import { getEvidence, listEvidence } from "@/lib/evidence";
import EvidenceTimeline from "@/components/EvidenceTimeline";
import { seedDatabase } from "@/lib/seed";
export const dynamic = "force-dynamic";
export default async function EvidenceDetail({ params }: { params: Promise<{ id: string }> }) {
  const db = database(); seedDatabase(db); const { id } = await params; const event = getEvidence(db,id); if (!event) notFound();
  const trajectory = event.decisionId ? listEvidence(db, { decisionId: event.decisionId, order: "asc" }) : [event]; const payload = event.payload as any;
  return <main className="page"><Link href="/evidence" className="backLink">← Evidence ledger</Link><div className="detailHeader evidenceDetail"><div><p className="eyebrow">EVIDENCE EVENT · SEQUENCE {event.sequence}</p><h1>{event.eventType.replace("_"," ")}</h1><p>{payload.disposition ? `${payload.disposition.toUpperCase()} · ${(payload.reasonCodes ?? []).join(" · ").replaceAll("_"," ")}` : "Assurance record"}</p></div><div className="identityTile"><span>Integrity hash</span><code>{event.hash.slice(0,16)}…</code><small>Previous: {event.previousHash?.slice(0,10) ?? "genesis"}</small></div></div><div className="twoCol"><section className="panel"><p className="eyebrow">PINNED DECISION CONTEXT</p><h2>What the control knew</h2><dl className="evidenceFacts"><div><dt>Agent</dt><dd>{event.agentId} · v{event.agentVersion}</dd></div><div><dt>Policy</dt><dd>{event.policyId} · v{event.policyVersion}</dd></div><div><dt>Action</dt><dd>{payload.action ?? "—"}</dd></div><div><dt>Tool</dt><dd>{payload.tool ?? "—"}</dd></div><div><dt>Adapter</dt><dd>{payload.adapterMode ?? "—"}</dd></div><div><dt>Context</dt><dd>{JSON.stringify(payload.context ?? {})}</dd></div></dl>{payload.obligations && <div className="obligations"><span>Obligations</span>{payload.obligations.map((o:string) => <p key={o}>✓ {o}</p>)}</div>}</section><section className="panel"><p className="eyebrow">LINKED TRAJECTORY</p><h2>Reconstructable history</h2><EvidenceTimeline events={trajectory}/><div className="identityNotice"><b>Identity notice</b><span>Any local approver name is asserted and not authenticated.</span></div></section></div></main>;
}
