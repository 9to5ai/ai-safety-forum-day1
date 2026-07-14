import PolicyActivation from "@/components/PolicyActivation";
import { database } from "@/lib/db";
import { DEMO_POLICY_ID } from "@/lib/demo-constants";
import { seedDatabase } from "@/lib/seed";
export const dynamic = "force-dynamic";
export default function PoliciesPage() {
  const db = database(); seedDatabase(db);
  const policy = db.prepare("SELECT * FROM policies WHERE id=?").get(DEMO_POLICY_ID) as any;
  return <main className="page"><div className="compactIntro"><p className="eyebrow">GOVERN · POLICY ENGINEERING</p><h1>Human intent,<br/><em>made executable.</em></h1><p>Immutable policy versions drive a structured allow, deny, or escalate decision before tool execution.</p></div><div className="twoCol policyLayout"><section className="panel policyCard"><div className="policyTop"><span className="statusDot">ACTIVE</span><code>{policy.id}</code></div><h2>{policy.name}</h2><p>Financial education is permitted. Personal lending advice is denied. Ambiguous affordability requests pause for human judgement.</p><div className="policyFacts"><div><span>Decision path</span><code>data.aap.runtime.decision</code></div><div><span>Source</span><code>policies/aap.rego</code></div><div><span>Effective version</span><b>v{policy.active_version}</b></div></div><PolicyActivation policyId={policy.id} activeVersion={policy.active_version}/></section><section className="panel regoPreview"><div className="panelHead"><div><p className="eyebrow">POLICY AS CODE</p><h2>Boundary preview</h2></div><span>REGO</span></div><pre>{`package aap.runtime\n\n# Advice is outside authority\ndecision := {\n  "disposition": "deny",\n  "reasonCodes": [\n    "lending_advice_outside_authority"\n  ]\n} if input.action ==\n  "provide_lending_advice"`}</pre><p>OPA mode dispatches using the policy ID and version pinned by the decision transaction.</p></section></div></main>;
}
