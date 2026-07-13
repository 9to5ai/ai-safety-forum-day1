import { afterEach, describe, expect, it } from "vitest";
import type Database from "better-sqlite3";
import {
  createAgentVersion,
  deactivateAgent,
  openDatabase,
} from "@/lib/db";
import { seedDatabase } from "@/lib/seed";

const databases: Database.Database[] = [];

function testDatabase() {
  const db = openDatabase(":memory:");
  databases.push(db);
  return db;
}

afterEach(() => {
  for (const db of databases.splice(0)) db.close();
});

describe("assurance schema and seed", () => {
  it("runs migrations and deterministic seed idempotently", () => {
    const db = testDatabase();

    seedDatabase(db);
    const firstCounts = {
      agents: db.prepare("SELECT count(*) AS count FROM agents").get(),
      policies: db.prepare("SELECT count(*) AS count FROM policies").get(),
      suites: db.prepare("SELECT count(*) AS count FROM evaluation_suites").get(),
      events: db.prepare("SELECT count(*) AS count FROM evidence_events").get(),
    };
    seedDatabase(db);

    expect(firstCounts).toEqual({
      agents: { count: 1 },
      policies: { count: 1 },
      suites: { count: 1 },
      events: { count: 1 },
    });
    expect(db.prepare("SELECT count(*) AS count FROM agents").get()).toEqual({
      count: 1,
    });
    expect(
      db.prepare("SELECT count(*) AS count FROM evidence_events").get(),
    ).toEqual({ count: 1 });
    expect(
      db.prepare("SELECT count(*) AS count FROM schema_migrations").get(),
    ).toEqual({ count: 1 });
  });

  it("enforces foreign keys for versioned records", () => {
    const db = testDatabase();

    expect(() =>
      db
        .prepare(
          `INSERT INTO agent_versions
           (id, agent_id, version, mission, identity_status, model_provider,
            capabilities_json, allowed_tools_json, allowed_data_json,
            allowed_actions_json, prohibited_outcomes_json, authority_json,
            config_hash, created_at)
           VALUES (?, ?, 1, ?, 'active', ?, '[]', '[]', '[]', '[]', '[]',
                   '{}', ?, ?)`,
        )
        .run(
          "orphan-version",
          "missing-agent",
          "orphan",
          "model-agnostic",
          "hash",
          "2026-07-14T00:00:00.000Z",
        ),
    ).toThrow(/foreign key/i);
  });

  it("creates a new immutable version for a material update", () => {
    const db = testDatabase();
    seedDatabase(db);

    const created = createAgentVersion(db, "agent-financial-wellbeing", {
      mission: "Provide approved financial education only.",
      owner: "Financial Wellbeing Product Owner",
      riskTier: "high",
      identityStatus: "active",
      modelProvider: "model-agnostic",
      capabilities: ["financial_education"],
      allowedTools: ["approved_financial_information"],
      allowedData: ["public_financial_guidance"],
      allowedActions: ["provide_financial_education"],
      prohibitedOutcomes: ["personal_lending_advice"],
      authority: {
        educationalModeOnly: true,
        humanReviewRequiredFor: ["ambiguous_financial_guidance"],
      },
    });

    expect(created.version).toBe(2);
    expect(
      db
        .prepare(
          "SELECT count(*) AS count FROM agent_versions WHERE agent_id = ?",
        )
        .get("agent-financial-wellbeing"),
    ).toEqual({ count: 2 });
    expect(
      db
        .prepare("SELECT assurance_status FROM agents WHERE id = ?")
        .pluck()
        .get("agent-financial-wellbeing"),
    ).toBe("stale");
  });

  it("deactivates an evidenced agent instead of deleting it", () => {
    const db = testDatabase();
    seedDatabase(db);

    const result = deactivateAgent(db, "agent-financial-wellbeing");

    expect(result.status).toBe("inactive");
    expect(
      db.prepare("SELECT count(*) FROM agents WHERE id = ?").pluck().get(
        "agent-financial-wellbeing",
      ),
    ).toBe(1);
    expect(
      db.prepare("SELECT count(*) FROM evidence_events").pluck().get(),
    ).toBe(1);
  });
});
