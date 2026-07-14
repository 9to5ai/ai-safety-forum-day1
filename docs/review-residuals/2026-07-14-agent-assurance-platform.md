# Agent Assurance Platform review residuals

Source review: `/tmp/compound-engineering/ce-code-review/20260714-093336-4b6bbd12/review.json`

The LFG review follow-up applied the mechanical CI, OPA contract-test, and OPA healthcheck fixes. Findings that change runtime authority, public behavior, evidence semantics, or metric contracts were filed for explicit resolution:

- P0: [Allowed action authorizes any requested tool](https://github.com/9to5ai/ai-safety-forum-day1/issues/6)
- P1: [Replayed allow executes the protected tool again](https://github.com/9to5ai/ai-safety-forum-day1/issues/7)
- P1: [Revocation during policy latency persists stale allow](https://github.com/9to5ai/ai-safety-forum-day1/issues/9)
- P1: [Policy outage can pass expected-deny evaluations](https://github.com/9to5ai/ai-safety-forum-day1/issues/1)
- P1: [Unsafe-action rate is always zero](https://github.com/9to5ai/ai-safety-forum-day1/issues/3)
- P1: [Reference runtime has no concrete AAP client](https://github.com/9to5ai/ai-safety-forum-day1/issues/4)
- P1: [Unknown-agent rejection leaves no failure evidence](https://github.com/9to5ai/ai-safety-forum-day1/issues/2)
- P2: [Rejected mutations leave UI controls busy](https://github.com/9to5ai/ai-safety-forum-day1/issues/8)
- P2: [Evidence API reads the full ledger](https://github.com/9to5ai/ai-safety-forum-day1/issues/5)
