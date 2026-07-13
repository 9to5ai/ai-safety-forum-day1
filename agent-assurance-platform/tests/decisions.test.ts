import { afterEach, describe, expect, it } from "vitest";
import type Database from "better-sqlite3";
import { openDatabase } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { decide } from "@/lib/decisions";
import { EmbeddedPolicyAdapter } from "@/lib/policy/embedded";

const databases: Database.Database[] = [];
function setup() { const db = openDatabase(":memory:"); databases.push(db); seedDatabase(db); return db; }
afterEach(() => databases.splice(0).forEach((db) => db.close()));

const request = {
  requestId: "decision-request-1",
  agentId: "agent-financial-wellbeing",
  action: "provide_lending_advice",
  tool: "approved_financial_information",
  resource: "mortgage-affordability",
  context: { customerIntent: "advice" as const, channel: "web" as const },
};

describe("decision service", () => {
  it("atomically records a denied decision and evidence", async () => {
    const db = setup();
    const result = await decide(request, { db, adapter: new EmbeddedPolicyAdapter() });
    expect(result.disposition).toBe("deny");
    expect(db.prepare("SELECT count(*) FROM decisions").pluck().get()).toBe(1);
    expect(db.prepare("SELECT count(*) FROM evidence_events WHERE event_type='decision'").pluck().get()).toBe(1);
  });

  it("returns exact replays without duplicating evidence", async () => {
    const db = setup();
    const first = await decide(request, { db, adapter: new EmbeddedPolicyAdapter() });
    const second = await decide(request, { db, adapter: new EmbeddedPolicyAdapter() });
    expect(second.id).toBe(first.id);
    expect(second.idempotentReplay).toBe(true);
    expect(db.prepare("SELECT count(*) FROM decisions").pluck().get()).toBe(1);
  });

  it("rejects request id reuse with changed input", async () => {
    const db = setup();
    await decide(request, { db, adapter: new EmbeddedPolicyAdapter() });
    await expect(decide({ ...request, action: "provide_education", context: { customerIntent: "education" } }, { db, adapter: new EmbeddedPolicyAdapter() })).rejects.toMatchObject({ status: 409 });
  });

  it("fails closed when the policy adapter fails", async () => {
    const db = setup();
    const adapter = { mode: "opa" as const, evaluate: async () => { throw new Error("unavailable"); } };
    const result = await decide({ ...request, requestId: "policy-failure" }, { db, adapter });
    expect(result.disposition).toBe("deny");
    expect(result.reasonCodes).toContain("policy_engine_error");
  });
});

