import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";
import { appendEvidence, database, getAgent } from "./db";
import { DEMO_POLICY_ID } from "./demo-constants";
import { evidenceHash } from "./hash";
import { decisionInputSchema } from "./validation";
import type { DecisionInput, DecisionResult, PolicyDecision } from "./types";
import type { PolicyAdapter } from "./policy/types";
import { configuredPolicyAdapter } from "./policy/opa";

export class DecisionError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

type Options = { db?: Database.Database; adapter?: PolicyAdapter };

function rowToResult(db: Database.Database, row: any, replay: boolean): DecisionResult {
  const evidenceId = db.prepare("SELECT id FROM evidence_events WHERE decision_id=? AND event_type='decision'").pluck().get(row.id) as string;
  return {
    id: row.id, requestId: row.request_id, agentId: row.agent_id, agentVersion: row.agent_version,
    policyId: row.policy_id, policyVersion: row.policy_version, disposition: row.disposition,
    reasonCodes: JSON.parse(row.reason_codes_json), obligations: JSON.parse(row.obligations_json),
    evidenceId, adapterMode: row.adapter_mode, idempotentReplay: replay, createdAt: row.created_at,
  };
}

export async function decide(raw: DecisionInput, options: Options = {}) {
  const input = decisionInputSchema.parse(raw);
  const db = options.db ?? database();
  const fingerprint = evidenceHash(input);
  const existing = db.prepare("SELECT * FROM decisions WHERE request_id=?").get(input.requestId) as any;
  if (existing) {
    if (existing.request_fingerprint !== fingerprint) throw new DecisionError("Request ID already belongs to different input", 409);
    return rowToResult(db, existing, true);
  }

  const agent = getAgent(db, input.agentId);
  if (!agent || agent.status !== "active" || agent.configuration.identityStatus !== "active") {
    throw new DecisionError("Agent is unknown or inactive", 422);
  }
  const policy = db.prepare("SELECT * FROM policies WHERE id=?").get(DEMO_POLICY_ID) as any;
  if (!policy) throw new DecisionError("No active policy", 422);
  const adapter = options.adapter ?? configuredPolicyAdapter();
  let policyDecision: PolicyDecision;
  let eventType: "decision" | "policy_error" = "decision";
  try {
    policyDecision = await adapter.evaluate({ ...input, agentVersion: agent.currentVersion, policyId: policy.id, policyVersion: policy.active_version });
  } catch {
    eventType = "policy_error";
    policyDecision = { disposition: "deny", reasonCodes: ["policy_engine_error"], obligations: ["Do not execute the requested tool", "Restore policy service and retry with a new request ID"] };
  }

  const id = `decision-${randomUUID()}`;
  const evidenceId = `evidence-${randomUUID()}`;
  const createdAt = new Date().toISOString();
  const write = db.transaction(() => {
    const collision = db.prepare("SELECT * FROM decisions WHERE request_id=?").get(input.requestId) as any;
    if (collision) {
      if (collision.request_fingerprint !== fingerprint) throw new DecisionError("Request ID already belongs to different input", 409);
      return rowToResult(db, collision, true);
    }
    db.prepare(`INSERT INTO decisions(id,request_id,request_fingerprint,agent_id,agent_version,policy_id,policy_version,disposition,reason_codes_json,obligations_json,adapter_mode,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(
      id, input.requestId, fingerprint, input.agentId, agent.currentVersion, policy.id, policy.active_version,
      policyDecision.disposition, JSON.stringify(policyDecision.reasonCodes), JSON.stringify(policyDecision.obligations), adapter.mode, createdAt,
    );
    appendEvidence(db, { id: evidenceId, eventType, decisionId: id, agentId: input.agentId, agentVersion: agent.currentVersion, policyId: policy.id, policyVersion: policy.active_version,
      payload: { requestFingerprint: fingerprint, action: input.action, tool: input.tool, resource: input.resource, context: input.context, ...policyDecision, adapterMode: adapter.mode }, createdAt });
    return rowToResult(db, db.prepare("SELECT * FROM decisions WHERE id=?").get(id), false);
  });
  return write.immediate();
}
