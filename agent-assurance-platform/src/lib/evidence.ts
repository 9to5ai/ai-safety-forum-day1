import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";
import { appendEvidence, database } from "./db";
import { evidenceHash } from "./hash";
import { resolutionSchema } from "./validation";
import type { EvidenceEvent } from "./types";

function rowToEvent(row: any): EvidenceEvent {
  return { id: row.id, sequence: row.sequence, eventType: row.event_type, decisionId: row.decision_id,
    agentId: row.agent_id, agentVersion: row.agent_version, policyId: row.policy_id, policyVersion: row.policy_version,
    payload: JSON.parse(row.payload_json), previousHash: row.previous_hash, hash: row.hash, createdAt: row.created_at };
}

export function listEvidence(db = database(), filters: { agentId?: string; decisionId?: string; disposition?: string; eventType?: string; limit?: number; order?: "asc" | "desc" } = {}) {
  const clauses: string[] = [];
  const values: unknown[] = [];
  if (filters.agentId) { clauses.push("e.agent_id=?"); values.push(filters.agentId); }
  if (filters.decisionId) { clauses.push("e.decision_id=?"); values.push(filters.decisionId); }
  if (filters.eventType) { clauses.push("e.event_type=?"); values.push(filters.eventType); }
  if (filters.disposition) { clauses.push("d.disposition=?"); values.push(filters.disposition); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const join = filters.disposition ? "LEFT JOIN decisions d ON d.id=e.decision_id" : "";
  const order = filters.order === "asc" ? "ASC" : "DESC";
  const limit = filters.limit === undefined ? "" : "LIMIT ?";
  if (filters.limit !== undefined) values.push(Math.max(1, Math.trunc(filters.limit)));
  return (db.prepare(`SELECT e.* FROM evidence_events e ${join} ${where} ORDER BY e.sequence ${order} ${limit}`).all(...values) as any[]).map(rowToEvent);
}

export function getEvidence(db: Database.Database, id: string) {
  const row = db.prepare("SELECT * FROM evidence_events WHERE id=?").get(id);
  return row ? rowToEvent(row) : null;
}

export function verifyEvidenceChain(db = database()) {
  const events = (db.prepare("SELECT * FROM evidence_events ORDER BY sequence").all() as any[]).map(rowToEvent);
  let previousHash: string | null = null;
  for (const event of events) {
    const computed = evidenceHash({ id: event.id, eventType: event.eventType, decisionId: event.decisionId, agentId: event.agentId,
      agentVersion: event.agentVersion, policyId: event.policyId, policyVersion: event.policyVersion, payload: event.payload,
      createdAt: event.createdAt, sequence: event.sequence, previousHash });
    if (event.previousHash !== previousHash || event.hash !== computed) return { valid: false, firstBrokenSequence: event.sequence, checked: events.length };
    previousHash = event.hash;
  }
  return { valid: true, firstBrokenSequence: null, checked: events.length, headHash: previousHash };
}

export function resolveDecision(db: Database.Database, decisionId: string, raw: unknown) {
  const input = resolutionSchema.parse(raw);
  const decision = db.prepare("SELECT * FROM decisions WHERE id=?").get(decisionId) as any;
  if (!decision) throw new Error("Decision not found");
  if (decision.disposition !== "escalate") throw new Error("Only escalated decisions can be resolved");
  if (db.prepare("SELECT 1 FROM human_resolutions WHERE decision_id=?").get(decisionId)) throw new Error("Decision already resolved");
  const id = `resolution-${randomUUID()}`;
  const evidenceId = `evidence-${randomUUID()}`;
  const createdAt = new Date().toISOString();
  db.transaction(() => {
    appendEvidence(db, { id: evidenceId, eventType: "resolution", decisionId, agentId: decision.agent_id, agentVersion: decision.agent_version,
      policyId: decision.policy_id, policyVersion: decision.policy_version,
      payload: { assertedApproverName: input.assertedApproverName, identityVerified: false, outcome: input.outcome, rationale: input.rationale }, createdAt });
    db.prepare(`INSERT INTO human_resolutions(id,decision_id,asserted_approver_name,identity_verified,outcome,rationale,evidence_event_id,created_at) VALUES(?,?,?,0,?,?,?,?)`).run(id, decisionId, input.assertedApproverName, input.outcome, input.rationale, evidenceId, createdAt);
  }).immediate();
  return { id, decisionId, assertedApproverName: input.assertedApproverName, identityVerified: false, outcome: input.outcome, rationale: input.rationale, evidenceId, createdAt };
}
