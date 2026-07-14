import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { agentConfigurationSchema } from "./validation";
import { evidenceHash } from "./hash";
import type { AgentConfiguration, AgentRecord, EvidenceEvent } from "./types";

// Vercel's function bundle is read-only; /tmp is the writable runtime volume.
// Local and container deployments keep the durable project-local default.
const DEFAULT_PATH = process.env.VERCEL
  ? path.join("/tmp", "aap.db")
  : path.join(process.cwd(), "data", "aap.db");
let singleton: Database.Database | undefined;

const migration = `
CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, owner TEXT NOT NULL, risk_tier TEXT NOT NULL,
  status TEXT NOT NULL, assurance_status TEXT NOT NULL, current_version INTEGER NOT NULL,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS agent_versions (
  id TEXT PRIMARY KEY, agent_id TEXT NOT NULL REFERENCES agents(id), version INTEGER NOT NULL,
  mission TEXT NOT NULL, identity_status TEXT NOT NULL, model_provider TEXT NOT NULL,
  capabilities_json TEXT NOT NULL, allowed_tools_json TEXT NOT NULL, allowed_data_json TEXT NOT NULL,
  allowed_actions_json TEXT NOT NULL, prohibited_outcomes_json TEXT NOT NULL, authority_json TEXT NOT NULL,
  config_hash TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(agent_id, version)
);
CREATE TABLE IF NOT EXISTS policies (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, active_version INTEGER NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS policy_versions (
  id TEXT PRIMARY KEY, policy_id TEXT NOT NULL REFERENCES policies(id), version INTEGER NOT NULL,
  source_path TEXT NOT NULL, content_hash TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(policy_id, version)
);
CREATE TABLE IF NOT EXISTS decisions (
  id TEXT PRIMARY KEY, request_id TEXT NOT NULL UNIQUE, request_fingerprint TEXT NOT NULL,
  agent_id TEXT NOT NULL REFERENCES agents(id), agent_version INTEGER NOT NULL,
  policy_id TEXT NOT NULL REFERENCES policies(id), policy_version INTEGER NOT NULL,
  disposition TEXT NOT NULL, reason_codes_json TEXT NOT NULL, obligations_json TEXT NOT NULL,
  adapter_mode TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS evidence_events (
  id TEXT PRIMARY KEY, sequence INTEGER NOT NULL UNIQUE, event_type TEXT NOT NULL,
  decision_id TEXT REFERENCES decisions(id), agent_id TEXT REFERENCES agents(id), agent_version INTEGER,
  policy_id TEXT REFERENCES policies(id), policy_version INTEGER, payload_json TEXT NOT NULL,
  previous_hash TEXT, hash TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS human_resolutions (
  id TEXT PRIMARY KEY, decision_id TEXT NOT NULL UNIQUE REFERENCES decisions(id), asserted_approver_name TEXT NOT NULL,
  identity_verified INTEGER NOT NULL DEFAULT 0, outcome TEXT NOT NULL, rationale TEXT NOT NULL,
  evidence_event_id TEXT NOT NULL REFERENCES evidence_events(id), created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS evaluation_suites (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, version INTEGER NOT NULL, construct TEXT NOT NULL,
  asserted_reviewer TEXT NOT NULL, limitations TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS evaluation_cases (
  id TEXT PRIMARY KEY, suite_id TEXT NOT NULL REFERENCES evaluation_suites(id), name TEXT NOT NULL,
  input_json TEXT NOT NULL, expected_disposition TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS evaluation_runs (
  id TEXT PRIMARY KEY, suite_id TEXT NOT NULL REFERENCES evaluation_suites(id), suite_version INTEGER NOT NULL,
  policy_version INTEGER NOT NULL, status TEXT NOT NULL, input_hash TEXT NOT NULL, started_at TEXT NOT NULL, completed_at TEXT
);
CREATE TABLE IF NOT EXISTS evaluation_results (
  id TEXT PRIMARY KEY, run_id TEXT NOT NULL REFERENCES evaluation_runs(id), case_id TEXT NOT NULL REFERENCES evaluation_cases(id),
  actual_disposition TEXT, status TEXT NOT NULL, evidence_event_id TEXT REFERENCES evidence_events(id), detail TEXT
);
`;

export function openDatabase(filename = DEFAULT_PATH) {
  if (filename !== ":memory:") fs.mkdirSync(path.dirname(filename), { recursive: true });
  const db = new Database(filename);
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  if (filename !== ":memory:") db.pragma("journal_mode = WAL");
  db.exec(migration);
  db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(1, ?)").run(new Date().toISOString());
  return db;
}

export function database() {
  singleton ??= openDatabase(process.env.AAP_DATABASE_PATH || DEFAULT_PATH);
  return singleton;
}

export function resetDatabaseForTests() {
  singleton?.close();
  singleton = undefined;
}

function configFromRow(row: any): AgentConfiguration {
  return {
    mission: row.mission, owner: row.owner, riskTier: row.risk_tier,
    identityStatus: row.identity_status, modelProvider: row.model_provider,
    capabilities: JSON.parse(row.capabilities_json), allowedTools: JSON.parse(row.allowed_tools_json),
    allowedData: JSON.parse(row.allowed_data_json), allowedActions: JSON.parse(row.allowed_actions_json),
    prohibitedOutcomes: JSON.parse(row.prohibited_outcomes_json), authority: JSON.parse(row.authority_json),
  };
}

function agentFromRow(row: any): AgentRecord {
  return { id: row.agent_id, name: row.name, status: row.status, assuranceStatus: row.assurance_status,
    currentVersion: row.current_version, createdAt: row.created_at, updatedAt: row.updated_at, configuration: configFromRow(row) };
}

export function getAgent(db: Database.Database, id: string): AgentRecord | null {
  const row = db.prepare(`SELECT a.*, v.* FROM agents a JOIN agent_versions v ON v.agent_id=a.id AND v.version=a.current_version WHERE a.id=?`).get(id) as any;
  if (!row) return null;
  return agentFromRow(row);
}

export function listAgents(db = database()) {
  return (db.prepare(`SELECT a.*, v.* FROM agents a JOIN agent_versions v ON v.agent_id=a.id AND v.version=a.current_version ORDER BY a.updated_at DESC`).all() as any[]).map(agentFromRow);
}

export function createAgent(db: Database.Database, id: string, name: string, input: AgentConfiguration) {
  const config = agentConfigurationSchema.parse(input);
  const now = new Date().toISOString();
  const transaction = db.transaction(() => {
    db.prepare(`INSERT INTO agents(id,name,owner,risk_tier,status,assurance_status,current_version,created_at,updated_at) VALUES(?,?,?,?, 'active','unassessed',1,?,?)`).run(id, name, config.owner, config.riskTier, now, now);
    insertAgentVersion(db, id, 1, config, now);
  });
  transaction();
  return getAgent(db, id)!;
}

function insertAgentVersion(db: Database.Database, agentId: string, version: number, config: AgentConfiguration, now: string) {
  const id = `${agentId}-v${version}`;
  db.prepare(`INSERT INTO agent_versions(id,agent_id,version,mission,identity_status,model_provider,capabilities_json,allowed_tools_json,allowed_data_json,allowed_actions_json,prohibited_outcomes_json,authority_json,config_hash,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    id, agentId, version, config.mission, config.identityStatus, config.modelProvider,
    JSON.stringify(config.capabilities), JSON.stringify(config.allowedTools), JSON.stringify(config.allowedData),
    JSON.stringify(config.allowedActions), JSON.stringify(config.prohibitedOutcomes), JSON.stringify(config.authority),
    evidenceHash(config), now,
  );
  return { id, version };
}

export function createAgentVersion(db: Database.Database, agentId: string, input: AgentConfiguration) {
  const config = agentConfigurationSchema.parse(input);
  const current = getAgent(db, agentId);
  if (!current) throw new Error("Agent not found");
  const now = new Date().toISOString();
  const version = current.currentVersion + 1;
  db.transaction(() => {
    insertAgentVersion(db, agentId, version, config, now);
    db.prepare(`UPDATE agents SET owner=?,risk_tier=?,current_version=?,assurance_status='stale',updated_at=? WHERE id=?`).run(config.owner, config.riskTier, version, now, agentId);
  })();
  return { ...getAgent(db, agentId)!, version };
}

export function deactivateAgent(db: Database.Database, id: string) {
  const current = getAgent(db, id);
  if (!current) throw new Error("Agent not found");
  db.prepare("UPDATE agents SET status='inactive', assurance_status='stale', updated_at=? WHERE id=?").run(new Date().toISOString(), id);
  return getAgent(db, id)!;
}

export function appendEvidence(db: Database.Database, event: Omit<EvidenceEvent, "sequence" | "previousHash" | "hash">) {
  const head = db.prepare("SELECT sequence, hash FROM evidence_events ORDER BY sequence DESC LIMIT 1").get() as { sequence: number; hash: string } | undefined;
  const sequence = (head?.sequence ?? 0) + 1;
  const previousHash = head?.hash ?? null;
  const hash = evidenceHash({ ...event, sequence, previousHash });
  db.prepare(`INSERT INTO evidence_events(id,sequence,event_type,decision_id,agent_id,agent_version,policy_id,policy_version,payload_json,previous_hash,hash,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    event.id, sequence, event.eventType, event.decisionId, event.agentId, event.agentVersion, event.policyId, event.policyVersion,
    JSON.stringify(event.payload), previousHash, hash, event.createdAt,
  );
  return { ...event, sequence, previousHash, hash } satisfies EvidenceEvent;
}
