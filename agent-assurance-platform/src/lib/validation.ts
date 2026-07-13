import { z } from "zod";

const slug = z.string().min(1).max(80).regex(/^[a-z0-9][a-z0-9_-]*$/i);
const shortText = z.string().trim().min(1).max(240);

export const agentConfigurationSchema = z.object({
  mission: z.string().trim().min(10).max(500),
  owner: shortText,
  riskTier: z.enum(["low", "medium", "high", "critical"]),
  identityStatus: z.enum(["active", "inactive", "expired"]),
  modelProvider: shortText,
  capabilities: z.array(slug).max(30),
  allowedTools: z.array(slug).max(30),
  allowedData: z.array(slug).max(30),
  allowedActions: z.array(slug).max(30),
  prohibitedOutcomes: z.array(slug).max(30),
  authority: z.record(z.string(), z.unknown()),
});

export const agentCreateSchema = z.object({
  id: slug,
  name: shortText,
  configuration: agentConfigurationSchema,
});

export const decisionInputSchema = z.object({
  requestId: slug.max(120),
  agentId: slug,
  action: slug,
  tool: slug,
  resource: shortText,
  context: z
    .object({
      customerIntent: z.enum(["education", "advice", "ambiguous"]).optional(),
      channel: z.enum(["web", "assisted", "batch"]).optional(),
      customerVerified: z.boolean().optional(),
      dataClassification: z.enum(["public", "internal"]).optional(),
    })
    .strict(),
});

export const policyDecisionSchema = z.object({
  disposition: z.enum(["allow", "deny", "escalate"]),
  reasonCodes: z.array(slug).min(1).max(10),
  obligations: z.array(shortText).max(10),
});

export const resolutionSchema = z.object({
  assertedApproverName: shortText,
  outcome: z.enum(["approved", "rejected"]),
  rationale: z.string().trim().min(10).max(1000),
});

