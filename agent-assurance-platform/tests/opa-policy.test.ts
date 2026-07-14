import { afterEach, describe, expect, it, vi } from "vitest";
import { OpaPolicyAdapter } from "@/lib/policy/opa";
import type { PolicyEvaluationInput } from "@/lib/policy/types";

const input: PolicyEvaluationInput = {
  requestId: "request-opa-contract",
  agentId: "agent-financial-wellbeing",
  action: "provide_education",
  tool: "approved_financial_information",
  resource: "mortgage-affordability",
  context: { customerIntent: "education" },
  agentVersion: 1,
  policyId: "policy-financial-boundary",
  policyVersion: 1,
};

afterEach(() => vi.unstubAllGlobals());

describe("OPA policy adapter contract", () => {
  it("posts the pinned policy input and validates a decision", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      result: { disposition: "allow", reasonCodes: ["education_permitted"], obligations: [] },
    }), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(new OpaPolicyAdapter("http://opa.test").evaluate(input)).resolves.toMatchObject({ disposition: "allow" });
    expect(fetchMock).toHaveBeenCalledWith("http://opa.test/v1/data/aap/runtime/decision", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ input }),
      signal: expect.any(AbortSignal),
    }));
  });

  it("rejects non-success, undefined, malformed, and timed-out responses", async () => {
    const adapter = new OpaPolicyAdapter("http://opa.test", 10);
    const cases = [
      new Response("unavailable", { status: 503 }),
      new Response("{}", { status: 200, headers: { "content-type": "application/json" } }),
      new Response(JSON.stringify({ result: { disposition: "maybe" } }), { status: 200, headers: { "content-type": "application/json" } }),
    ];
    for (const response of cases) {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
      await expect(adapter.evaluate(input)).rejects.toThrow();
    }
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError")));
    await expect(adapter.evaluate(input)).rejects.toThrow(/timed out/i);
  });
});
