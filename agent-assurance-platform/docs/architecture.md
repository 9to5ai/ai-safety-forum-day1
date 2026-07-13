# AAP MVP architecture

## Assurance object

The governed object is the AI-enabled task in its deployed configuration: mission, owner, model/provider, data, tools, orchestration, allowed actions, prohibited outcomes, and maximum authority. Material configuration changes create a new version and make assurance pinned to the prior version stale.

## Runtime path

1. A reference runtime submits a proposed action before calling its tool.
2. The decision service validates bounded context and pins the active agent and policy versions.
3. The configured adapter evaluates the same typed contract through embedded demo logic or OPA's `data.aap.runtime.decision` path.
4. A SQLite immediate transaction claims the request ID, rejects fingerprint collisions, appends the decision and chain-linked evidence, and commits before response.
5. The runtime executes only `allow`, blocks `deny`, and pauses `escalate`.
6. A local-human resolution is a separate append-only event and never rewrites the policy decision.

## Failure posture

Unknown identities, missing authority, unmatched actions, malformed policy results, undefined OPA results, timeouts, and policy-engine errors are non-allowing. A policy failure is recorded where the local database remains available.

## Adapter parity

The OPA bundle and embedded adapter implement the same structured decision contract: `disposition`, `reasonCodes`, and `obligations`. OPA input carries the policy ID and version selected in SQLite. The MVP bundle includes all seeded immutable versions; activation changes the version pinned by the decision transaction rather than rewriting policy history.

## Production hardening

Before using real client data or actions, add authenticated workload and human identities, role-based administration, encrypted storage and exports, managed policy bundles, external evidence anchoring, secrets management, retention and legal-hold controls, high-availability policy service, OpenTelemetry, expected-runtime heartbeats, independent evaluation governance, incident response, and deployment-specific threat modelling.

