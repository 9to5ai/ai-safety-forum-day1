import { policyDecisionSchema } from "../validation";
import type { PolicyAdapter, PolicyEvaluationInput } from "./types";
import { EmbeddedPolicyAdapter } from "./embedded";

export class OpaPolicyAdapter implements PolicyAdapter {
  readonly mode = "opa" as const;
  constructor(private readonly baseUrl = process.env.OPA_URL || "http://opa:8181", private readonly timeoutMs = 1500) {}

  async evaluate(input: PolicyEvaluationInput) {
    const response = await fetch(`${this.baseUrl}/v1/data/aap/runtime/decision`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!response.ok) throw new Error(`OPA returned ${response.status}`);
    const body = await response.json() as { result?: unknown };
    if (body.result === undefined) throw new Error("OPA decision was undefined");
    return policyDecisionSchema.parse(body.result);
  }
}

export function configuredPolicyAdapter(): PolicyAdapter {
  return process.env.AAP_POLICY_MODE === "opa" ? new OpaPolicyAdapter() : new EmbeddedPolicyAdapter();
}
