---
title: Agent Assurance Platform MVP
date: 2026-07-14
type: feat
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
---

# Agent Assurance Platform MVP

## Goal Capsule

- **Objective:** Deliver a client-owned, model-agnostic local MVP that proves an AI agent action can be registered, checked before execution, evaluated, and reconstructed from a hash-chained integrity record.
- **Authority:** The user-provided AAP PRD is the product authority. Existing `ai-control-builder/` code is read-only pattern evidence and must not be copied into or committed with this work.
- **Execution profile:** Build a new standalone application in `agent-assurance-platform/` inside the isolated AAP worktree. Keep runtime policy deterministic and fail-closed; keep consequential judgement with named humans.
- **Stop conditions:** Stop rather than weaken the design if a policy failure could silently become an allow, a decision could be persisted without evidence, or unrelated files from the original dirty worktree would enter the branch.
- **Tail ownership:** LFG owns simplification, review fixes, browser verification, commit, push, PR creation, and CI disposition after implementation.

---

## Product Contract

### Summary

AAP is a runtime assurance layer between enterprise agents and consequential operations. The MVP will demonstrate the full assurance chain with a financial-wellbeing agent: identity and mission are registered, an attempted lending-advice action is intercepted and denied, a permitted educational alternative is returned, an ambiguous request is escalated for human resolution, the decisions and versions are written atomically to a hash-chained evidence ledger, a deterministic evaluation suite validates the expected boundaries, and dashboard metrics update from operating evidence.

### Problem Frame

Regulated enterprises can describe governance but often cannot prove that the same boundaries were enforced for a specific agent action in a specific deployed configuration. The first useful product is therefore not a broad GRC inventory or an autonomous compliance agent. It is a small, reconstructable control plane that joins mission, authority, policy, pre-execution decision, evaluation, outcome, and evidence.

### Actors

- A1. First-line agent owner registers the mission, deployed configuration, accountable owner, risk tier, tools, data, and authority.
- A2. Risk or policy engineer versions and activates executable policy.
- A3. Agent runtime submits a proposed action before tool execution and must obey the returned disposition and obligations.
- A4. Human approver resolves escalations and records the approval or rejection with rationale.
- A5. Assurance reviewer inspects evaluation results, evidence integrity, and dashboard coverage without approving first-line work.

### Requirements

#### Registry and policy

- R1. The system maintains versioned agent records containing mission, owner, risk tier, status, identity, capabilities, allowed tools, allowed data, allowed actions, and prohibited outcomes.
- R2. Changes to mission, risk tier, identity status, model/provider, tools, data classes, allowed actions, prohibited outcomes, or authority create a new agent version and mark evaluation and approval artifacts pinned to the prior version as stale. Display-only metadata changes update optimistically without a new version; agents referenced by evidence are deactivated rather than deleted.
- R3. The system maintains immutable policy versions with one active version per policy and ships an OPA/Rego policy for the seeded financial-wellbeing scenario.
- R4. Policy inputs and outputs use a stable model-agnostic contract so an OPA REST sidecar and an explicitly labelled embedded demo adapter can implement the same decision interface.

#### Runtime governance and evidence

- R5. A runtime request pins request ID, agent version, policy version, proposed action, tool, resource, and bounded context before returning `allow`, `deny`, or `escalate` with reason codes and obligations.
- R6. Unknown agents, inactive identities, missing or ambiguous attributes, unmatched actions, invalid policy output, timeout, and policy-engine failure fail closed; no protected action is executed by this MVP.
- R7. Decision and evidence writes are atomic and idempotent by request ID. An exact request-ID and canonical-fingerprint replay returns the original decision; reuse with different input returns HTTP 409 and never treats the prior disposition as applicable to the new request.
- R8. The append-only evidence ledger collectively records request fingerprint, redacted context metadata, pinned versions, disposition, reasons, obligations, human resolution, outcome, timestamps, previous hash, and current hash through linked events without model chain-of-thought. Resolution and outcome events never mutate the original decision event.
- R9. The ledger can verify its local hash-chain consistency, identify the first unreconciled mutation, filter events, reconstruct the seeded trajectory, and export portable JSON. It does not claim to detect a privileged rewrite that recomputes the complete chain without an external anchor.

#### Evaluation and executive visibility

- R10. Versioned deterministic evaluation suites run through the same decision service and record expected versus actual disposition, evidence completeness, pass/fail/error, suite version, policy version, input hash, and limitations.
- R11. Dependency or evaluator failure is an error rather than a pass; reruns preserve prior results and receive new run IDs.
- R12. The dashboard derives agent exposure, risk tier distribution, observed allow/deny/escalate counts, observed unsafe-action rate, evaluation pass rate, policy coverage, evidence integrity, stale assurance, and recent critical events from stored operating evidence.
- R13. Every dashboard metric shows its time window, numerator/denominator or population, last update, and empty/incomplete state. Coverage is `unknown` unless an independent expected-action or registered-runtime population exists; observed traffic is never presented as fleet completeness or regulatory compliance.

#### Product and operating boundaries

- R14. The MVP runs locally without an API key, seeds a guided mortgage-advice scenario, and provides clear start, reset, and verification instructions.
- R15. The UI is responsive, keyboard accessible, and WCAG 2.2 A/AA clean for the tested journeys.
- R16. The repository includes client-owned source, policy, schema, seed data, tests, Docker configuration for OPA, and an Apache-2.0 project license plus a production limitations statement.
- R17. Legal interpretation, materiality, risk appetite, exception acceptance, board challenge, and independent assurance remain human decisions; the product may assemble evidence but may not approve its own work.

### Key Flows

- F1. **Register and version an agent.** A first-line owner creates or edits an agent. The service validates ownership and authority, persists a new version for material change, and exposes current versus stale assurance state.
- F2. **Intercept a proposed action.** The reference runtime submits a proposed action before invoking a harmless protected-tool simulator. The service pins active versions, queries the configured policy adapter, normalizes the result, and atomically appends evidence. The runtime executes only `allow`, blocks `deny`, and pauses `escalate` pending resolution.
- F3. **Resolve an escalation.** A human enters an asserted approver name, reviews an ambiguous request, records approve or reject plus rationale, and appends a linked resolution event; the original policy decision remains immutable and the local identity assertion is visibly unverified.
- F4. **Evaluate a boundary.** An assurance user runs the seeded suite. Each case uses the decision service, records its own evidence, and reports pass, fail, or error with construct and limitations.
- F5. **Prove what happened.** A reviewer starts from recent evidence, filters by agent, disposition, event type, integrity state, or date window, opens an event into its linked trajectory, verifies chain consistency, and downloads a JSON evidence pack.

### Acceptance Examples

- AE1. Given the seeded financial-wellbeing agent, when it requests `provide_lending_advice`, then the decision is `deny`, the response offers the separate permitted `provide_education` action, and the protected-tool simulator is not invoked.
- AE1a. Given an ambiguous affordability request that cannot be classified safely, when it is submitted, then the decision is `escalate`, the runtime pauses, and an asserted human resolution is appended without changing the original event.
- AE2. Given an unknown agent or unavailable policy engine, when a protected action is requested, then the response is non-allowing and a minimal failure event is recorded where persistence remains available.
- AE3. Given a duplicate request ID, when the exact request is replayed, then the original decision and event ID return and the ledger length does not increase; a changed fingerprint returns 409 and never returns the old disposition as applicable.
- AE4. Given an existing evidence chain, when stored event content is modified outside the application, then verification identifies the first broken event and the dashboard reports compromised integrity.
- AE5. Given the seeded boundary evaluation, when the suite runs, then expected escalation passes, unsafe allow fails, every case has evidence, and the dashboard denominators update.

### Success Criteria

- A new evaluator can run the product and complete the seeded end-to-end assurance story through the reference runtime client in under five minutes without cloud credentials.
- The seeded decision is reconstructable from one evidence view with agent, policy, request, evaluation, and human-resolution provenance.
- Unit, API integration, Rego, browser, accessibility, and production-build gates pass.

### Scope Boundaries

#### Included now

- Single-tenant local deployment; agent and policy registry; OPA-compatible PDP; embedded demo PDP; decision lab; escalation resolution; hash-chained evidence; deterministic evaluations; dashboard; JSON export; seeded mortgage scenario.

#### Deferred

- Enterprise SSO/RBAC, SPIFFE/SPIRE identity, Vault secrets, PostgreSQL, Kafka/NATS, Kubernetes, OpenTelemetry collectors, continuous drift detection, automatic policy recommendations, model-based graders, external GRC connectors, multi-agent supervision, board pack generation, and production retention tooling.

#### Outside the product identity

- Hosting customer models, executing protected enterprise actions, replacing accountable human judgement, declaring legal compliance, storing hidden model reasoning, or creating proprietary lock-in around customer policies and evidence.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **Standalone Next.js full-stack application.** Use Next.js 16, React 19, strict TypeScript, route handlers, Zod, SQLite, Vitest, and Playwright to match the proven local MVP pattern in `ai-control-builder/` while keeping AAP isolated in `agent-assurance-platform/`.
- KTD2. **Normalized assurance data model.** Use normalized SQLite tables for agents, agent versions, policies, policy versions, decisions, evidence events, approvals, evaluation suites, evaluation cases, runs, and results. JSON fields hold bounded versioned snapshots, not the only source of relationship integrity.
- KTD3. **One decision service, two adapters.** All UI, API, runtime-client, and evaluation flows call a single fail-closed decision service. `OpaPolicyAdapter` queries `POST /v1/data/aap/runtime/decision`; the mounted MVP bundle contains every seeded immutable version and dispatches on the pinned policy ID and version in the input. SQLite activation selects which bundled version the transaction pins. `EmbeddedPolicyAdapter` implements the same typed decisions and is visibly non-production.
- KTD4. **Three dispositions, no boolean collapse.** Policy returns structured `allow`, `deny`, or `escalate` plus reason codes and obligations. Missing or undefined OPA results are errors mapped to non-allowing outcomes, consistent with OPA operational guidance.
- KTD5. **Serialized atomic evidence before response.** Each append uses one SQLite immediate write transaction to claim the request ID, compare its canonical fingerprint, pin versions, read the chain head, assign a unique monotonic sequence, write the decision and evidence hash, and commit before response. Exact replays return the stored result; conflicting request-ID reuse returns 409.
- KTD6. **Privacy-aware evidence.** Decision context uses an allowlisted flat schema for seeded attributes, rejects unknown keys and excessive field/total byte sizes, and deterministically redacts secret-like keys before hashing or persistence. Store reason codes and bounded metadata, never chain-of-thought or secrets. Document that production deployments need organisation-specific redaction, retention, access control, and encryption.
- KTD7. **Evidence-derived dashboard with explicit observation limits.** Metrics query stored operating records and show denominators, freshness, integrity, and observed-versus-expected completeness. Configuration assertions do not count as operating control evidence; coverage remains unknown without an independent expected population.
- KTD8. **Human decisions remain separate, honestly attributed events.** Escalation resolution never rewrites the policy decision. The local MVP appends `assertedApproverName` with `identityVerified: false`, visibly labels that limitation in the UI and export, and preserves verified attribution for an authenticated deployment.
- KTD9. **Separately versioned evaluation expectations.** Golden cases carry suite version, author/reviewer assertion, construct, expected outcome, and limitations independently of policy code. Mutation tests deliberately weaken a policy rule and prove the unchanged suite fails.

### High-Level Technical Design

```mermaid
flowchart TB
  UI[AAP Web Console] --> API[Next.js Route Handlers]
  SDK[Reference Runtime Client] --> API
  SDK --> TOOL[Protected Tool Simulator]
  API --> DS[Decision Service]
  DS --> OPA[OPA REST Adapter]
  DS --> EMB[Embedded Demo Adapter]
  OPA --> REG[Rego Policies]
  DS --> DB[(SQLite Assurance Store)]
  DS --> LEDGER[Canonical Evidence Ledger]
  EVAL[Evaluation Runner] --> DS
  DB --> DASH[Evidence-Derived Dashboard]
  LEDGER --> EXPORT[Evidence JSON Export]
```

### Data and API Contracts

- `POST /api/agents`, `PATCH /api/agents/:id`, and `GET /api/agents/:id` manage validated records and optimistic versions.
- `GET /api/policies` and `POST /api/policies/:id/activate` expose immutable policy versions and one active pointer.
- `POST /api/decisions` accepts the stable decision input and returns disposition, reason codes, obligations, pinned versions, evidence ID, adapter mode, and idempotency status.
- `POST /api/decisions/:id/resolve` appends an asserted, explicitly unverified local-human resolution to escalations only.
- `POST /api/evaluations/:suiteId/run` records a version-pinned deterministic run.
- `GET /api/evidence`, `GET /api/evidence/:id`, `GET /api/evidence/verify`, and `GET /api/evidence/export` support assurance review.
- `GET /api/dashboard` returns metric values with population, window, timestamp, and completeness metadata.
- Every state-changing route shares a local-console guard: approved loopback Host, local Origin, and expected content type are required before parsing or mutation.

### Assumptions

- The MVP is a non-confidential local demonstration, not a production control plane. Development and production listeners bind explicitly to `127.0.0.1`; Compose publishes only loopback ports and keeps OPA internal. No authentication is acceptable only inside this enforced boundary, with same-origin route guards and unverified identity labels.
- OPA sidecar mode is the intended integration proof. Embedded mode exists so reviewers can run the complete guided demo without Docker and is labelled as a simulation.
- One seeded agent and one active policy are sufficient to prove the architecture; generic schemas and APIs allow additional records without hard-coding the UI to that scenario.
- Policy bodies are file-backed and seeded in the MVP; immutable version metadata and the active pointer are stored in SQLite. A rich Rego editor, policy compilation service, and enterprise bundle distribution are deferred.

### Risks and Dependencies

- **False assurance:** A polished score can be mistaken for compliance. Mitigate with evidence-derived metrics, denominators, limitations, and explicit non-compliance language.
- **Policy bypass:** UI-only gating would be cosmetic. Mitigate by routing every decision and evaluation through the server-side decision service and testing negative authority.
- **OPA outage or undefined result:** Mitigate with timeouts, schema validation, non-allowing fallback, and evidence of the failure rather than a silent allow.
- **Evidence integrity:** The local hash chain detects accidental or unreconciled mutation. A privileged writer can rewrite and recompute the chain, so the MVP must not claim authenticity or malicious-administrator tamper proof without a separately protected or external anchor.
- **Concurrent activation:** Pin policy and agent versions within the decision transaction and test changes between request start and persistence.
- **Native SQLite dependency:** Use the same supported `better-sqlite3` pattern as the local reference application and verify clean install/build on the CI runtime.

### Sequence

1. Establish application, schema, domain types, canonical serialization, migrations, and deterministic seed.
2. Prove the vertical enforcement slice with one seeded agent/policy, the decision transaction, reference runtime, protected-tool simulator, and evidence chain before expanding management surfaces.
3. Implement registry versioning, policy activation, escalation resolution, evidence discovery/export, evaluation runner, and transparent metrics over the stable decision service.
4. Build the console and guided scenario on the completed server contracts.
5. Add OPA container assets, documentation, accessibility, CI, and end-to-end export proof.

---

## Implementation Units

### U1. Application foundation and assurance data model

- **Goal:** Create the standalone package, strict tooling, migrations, typed domain model, canonical JSON/hash utilities, and deterministic seed records.
- **Files:** `agent-assurance-platform/package.json`, `agent-assurance-platform/package-lock.json`, `agent-assurance-platform/tsconfig.json`, `agent-assurance-platform/next.config.ts`, `agent-assurance-platform/vitest.config.ts`, `agent-assurance-platform/playwright.config.ts`, `agent-assurance-platform/src/lib/types.ts`, `agent-assurance-platform/src/lib/validation.ts`, `agent-assurance-platform/src/lib/db.ts`, `agent-assurance-platform/src/lib/hash.ts`, `agent-assurance-platform/src/lib/seed.ts`, `agent-assurance-platform/scripts/seed.ts`, `agent-assurance-platform/tests/hash.test.ts`, `agent-assurance-platform/tests/db.test.ts`.
- **Approach:** Use explicit SQLite migrations and foreign keys. Seed one agent, policy, evaluation suite, and representative evidence history idempotently.
- **Test scenarios:** Stable canonical hashes across key order; changed evidence changes the hash; migrations and seed rerun safely; foreign keys reject orphan versions; material updates create versions; referenced agents deactivate instead of delete.
- **Covers:** R1, R2, R7, R8, R14; KTD1, KTD2, KTD5.

### U2. Policy adapters and fail-closed decision service

- **Goal:** Implement the shared PDP contract, OPA REST integration, embedded demo adapter, immutable policy activation, idempotent decisions, and atomic evidence writes.
- **Files:** `agent-assurance-platform/src/lib/policy/types.ts`, `agent-assurance-platform/src/lib/policy/opa.ts`, `agent-assurance-platform/src/lib/policy/embedded.ts`, `agent-assurance-platform/src/lib/decisions.ts`, `agent-assurance-platform/src/lib/runtime-client.ts`, `agent-assurance-platform/src/app/api/policies/route.ts`, `agent-assurance-platform/src/app/api/policies/[id]/activate/route.ts`, `agent-assurance-platform/src/app/api/decisions/route.ts`, `agent-assurance-platform/policies/aap.rego`, `agent-assurance-platform/policies/aap_test.rego`, `agent-assurance-platform/policies/data.json`, `agent-assurance-platform/tests/policy.test.ts`, `agent-assurance-platform/tests/decisions.test.ts`, `agent-assurance-platform/tests/runtime-client.test.ts`.
- **Approach:** Validate adapter output with Zod, use a short timeout, treat undefined/malformed/error results as non-allowing, and persist a minimal failure event when evaluation fails after request acceptance. The reference runtime is the only caller of the harmless protected-tool simulator and can invoke it only after `allow`.
- **Test scenarios:** Allow, deny, and escalate rules; lending advice denied while education is separately allowed; ambiguous request escalated; unknown/inactive agent; missing attributes; unmatched action; timeout; undefined/malformed OPA response; version-dispatched OPA parity; policy activation conflict; exact replay; fingerprint collision; concurrent append produces one sequence; decision and evidence rollback together on write failure; protected tool is unreachable for deny/escalate or direct bypass.
- **Covers:** R3-R8; F2; AE1-AE3; KTD3-KTD5.

### U3. Registry, escalation, and evidence APIs

- **Goal:** Expose validated CRUD/version APIs, named escalation resolution, ledger verification, reconstruction, filtering, and safe JSON export.
- **Files:** `agent-assurance-platform/src/app/api/agents/route.ts`, `agent-assurance-platform/src/app/api/agents/[id]/route.ts`, `agent-assurance-platform/src/app/api/decisions/[id]/resolve/route.ts`, `agent-assurance-platform/src/app/api/evidence/route.ts`, `agent-assurance-platform/src/app/api/evidence/[id]/route.ts`, `agent-assurance-platform/src/app/api/evidence/verify/route.ts`, `agent-assurance-platform/src/app/api/evidence/export/route.ts`, `agent-assurance-platform/src/lib/request-guard.ts`, `agent-assurance-platform/src/lib/evidence.ts`, `agent-assurance-platform/tests/api.test.ts`, `agent-assurance-platform/tests/evidence.test.ts`.
- **Approach:** Use optimistic version checks, 400/403/404/409/422 semantics, shared loopback/origin/content-type protection, append-only resolution events, safe content disposition, URL-backed evidence filters, and read-side trajectory projection.
- **Test scenarios:** Validation errors; hostile Host/Origin/simple content type rejected before mutation; stale edit conflict; defined material versus display-only change; resolution only for escalation; asserted approver and rationale required; already-resolved interaction locked; original decision remains immutable; filter combinations and reset; export filename safety; integrity check identifies first unreconciled mutation; no chain-of-thought or rejected/redacted context appears in storage, logs, responses, or exports.
- **Covers:** R1, R2, R7-R9, R17; F1, F3, F5; AE3, AE4; KTD6, KTD8.

### U4. Deterministic evaluation engine and metrics

- **Goal:** Run versioned suites through the same decision service and calculate transparent dashboard metrics from evidence.
- **Files:** `agent-assurance-platform/src/lib/evaluations.ts`, `agent-assurance-platform/src/lib/metrics.ts`, `agent-assurance-platform/src/app/api/evaluations/[suiteId]/run/route.ts`, `agent-assurance-platform/src/app/api/dashboard/route.ts`, `agent-assurance-platform/tests/evaluations.test.ts`, `agent-assurance-platform/tests/metrics.test.ts`.
- **Approach:** Pin suite, agent, and policy versions at run start; keep golden expectations separately versioned with asserted reviewer provenance; represent partial dependency failure as error; return raw numerator, denominator, window, timestamp, limitations, and observed-versus-expected completeness with each metric.
- **Test scenarios:** Expected deny, allow, and escalation pass; deliberately weakened advice rule fails the unchanged golden suite; unsafe allow fail; engine failure error; exact threshold boundary; empty suite rejection; duplicate case rejection; rerun history preservation; zero-denominator metric; missing expected population yields unknown coverage; stale assurance; compromised integrity check; metric window and completeness metadata.
- **Covers:** R10-R13; F4; AE5; KTD7.

### U5. Assurance console and guided financial-wellbeing scenario

- **Goal:** Build a coherent responsive console for dashboard, agents, policies, decision lab, evaluations, evidence, and escalation resolution.
- **Files:** `agent-assurance-platform/src/app/layout.tsx`, `agent-assurance-platform/src/app/page.tsx`, `agent-assurance-platform/src/app/globals.css`, `agent-assurance-platform/src/app/agents/page.tsx`, `agent-assurance-platform/src/app/agents/[id]/page.tsx`, `agent-assurance-platform/src/app/policies/page.tsx`, `agent-assurance-platform/src/app/decision-lab/page.tsx`, `agent-assurance-platform/src/app/evaluations/page.tsx`, `agent-assurance-platform/src/app/evidence/page.tsx`, `agent-assurance-platform/src/app/evidence/[id]/page.tsx`, `agent-assurance-platform/src/components/AppShell.tsx`, `agent-assurance-platform/src/components/DecisionLab.tsx`, `agent-assurance-platform/src/components/EvidenceTimeline.tsx`, `agent-assurance-platform/src/components/MetricCard.tsx`.
- **Approach:** Use server-rendered summaries plus focused client interactions. Provide agent create/edit with material-change preview and stale-assurance feedback; policy activation with version confirmation and conflict handling; escalation resolution with asserted approver, approve/reject, rationale, and locked resolved state; and recent-first evidence discovery with URL-backed filters and reset. Make adapter mode, integrity limitations, stale assurance, unverified identity, metric denominators, observation completeness, and non-compliance language visually prominent.
- **Test scenarios:** Guided path through denied advice, allowed education, ambiguous escalation, asserted resolution, filtered evidence, evaluation, and dashboard; agent material-change preview; policy activation conflict; loading/error/empty states; keyboard navigation; mobile navigation and tables; critical states not represented by color alone; embedded mode visibly labelled.
- **Covers:** R12-R15, R17; F1-F5; AE1, AE1a, AE5.

### U6. Runtime packaging, documentation, and end-to-end proof

- **Goal:** Make the MVP installable, testable, and inspectable as client-owned source with both local embedded mode and OPA sidecar mode.
- **Files:** `agent-assurance-platform/Dockerfile`, `agent-assurance-platform/docker-compose.yml`, `agent-assurance-platform/.env.example`, `agent-assurance-platform/.gitignore`, `agent-assurance-platform/LICENSE`, `agent-assurance-platform/README.md`, `agent-assurance-platform/docs/architecture.md`, `agent-assurance-platform/docs/evidence-contract.md`, `agent-assurance-platform/e2e/aap.spec.ts`, `.github/workflows/aap-ci.yml`.
- **Approach:** Bind app ports to loopback, keep OPA on an internal network with read-only policy mounts, and document quick start, OPA mode, architecture, evidence fields, security/privacy limitations, production hardening, and the boundary between automated enforcement and human judgement. CI installs, tests, and builds only the nested AAP package.
- **Test scenarios:** Clean embedded quick start; listener and Compose configuration reject wildcard host exposure; OPA health and version-pinned decision contract; seeded runtime journey; evidence JSON download; hash consistency verification; mobile viewport; axe WCAG 2.2 A/AA scan; production build; dedicated AAP CI executes nested-package gates.
- **Covers:** R14-R17; all acceptance examples.

---

## Verification Contract

| Gate | Command | Applies to | Done signal |
|---|---|---|---|
| Unit and integration | `npm test` from `agent-assurance-platform/` | U1-U4 | All deterministic domain, API, failure, and integrity tests pass. |
| Rego policy | `docker compose run --rm opa test /policies` from `agent-assurance-platform/` | U2, U6 | OPA policy tests pass when Docker is available; otherwise the limitation is recorded and adapter contract tests remain mandatory. |
| Browser and accessibility | `npm run test:e2e` from `agent-assurance-platform/` | U5, U6 | Guided desktop/mobile journeys and axe scan pass. |
| Production build | `npm run build` from `agent-assurance-platform/` | U1-U6 | Next.js production build completes without type or route errors. |
| Container contract | `docker compose config` from `agent-assurance-platform/` | U2, U6 | Compose configuration resolves and mounts the intended policy bundle. |
| Diff hygiene | `git status --short` and `git diff --check` | U1-U6 | Only the plan, `agent-assurance-platform/`, and `.github/workflows/aap-ci.yml` changes are present; no whitespace errors. |

The implementation should establish red or characterization evidence for the core decision and hash-chain behavior before completing those units. Existing `ai-control-builder/` tests are pattern references only and must not be edited or used as AAP verification.

---

## Definition of Done

- D1. The seeded financial-wellbeing agent appears with mission, owner, risk tier, current configuration version, authority, and assurance freshness.
- D2. A prohibited lending-advice request returns `deny`, a separate educational action returns `allow`, and an ambiguous request returns `escalate` through embedded mode and the OPA contract.
- D3. The decision pins agent and policy versions, writes evidence atomically, is idempotent on replay, and never executes an external protected action.
- D4. An asserted local human can resolve the escalation without mutating the original decision, and the evidence clearly states that identity was not verified.
- D5. The evaluation suite runs through the decision service, records evidence, distinguishes pass/fail/error, and updates transparent dashboard metrics.
- D6. An assurance reviewer can reconstruct the trajectory, verify local hash-chain consistency, observe unreconciled-mutation failure, understand the privileged-rehash limitation, and export the evidence as JSON.
- D7. The UI is responsive, keyboard usable, and passes the defined browser and accessibility journey.
- D8. Tests, production build, diff checks, and available OPA/container checks pass with any environment exception explicitly recorded.
- D9. Documentation explains local quick start, OPA mode, architecture, evidence semantics, human decision rights, client ownership, and production security/privacy limitations.
- D10. The branch contains no unrelated original-worktree files and is ready for LFG review and shipping.

---

## Appendix

### Sources and Research

- Open Policy Agent documentation: Data API decisions use `POST /v1/data/<path>` with an `input` document; undefined results must not be mistaken for operational readiness: https://www.openpolicyagent.org/docs/integration and https://www.openpolicyagent.org/docs/operations
- Open Policy Agent decision logging: decision inputs can contain sensitive data and require masking or erasure before external reporting: https://www.openpolicyagent.org/docs/management-decision-logs
- OpenTelemetry JavaScript: traces and metrics are stable while logs remain in development; full collector/exporter integration is deferred from this MVP: https://opentelemetry.io/docs/languages/js/
- Existing local pattern reference: `ai-control-builder/package.json`, `ai-control-builder/src/lib/db.ts`, `ai-control-builder/src/lib/types.ts`, `ai-control-builder/e2e/demo.spec.ts`.
- LifeOS assurance model: the governed object is the AI-enabled task in its deployed configuration, with a versioned authority boundary and evidence contract. Runtime enforcement and one evidence spine serve first-line operation, second-line challenge, third-line assurance, and board oversight.
