import type { z } from "zod";
import type { agentConfigurationSchema, decisionInputSchema, policyDecisionSchema } from "./validation";

export type AgentConfiguration = z.infer<typeof agentConfigurationSchema>;
export type DecisionInput = z.infer<typeof decisionInputSchema>;
export type PolicyDecision = z.infer<typeof policyDecisionSchema>;
export type Disposition = PolicyDecision["disposition"];
export type RiskTier = AgentConfiguration["riskTier"];

export interface AgentRecord {
  id: string;
  name: string;
  status: "active" | "inactive";
  assuranceStatus: "current" | "stale" | "unassessed";
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
  configuration: AgentConfiguration;
}

export interface DecisionResult extends PolicyDecision {
  id: string;
  requestId: string;
  agentId: string;
  agentVersion: number;
  policyId: string;
  policyVersion: number;
  evidenceId: string;
  adapterMode: "embedded" | "opa";
  idempotentReplay: boolean;
  createdAt: string;
}

export interface EvidenceEvent {
  id: string;
  sequence: number;
  eventType: "seed" | "decision" | "resolution" | "policy_error" | "evaluation";
  decisionId: string | null;
  agentId: string | null;
  agentVersion: number | null;
  policyId: string | null;
  policyVersion: number | null;
  payload: Record<string, unknown>;
  previousHash: string | null;
  hash: string;
  createdAt: string;
}
