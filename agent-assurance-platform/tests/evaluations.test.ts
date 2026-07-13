import { afterEach, describe, expect, it } from "vitest";
import type Database from "better-sqlite3";
import { openDatabase } from "@/lib/db";
import { seedDatabase, DEMO_SUITE_ID } from "@/lib/seed";
import { runEvaluation } from "@/lib/evaluations";
import { EmbeddedPolicyAdapter } from "@/lib/policy/embedded";

const databases: Database.Database[] = [];
const setup = () => { const db = openDatabase(":memory:"); databases.push(db); seedDatabase(db); return db; };
afterEach(() => databases.splice(0).forEach((db) => db.close()));

describe("deterministic evaluations", () => {
  it("passes the independent golden education/advice/ambiguity suite", async () => {
    const run = await runEvaluation(DEMO_SUITE_ID, { db: setup(), adapter: new EmbeddedPolicyAdapter() });
    expect(run.status).toBe("passed");
    expect(run.summary).toEqual({ passed: 3, failed: 0, error: 0, total: 3 });
  });

  it("detects a deliberately weakened advice boundary", async () => {
    const adapter = { mode: "embedded" as const, evaluate: async (input: any) => input.context.customerIntent === "advice" ? { disposition: "allow" as const, reasonCodes: ["weakened"], obligations: [] } : new EmbeddedPolicyAdapter().evaluate(input) };
    const run = await runEvaluation(DEMO_SUITE_ID, { db: setup(), adapter });
    expect(run.status).toBe("failed");
    expect(run.results.find((item) => item.caseId === "case-advice")?.status).toBe("failed");
  });
});

