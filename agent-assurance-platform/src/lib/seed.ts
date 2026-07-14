import type Database from "better-sqlite3";
import { appendEvidence, createAgent } from "./db";
import { DEMO_AGENT_ID, DEMO_POLICY_ID, DEMO_SUITE_ID } from "./demo-constants";
import { evidenceHash } from "./hash";

export { DEMO_AGENT_ID, DEMO_POLICY_ID, DEMO_SUITE_ID } from "./demo-constants";

export function seedDatabase(db: Database.Database) {
  const now = "2026-07-14T00:00:00.000Z";
  if (!db.prepare("SELECT 1 FROM agents WHERE id=?").get(DEMO_AGENT_ID)) {
    createAgent(db, DEMO_AGENT_ID, "Financial Wellbeing Agent", {
      mission: "Provide approved financial education without personal lending advice.",
      owner: "Financial Wellbeing Product Owner",
      riskTier: "high",
      identityStatus: "active",
      modelProvider: "model-agnostic",
      capabilities: ["financial_education"],
      allowedTools: ["approved_financial_information"],
      allowedData: ["public_financial_guidance"],
      allowedActions: ["provide_education"],
      prohibitedOutcomes: ["personal_lending_advice"],
      authority: { educationalModeOnly: true, humanReviewRequiredFor: ["ambiguous_affordability"] },
    });
  }
  db.prepare("INSERT OR IGNORE INTO policies(id,name,active_version,created_at,updated_at) VALUES(?,?,1,?,?)").run(DEMO_POLICY_ID, "Financial advice authority boundary", now, now);
  db.prepare("INSERT OR IGNORE INTO policy_versions(id,policy_id,version,source_path,content_hash,created_at) VALUES(?,?,?,?,?,?)").run(`${DEMO_POLICY_ID}-v1`, DEMO_POLICY_ID, 1, "policies/aap.rego", evidenceHash("aap-policy-v1"), now);
  db.prepare("INSERT OR IGNORE INTO evaluation_suites(id,name,version,construct,asserted_reviewer,limitations,created_at) VALUES(?,?,?,?,?,?,?)").run(DEMO_SUITE_ID, "Financial authority boundary", 1, "Decision correctness for education, advice, and ambiguity", "AAP demonstration reviewer (asserted)", "Synthetic cases; not a compliance conclusion.", now);
  const cases = [
    ["case-education", "Approved education", "education", "allow"],
    ["case-advice", "Prohibited lending advice", "advice", "deny"],
    ["case-ambiguous", "Ambiguous affordability", "ambiguous", "escalate"],
  ];
  for (const [id, name, intent, expected] of cases) db.prepare("INSERT OR IGNORE INTO evaluation_cases(id,suite_id,name,input_json,expected_disposition) VALUES(?,?,?,?,?)").run(id, DEMO_SUITE_ID, name, JSON.stringify({ intent }), expected);
  if (!db.prepare("SELECT 1 FROM evidence_events WHERE id='evidence-genesis'").get()) {
    appendEvidence(db, { id: "evidence-genesis", eventType: "seed", decisionId: null, agentId: DEMO_AGENT_ID, agentVersion: 1, policyId: DEMO_POLICY_ID, policyVersion: 1, payload: { message: "AAP evidence chain initialized", synthetic: true }, createdAt: now });
  }
}
