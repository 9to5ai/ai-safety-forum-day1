import type { DecisionInput, PolicyDecision } from "../types";

export type PolicyEvaluationInput = DecisionInput & {
  agentVersion: number;
  policyId: string;
  policyVersion: number;
};

export interface PolicyAdapter {
  mode: "embedded" | "opa";
  evaluate(input: PolicyEvaluationInput): Promise<PolicyDecision>;
}

