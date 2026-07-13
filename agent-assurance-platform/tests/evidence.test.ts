import { afterEach, describe, expect, it } from "vitest";
import type Database from "better-sqlite3";
import { openDatabase } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { decide } from "@/lib/decisions";
import { EmbeddedPolicyAdapter } from "@/lib/policy/embedded";
import { resolveDecision, verifyEvidenceChain } from "@/lib/evidence";

const databases: Database.Database[] = [];
const setup = () => { const db = openDatabase(":memory:"); databases.push(db); seedDatabase(db); return db; };
afterEach(() => databases.splice(0).forEach((db) => db.close()));

describe("evidence ledger", () => {
  it("verifies a valid chain and identifies the first mutation", async () => {
    const db = setup();
    await decide({ requestId: "evidence-1", agentId: "agent-financial-wellbeing", action: "provide_education", tool: "approved_financial_information", resource: "mortgage", context: { customerIntent: "education" } }, { db, adapter: new EmbeddedPolicyAdapter() });
    expect(verifyEvidenceChain(db)).toMatchObject({ valid: true });
    db.prepare("UPDATE evidence_events SET payload_json=? WHERE sequence=2").run('{"changed":true}');
    expect(verifyEvidenceChain(db)).toMatchObject({ valid: false, firstBrokenSequence: 2 });
  });

  it("appends an explicitly unverified resolution without changing the decision", async () => {
    const db = setup();
    const decision = await decide({ requestId: "resolve-1", agentId: "agent-financial-wellbeing", action: "assess_affordability", tool: "approved_financial_information", resource: "mortgage", context: { customerIntent: "ambiguous" } }, { db, adapter: new EmbeddedPolicyAdapter() });
    const resolution = resolveDecision(db, decision.id, { assertedApproverName: "Casey Reviewer", outcome: "rejected", rationale: "The request could be understood as personal lending advice." });
    expect(resolution.identityVerified).toBe(false);
    expect(db.prepare("SELECT disposition FROM decisions WHERE id=?").pluck().get(decision.id)).toBe("escalate");
    expect(() => resolveDecision(db, decision.id, { assertedApproverName: "Other", outcome: "approved", rationale: "A second resolution must never replace the first resolution." })).toThrow(/already resolved/i);
  });
});

