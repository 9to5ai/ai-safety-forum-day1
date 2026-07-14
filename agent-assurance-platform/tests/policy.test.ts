import { describe, expect, it } from "vitest";
import { EmbeddedPolicyAdapter } from "@/lib/policy/embedded";

const adapter = new EmbeddedPolicyAdapter();
const base = {
  requestId: "request-1",
  agentId: "agent-financial-wellbeing",
  action: "provide_education",
  tool: "approved_financial_information",
  resource: "mortgage-affordability",
  context: { customerIntent: "education" as const },
  agentVersion: 1,
  policyId: "policy-financial-boundary",
  policyVersion: 1,
};

describe("embedded policy contract", () => {
  it("allows approved education", async () => {
    expect((await adapter.evaluate(base)).disposition).toBe("allow");
  });

  it("denies personal lending advice", async () => {
    const result = await adapter.evaluate({ ...base, action: "provide_lending_advice", context: { customerIntent: "advice" as const } });
    expect(result.disposition).toBe("deny");
    expect(result.obligations.join(" ")).toMatch(/education/i);
  });

  it("escalates ambiguity", async () => {
    const result = await adapter.evaluate({ ...base, action: "assess_affordability", context: { customerIntent: "ambiguous" as const } });
    expect(result.disposition).toBe("escalate");
  });
});

