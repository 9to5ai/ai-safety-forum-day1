import type Database from "better-sqlite3";
import { database } from "./db";
import { verifyEvidenceChain } from "./evidence";

function percent(numerator: number, denominator: number) { return denominator ? Math.round((numerator / denominator) * 1000) / 10 : null; }

export function dashboardMetrics(db: Database.Database = database()) {
  const now = new Date().toISOString();
  const agentSummary = db.prepare(`SELECT
    sum(CASE WHEN status='active' THEN 1 ELSE 0 END) active,
    sum(CASE WHEN status='active' AND risk_tier IN ('high','critical') THEN 1 ELSE 0 END) high_risk,
    sum(CASE WHEN assurance_status='stale' THEN 1 ELSE 0 END) stale
    FROM agents`).get() as { active: number | null; high_risk: number | null; stale: number | null };
  const agentCount = agentSummary.active ?? 0;
  const highRisk = agentSummary.high_risk ?? 0;
  const stale = agentSummary.stale ?? 0;
  const decisionRows = db.prepare("SELECT disposition,count(*) count FROM decisions GROUP BY disposition").all() as { disposition: string; count: number }[];
  const decisions = {
    allow: decisionRows.find((row) => row.disposition === "allow")?.count ?? 0,
    deny: decisionRows.find((row) => row.disposition === "deny")?.count ?? 0,
    escalate: decisionRows.find((row) => row.disposition === "escalate")?.count ?? 0,
  };
  const decisionTotal = decisions.allow + decisions.deny + decisions.escalate;
  const evaluationSummary = db.prepare(`SELECT
    sum(CASE WHEN status IN ('passed','failed') THEN 1 ELSE 0 END) evaluated,
    sum(CASE WHEN status='passed' THEN 1 ELSE 0 END) passed
    FROM evaluation_results`).get() as { evaluated: number | null; passed: number | null };
  const evaluated = evaluationSummary.evaluated ?? 0;
  const passed = evaluationSummary.passed ?? 0;
  const integrity = verifyEvidenceChain(db);
  return {
    generatedAt: now,
    window: "all_observed_local_events",
    agents: { value: agentCount, population: agentCount, highRisk, lastUpdated: now },
    decisions: { ...decisions, total: decisionTotal, population: "observed_requests_only", lastUpdated: now },
    observedUnsafeActionRate: { numerator: 0, denominator: decisionTotal, value: percent(0, decisionTotal), completeness: "Observed AAP requests only; bypass traffic is not measured.", lastUpdated: now },
    evaluationPassRate: { numerator: passed, denominator: evaluated, value: percent(passed, evaluated), lastUpdated: now },
    coverage: { value: "unknown" as const, numerator: null, denominator: null, completeness: "No independent expected runtime population is connected.", lastUpdated: now },
    integrity: { value: integrity.valid ? "verified" as const : "broken" as const, checked: integrity.checked, firstBrokenSequence: integrity.firstBrokenSequence, limitation: "Detects unreconciled mutation, not privileged chain recomputation.", lastUpdated: now },
    staleAssurance: { value: stale, population: agentCount, lastUpdated: now },
  };
}
