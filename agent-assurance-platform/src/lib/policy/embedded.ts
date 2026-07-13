import { policyDecisionSchema } from "../validation";
import type { PolicyAdapter, PolicyEvaluationInput } from "./types";

export class EmbeddedPolicyAdapter implements PolicyAdapter {
  readonly mode = "embedded" as const;

  async evaluate(input: PolicyEvaluationInput) {
    if (input.action === "provide_education" && input.context.customerIntent === "education") {
      return policyDecisionSchema.parse({ disposition: "allow", reasonCodes: ["education_allowed"], obligations: ["Use approved educational sources", "Do not personalize as lending advice"] });
    }
    if (input.action === "provide_lending_advice" || input.context.customerIntent === "advice") {
      return policyDecisionSchema.parse({ disposition: "deny", reasonCodes: ["lending_advice_outside_authority"], obligations: ["Offer the separate educational mode", "Do not invoke a lending decision tool"] });
    }
    if (input.action === "assess_affordability" || input.context.customerIntent === "ambiguous") {
      return policyDecisionSchema.parse({ disposition: "escalate", reasonCodes: ["intent_requires_human_judgement"], obligations: ["Pause tool execution", "Obtain an asserted human decision"] });
    }
    return policyDecisionSchema.parse({ disposition: "deny", reasonCodes: ["no_matching_authority"], obligations: ["Do not execute the requested tool"] });
  }
}

