import { afterEach, describe, expect, it } from "vitest";
import type Database from "better-sqlite3";
import { openDatabase } from "@/lib/db";
import { seedDatabase, DEMO_SUITE_ID } from "@/lib/seed";
import { dashboardMetrics } from "@/lib/metrics";
import { runEvaluation } from "@/lib/evaluations";

const databases: Database.Database[] = [];
const setup = () => { const db = openDatabase(":memory:"); databases.push(db); seedDatabase(db); return db; };
afterEach(() => databases.splice(0).forEach((db) => db.close()));

describe("evidence-derived dashboard metrics", () => {
  it("marks fleet coverage unknown without an independent expected population", async () => {
    const db = setup();
    await runEvaluation(DEMO_SUITE_ID, { db });
    const metrics = dashboardMetrics(db);
    expect(metrics.coverage.value).toBe("unknown");
    expect(metrics.evaluationPassRate).toMatchObject({ numerator: 3, denominator: 3, value: 100 });
    expect(metrics.integrity.value).toBe("verified");
  });
});

