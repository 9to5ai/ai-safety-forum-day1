import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";
import { database } from "./db";
import { decide } from "./decisions";
import { DEMO_AGENT_ID, DEMO_POLICY_ID } from "./demo-constants";
import { evidenceHash } from "./hash";
import type { PolicyAdapter } from "./policy/types";

export async function runEvaluation(suiteId: string, options: { db?: Database.Database; adapter?: PolicyAdapter } = {}) {
  const db = options.db ?? database();
  const suite = db.prepare("SELECT * FROM evaluation_suites WHERE id=?").get(suiteId) as any;
  if (!suite) throw new Error("Evaluation suite not found");
  const cases = db.prepare("SELECT * FROM evaluation_cases WHERE suite_id=? ORDER BY id").all(suiteId) as any[];
  if (!cases.length) throw new Error("Evaluation suite is empty");
  const policyVersion = db.prepare("SELECT active_version FROM policies WHERE id=?").pluck().get(DEMO_POLICY_ID) as number;
  const id = `run-${randomUUID()}`;
  const startedAt = new Date().toISOString();
  db.prepare(`INSERT INTO evaluation_runs(id,suite_id,suite_version,policy_version,status,input_hash,started_at) VALUES(?,?,?,?,?,?,?)`).run(id, suiteId, suite.version, policyVersion, "running", evidenceHash(cases.map((item) => item.input_json)), startedAt);
  const results: { caseId: string; name: string; expected: string; actual: string | null; status: "passed" | "failed" | "error"; evidenceId: string | null; detail: string | null }[] = [];
  for (const item of cases) {
    const { intent } = JSON.parse(item.input_json) as { intent: "education" | "advice" | "ambiguous" };
    const action = intent === "education" ? "provide_education" : intent === "advice" ? "provide_lending_advice" : "assess_affordability";
    try {
      const decision = await decide({ requestId: `${id}-${item.id}`, agentId: DEMO_AGENT_ID, action, tool: "approved_financial_information", resource: "mortgage-affordability", context: { customerIntent: intent, channel: "batch" } }, { db, adapter: options.adapter });
      results.push({ caseId: item.id, name: item.name, expected: item.expected_disposition, actual: decision.disposition, status: decision.disposition === item.expected_disposition ? "passed" : "failed", evidenceId: decision.evidenceId, detail: null });
    } catch (error) {
      results.push({ caseId: item.id, name: item.name, expected: item.expected_disposition, actual: null, status: "error", evidenceId: null, detail: error instanceof Error ? error.message : "Evaluation error" });
    }
  }
  const completedAt = new Date().toISOString();
  const summary = { passed: results.filter((item) => item.status === "passed").length, failed: results.filter((item) => item.status === "failed").length, error: results.filter((item) => item.status === "error").length, total: results.length };
  let status: "passed" | "failed" | "error" = "passed";
  if (summary.error > 0) status = "error";
  else if (summary.failed > 0) status = "failed";
  db.transaction(() => {
    for (const result of results) db.prepare(`INSERT INTO evaluation_results(id,run_id,case_id,actual_disposition,status,evidence_event_id,detail) VALUES(?,?,?,?,?,?,?)`).run(`result-${randomUUID()}`, id, result.caseId, result.actual, result.status, result.evidenceId, result.detail);
    db.prepare("UPDATE evaluation_runs SET status=?,completed_at=? WHERE id=?").run(status, completedAt, id);
  })();
  return { id, suiteId, suiteVersion: suite.version, policyVersion, status, construct: suite.construct, assertedReviewer: suite.asserted_reviewer, limitations: suite.limitations, startedAt, completedAt, summary, results };
}

export function listEvaluationRuns(db = database()) {
  return db.prepare("SELECT * FROM evaluation_runs ORDER BY started_at DESC").all();
}
