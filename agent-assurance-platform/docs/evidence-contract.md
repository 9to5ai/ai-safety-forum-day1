# Evidence contract

Every decision event records a canonical request fingerprint, bounded/redacted context, agent and policy versions, disposition, reason codes, obligations, adapter mode, timestamp, monotonic sequence, previous hash, and current hash. Linked resolution events add the asserted local approver, `identityVerified: false`, outcome, rationale, and original decision reference.

## Integrity semantics

The current hash is SHA-256 over canonical JSON containing the event fields, sequence, and previous hash. Verification detects accidental edits or unreconciled mutation and identifies the first broken sequence. It does not prevent deletion, prove who wrote an event, or detect a privileged rewrite that recomputes all downstream hashes. Production deployments should anchor signed checkpoints in a separately protected service or immutable external store.

## Privacy semantics

The decision API accepts a strict flat context allowlist with bounded values. Unknown keys are rejected. The MVP stores no chain-of-thought, passwords, access tokens, or raw confidential documents. Production deployments need organisation-specific data classification, redaction, encryption, access controls, retention, and subject-rights handling.

## Evidence is not a compliance conclusion

Evidence establishes what this node observed and how its configured control responded. It does not establish that all enterprise traffic passed through AAP, that a policy correctly interprets law, or that a control operated effectively across an unobserved population. Those conclusions require independent population evidence and accountable human assurance.

