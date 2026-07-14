import EvaluationRunner from "@/components/EvaluationRunner";
import { database } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { listEvaluationRuns } from "@/lib/evaluations";
export const dynamic = "force-dynamic";
export default function EvaluationsPage() {
  const db = database(); seedDatabase(db); const runs = listEvaluationRuns(db) as any[];
  return <main className="page"><div className="compactIntro"><p className="eyebrow">ASSURE · CONTINUOUS EVALUATIONS</p><h1>Every interaction can<br/><em>strengthen the boundary.</em></h1><p>Golden expectations are separately versioned, attributable, and explicit about their synthetic limitations.</p></div><div className="twoCol evalLayout"><EvaluationRunner/><section className="panel"><div className="panelHead"><div><p className="eyebrow">RUN HISTORY</p><h2>Preserved results</h2></div></div>{runs.length ? runs.map((run) => <div className="runRow" key={run.id}><i className={run.status}/><div><b>{run.status}</b><small>{run.started_at.slice(0, 16).replace("T"," ")} UTC</small></div><span>suite v{run.suite_version}</span><span>policy v{run.policy_version}</span></div>) : <div className="emptyList"><b>No runs yet.</b><p>Run the golden suite to create attributable evaluation evidence.</p></div>}</section></div></main>;
}

