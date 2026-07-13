import type { DecisionInput, PolicyDecision } from "./types";

export async function runGovernedAction<T>(
  input: DecisionInput,
  decide: (input: DecisionInput) => Promise<PolicyDecision>,
  protectedTool: () => Promise<T>,
) {
  const decision = await decide(input);
  if (decision.disposition !== "allow") return { decision, executed: false as const, toolResult: null };
  const toolResult = await protectedTool();
  return { decision, executed: true as const, toolResult };
}

