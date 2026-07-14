import { describe, expect, it, vi } from "vitest";
import { runGovernedAction } from "@/lib/runtime-client";

const input = { requestId: "runtime-1", agentId: "agent", action: "act", tool: "tool", resource: "resource", context: {} };

describe("reference runtime", () => {
  it("never reaches the protected tool for non-allowing decisions", async () => {
    const tool = vi.fn();
    await runGovernedAction(input, async () => ({ disposition: "deny", obligations: [], reasonCodes: ["denied"] }), tool);
    await runGovernedAction({ ...input, requestId: "runtime-2" }, async () => ({ disposition: "escalate", obligations: [], reasonCodes: ["review"] }), tool);
    expect(tool).not.toHaveBeenCalled();
  });

  it("invokes the simulator only after allow", async () => {
    const tool = vi.fn().mockResolvedValue({ ok: true });
    const result = await runGovernedAction(input, async () => ({ disposition: "allow", obligations: ["cite_approved_source"], reasonCodes: ["education_allowed"] }), tool);
    expect(tool).toHaveBeenCalledOnce();
    expect(result.executed).toBe(true);
  });
});

