---
title: Project Atlas MVP - Plan
type: feat
date: 2026-07-14
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
deepened: 2026-07-14
---

# Project Atlas MVP - Plan

## Goal Capsule

- **Objective:** Ship a public, production-quality Atlas MVP that lets a sophisticated DIY investor explore how goals, assumptions, broad asset-allocation strategies, and stress scenarios change modelled goal-success outcomes.
- **Authority:** The user's PRD defines the product intent; this plan narrows the public MVP to educational modelling with illustrative asset classes and no product recommendation, trade execution, or claim of regulated advice.
- **Execution profile:** Build a self-contained Next.js application under `project-atlas/`, verify its quantitative and user-facing contracts, then deploy that directory as its own Vercel project.
- **Stop conditions:** Stop rather than publish if outputs cannot be reproduced from a seed and input snapshot, citations imply synthetic values are observed facts, or the deployed UI makes a personalised product recommendation.
- **Tail ownership:** The implementation run owns local verification, browser QA, repository shipping, and production Vercel deployment.

---

## Product Contract

### Summary

Atlas is an interactive personal investment-committee demonstration: users define a financial goal and financial twin, compare broad allocation strategies, stress assumptions, inspect committee disagreement, and receive a traceable trust report and investment memo. The MVP proves transparent decision intelligence without live trading, named products, opaque AI confidence, or autonomous action.

### Problem Frame

Sophisticated self-directed investors can access data and opinions but rarely get a coherent view of whether a strategy is likely to fund a life goal, which assumptions drive that conclusion, or how robust it is under stress. Existing tools often present a forecast or risk score without making model uncertainty, evidence quality, and dissent inspectable.

Atlas must make uncertainty useful. The interface should help a user compare trade-offs and understand model boundaries while leaving every decision with the human.

### Actors

- A1. A sophisticated DIY investor exploring an illustrative financial plan.
- A2. An Atlas committee role that critiques the same validated analysis bundle from a distinct professional lens.
- A3. A reviewer who needs to reproduce a result and trace memo claims to assumptions and evidence.

### Requirements

#### Goal and financial-twin capture

- R1. The user can edit direct model inputs (goal amount, horizon, investable cash, equities, ETFs, bonds, superannuation balance and underlying allocation, annual contribution), derived constraints (income, expenses, liabilities, required liquidity, maximum acceptable drawdown), and contextual-only property value; the UI identifies each field's analytical role and excludes fields with no visible MVP role.
- R2. The user can load a polished fictional Australian investor example and reset all entered values without an account.
- R3. The browser validates bounded numeric inputs, allocation totals, dates, and CSV portfolio rows before analysis.

#### Quantitative decision intelligence

- R4. A seeded Monte Carlo engine returns goal-success probability, terminal-wealth percentiles, drawdown, volatility, and path summaries from a versioned input snapshot.
- R5. Historical-style stress scenarios and user-defined shocks transform named assumptions and show the before/after result delta.
- R6. The engine produces a baseline plus three distinct broad-asset-class alternatives and an accessible efficient-frontier comparison.
- R17. Atlas flags alternatives that breach required-liquidity or maximum-drawdown constraints and identifies a tested assumption range where the leading and next strategy exchange rank, or states that no reversal occurs within that range.
- R7. Every quantitative output exposes seed, run count, model version, horizon, assumptions, limitations, and warnings.

#### Committee, trust, evidence, and explanation

- R8. CIO, Risk Manager, Economist, and Devil's Advocate views interpret the same quantitative bundle through disclosed role lenses and show actual agreement or divergence, assumptions, and change triggers without claiming independent models.
- R9. A Trust Report exposes data completeness, evidence coverage, committee-view agreement, scenario robustness, sensitivity concentration, and freshness as separate demonstration-rubric dimensions.
- R10. Evidence records distinguish official factual sources from Atlas demo assumptions and link each item to the claim or model input it supports.
- R11. The experience labels content as Fact, Model Output, User Assumption, or Illustrative Belief and never presents one category as another.
- R12. The user can export a recommendation memo plus a versioned JSON analysis artifact containing canonical inputs, assumptions, constraints, model version, seed, run count, and unrounded outputs needed to reproduce the same immutable snapshot shown on screen.

#### Safety, accessibility, and deployment

- R13. Persistent notices state that Atlas is an educational modelling demonstration using illustrative data, estimates are not forecasts or guarantees, and users should consider licensed professional advice before acting.
- R14. The interface avoids actual tickers, funds, buy/sell/hold language, a personalised “recommended for you” claim, brokerage links, and trade execution.
- R15. All primary flows work with keyboard input, at 320 CSS pixels, at 200% zoom, with reduced motion, and without relying on colour or a chart alone.
- R16. The app deploys from `project-atlas/` as an independent Vercel project and requires no secret or external service for its core journey.

### Key Flows

- F1. Guided analysis
  - **Trigger:** A1 opens the deployed app or loads the example investor.
  - **Steps:** Define goal and twin; review assumptions; run baseline; compare strategies; inspect committee and trust report; export memo.
  - **Outcome:** A reproducible analysis snapshot explains trade-offs without directing a product transaction.
- F2. Scenario challenge
  - **Trigger:** A1 changes inflation, returns, volatility, housing value, interest rates, or a custom assumption.
  - **Steps:** Atlas marks the existing analysis stale; the user reruns it; the UI shows changed inputs and outcome deltas.
  - **Outcome:** The user understands which assumption changed the result and by how much.
- F3. Audit and contest
  - **Trigger:** A1 or A3 opens a committee view, trust dimension, evidence item, or memo citation.
  - **Steps:** Trace the claim to its analysis snapshot, model inputs, source metadata, and limitations; compare dissenting views.
  - **Outcome:** The conclusion is inspectable, contestable, and repeatable.

### Acceptance Examples

- AE1. Given the default fictional investor and seed, rerunning without changes returns identical displayed metrics and memo values.
- AE2. Given a higher goal with all paths unchanged, success probability does not increase.
- AE3. Given a positive contribution increase with all other inputs unchanged, success probability does not decrease.
- AE4. Given a recession stress, the UI identifies changed assumptions and shows a result delta rather than silently replacing the baseline.
- AE5. Given a strategy point that cannot be perceived visually, the comparison table and keyboard controls expose the same name, risk, return, and goal probability.
- AE6. Given a synthetic assumption, its evidence view says “Atlas demo assumption — not observed market data” and does not attach a false external citation.
- AE7. Given edited upstream inputs after analysis, committee, trust, and memo outputs are visibly stale until the model is rerun.

### Success Metrics

- A first-time visitor reaches a simulation in under three minutes using the seeded example.
- Every displayed analysis can be reproduced from its serialized inputs, model version, and seed.
- A user can explain why the leading modelled strategy differs from an alternative and identify at least one assumption that could reverse the ranking.
- The production build, unit suite, browser journeys, and automated WCAG A/AA scan pass.

### Scope Boundaries

#### Included in this MVP

- One fictional, Australian-oriented guided example plus editable local inputs.
- Cash, broad equities, and broad bonds as illustrative investable asset classes; superannuation is an account wrapper with an underlying broad-asset allocation, while property remains a contextual illiquid asset outside the efficient-frontier universe.
- Seeded Monte Carlo, deterministic scenario transforms, efficient-frontier sampling, four committee lenses, transparent trust rubric, and Markdown memo export.
- A dated evidence registry with official methodology/regulatory links and explicitly synthetic capital-market assumptions.

#### Deferred to Follow-Up Work

- Authentication, persistent accounts, broker and bank connections, hosted databases, real-time or external market APIs, and user research-document ingestion beyond the explicitly included portfolio CSV import.
- Python services, CVXPY/PyPortfolioOpt, PostgreSQL/pgvector, Redis, Celery/Temporal, RAG, LLM calls, and multi-agent orchestration.
- Jurisdiction-specific tax optimisation, product screening, PDF generation, options, alternatives, and streaming data.

#### Outside this product's identity

- Trade execution, brokerage, custody, guaranteed outcomes, and autonomous portfolio changes.
- Named security or fund recommendations in the unlicensed public demonstration.

---

## Planning Contract

### Assumptions

- The public V1 should prove the complete decision loop with deterministic TypeScript rather than reproduce the PRD's eventual Python and data-platform architecture.
- “Basic market data integration” is represented by a versioned evidence and assumptions registry for this deployment; live external feeds are deferred because the core experience must remain reproducible and free of hidden fallback data.
- Personal financial inputs remain in browser memory for the session and are not persisted, logged, placed in URLs, or sent to analytics; the only persistence is an explicit user-initiated, entirely client-side memo download after a sensitivity notice, using a generic filename with no user data.
- “AI Investment Committee” describes role-based analytical lenses over validated model outputs; no LLM is required and no role may invent a number or citation.
- The highest goal-success result is presented as an illustrative comparison under the stated assumptions, not as a personalised recommendation.

### Key Technical Decisions

- KTD1. **Single Next.js application:** Use Next.js 16, React 19, TypeScript, and App Router inside `project-atlas/`; this is enough to prove the MVP and aligns with the adjacent validated app.
- KTD2. **Pure deterministic quant core:** Put seeded random generation, portfolio maths, scenarios, strategy ranking, trust scoring, committee synthesis, and memo generation in pure TypeScript modules outside React.
- KTD3. **No core external dependencies:** Bundle a fictional portfolio, versioned illustrative assumptions, and official evidence metadata so the deployed golden path cannot fail because an API is down or a secret is absent.
- KTD4. **Immutable analysis snapshots:** A run stores canonical inputs, model version, seed, assumptions, outputs, committee views, trust dimensions, and evidence links as one validated object; upstream edits mark it stale.
- KTD5. **Accessible native visualisation:** Render the frontier and distributions with responsive SVG plus an equivalent data table; avoid a heavy chart dependency and never make drag interaction mandatory.
- KTD6. **Transparent uncertainty:** Keep sampling error, assumption sensitivity, evidence quality, and role agreement separate rather than collapsing them into one confidence score.
- KTD7. **Independent deployment root:** Run Vercel from `project-atlas/` so the existing root `vercel.json` and `.vercel` state for the AI Safety Forum do not control Atlas.

### Quantitative Model Contract

- **Time and cash flows:** Simulate annual real-dollar steps. Convert nominal asset-return assumptions using the scenario's inflation rate, apply portfolio return to opening wealth, then add the annual contribution at year end.
- **Goal event:** A path succeeds when terminal real investable wealth is at least the real goal amount at the end of the horizon. Property is disclosed in net worth but excluded from investable goal wealth; liabilities reduce starting investable wealth and cannot make it negative.
- **Returns and dependence:** Draw correlated annual log returns from a versioned multivariate normal assumption set using a fixed seeded PRNG and Cholesky decomposition, then convert to simple returns so no asset return can fall below negative 100%. Reject invalid covariance inputs and document that lognormal returns omit fat tails and regime persistence.
- **Superannuation:** Treat super as an account wrapper with its own balance, contribution, preservation disclosure, and underlying cash/equity/bond weights; never add a separate “super return” series on top of those exposures.
- **Risk metrics:** Annualised volatility uses path returns; maximum drawdown is the largest peak-to-trough loss on annual investable-wealth observations; terminal percentiles use deterministic interpolation after stable sorting.
- **Frontier and alternatives:** Generate deterministic no-short candidate allocations whose weights sum to 100%, enforce required-liquidity and maximum-drawdown constraints, remove dominated points, and compare viable alternatives with common random draws. Calculate sampling uncertainty for success-probability differences; label differences inside that band indeterminate and report a sensitivity reversal only when the changed ordering exceeds the same threshold.
- **Execution budget:** Use 2,000 simulation paths by default and cap user-selected runs at 10,000. The synchronous pure engine must complete the default four-strategy comparison within one second in the Playwright mobile baseline; the UI paints a loading status before work begins and announces completion, with no misleading percentage progress.
- **Golden fixture:** Version one includes one canonical demo snapshot and fixed seed whose allocation weights, success counts, percentiles, volatility, drawdown, constraint flags, and scenario deltas are asserted in tests.

### High-Level Technical Design

```mermaid
flowchart TB
  UI[Goal and financial twin UI] --> V[Zod boundary validation]
  CSV[Optional portfolio CSV] --> V
  V --> SNAP[Canonical input snapshot]
  SNAP --> Q[Seeded quant engine]
  Q --> BASE[Baseline distribution]
  Q --> ALT[Strategy alternatives and frontier]
  Q --> STRESS[Scenario deltas]
  BASE --> QBUNDLE[Quantitative and evidence bundle]
  ALT --> QBUNDLE
  STRESS --> QBUNDLE
  EVID[Evidence and demo-assumption registry] --> QBUNDLE
  QBUNDLE --> COMMITTEE[Four committee lenses]
  QBUNDLE --> TRUST[Transparent trust rubric]
  COMMITTEE --> SNAPSHOT[Final immutable analysis snapshot]
  TRUST --> SNAPSHOT
  QBUNDLE --> SNAPSHOT
  SNAPSHOT --> MEMO[Traceable recommendation memo]
  SNAPSHOT --> UI
```

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Ready: valid inputs
  Ready --> Analysed: run with seed
  Analysed --> Stale: upstream or scenario input changed
  Stale --> Analysed: rerun with new snapshot
  Analysed --> Exported: memo generated
```

### Output Structure

```text
project-atlas/
├── src/app/
├── src/components/
├── src/data/
├── src/lib/quant/
├── src/lib/
├── tests/
├── e2e/
├── public/
├── package.json
├── playwright.config.ts
└── README.md
```

### Risks and Dependencies

- **Regulatory character:** A disclaimer cannot cure personalised product advice. Mitigation: use only fictional/example data by default, broad asset classes, prominent limitations, neutral comparison language, and require legal review before real-user or product-specific release.
- **False precision:** Monte Carlo volume can look authoritative. Mitigation: show percentile distributions, run count, seed, sampling uncertainty, sensitivity, and model omissions beside the result.
- **Synthetic data confusion:** Illustrative returns may be mistaken for current market views. Mitigation: label every assumption in place and never assign a fake external source.
- **Computation cost:** Browser simulations can block the UI. Mitigation: cap run count, use deterministic bounded loops, keep the default performant, and report progress/completion accessibly.
- **Repository collision:** The root project and Vercel link belong to another app. Mitigation: isolate files, stage only the plan and `project-atlas/`, and deploy with the subdirectory as working root.

### Interaction Contract

- **Guided workspace:** Use five persistent stages — Goal & Twin, Assumptions, Analysis, Committee & Trust, Memo. Navigation shows current and completed stages; returning to an earlier stage preserves inputs and marks later derived stages stale after a change.
- **Analysis states:** The workspace moves through ready, validating, running, completed, failed, and stale. Running prevents duplicate submissions and announces status through a polite live region; failure preserves inputs and offers retry; only the completed current snapshot can be exported.
- **Portfolio import:** CSV import is preview-first. Atlas maps accepted rows to supported broad asset classes, shows row-level errors and aggregate totals, then requires confirmation before replacing the current portfolio while preserving non-portfolio twin fields.
- **CSV bounds:** Accept UTF-8 CSV files up to 256 KB, 500 data rows, and 12 columns; cap text cells at 120 characters, reject control characters and unsupported encodings, and fail closed without partially mutating the portfolio.
- **Custom scenarios:** One named draft scenario may be active. It contains bounded shocks to enumerated return, volatility, inflation, interest-rate, and property-value assumptions with visible units, an Apply and rerun action, a before/after table, and Reset to baseline.

### Sources and Research

- ASIC, “RG 244 Giving information, general advice and scaled advice”: https://www.asic.gov.au/regulatory-resources/find-a-document/regulatory-guides/rg-244-giving-information-general-advice-and-scaled-advice/
- ASIC, “RG 255 Providing digital financial product advice to retail clients”: https://www.asic.gov.au/regulatory-resources/find-a-document/regulatory-guides/rg-255-providing-digital-financial-product-advice-to-retail-clients/
- ASIC, “ASIC updates relief instrument for generic financial calculators” (26 March 2026): https://www.asic.gov.au/about-asic/news-centre/news-items/asic-updates-relief-instrument-for-generic-financial-calculators/
- ASIC Moneysmart, “General and personal financial advice”: https://moneysmart.gov.au/financial-advice/general-and-personal-financial-advice
- Next.js, “Getting Started: Deploying”: https://nextjs.org/docs/app/getting-started/deploying
- Next.js, “Data Security”: https://nextjs.org/docs/app/guides/data-security
- Vercel, “Deploying a project from the CLI”: https://vercel.com/docs/projects/deploy-from-cli
- W3C, “Web Content Accessibility Guidelines 2.2”: https://www.w3.org/TR/WCAG22/
- NIST Technical Note 1297, “Guidelines for Evaluating and Expressing the Uncertainty of NIST Measurement Results”: https://www.nist.gov/pml/nist-technical-note-1297

---

## Implementation Units

### U1. Scaffold the isolated Atlas application and design system

- **Goal:** Create the deployable Next.js shell, editorial design tokens, typography, navigation, disclosure banner, responsive layout, and example-investor entry point.
- **Requirements:** R2, R13-R16
- **Dependencies:** None
- **Files:** `project-atlas/package.json`, `project-atlas/src/app/layout.tsx`, `project-atlas/src/app/page.tsx`, `project-atlas/src/app/globals.css`, `project-atlas/src/components/AtlasApp.tsx`, `project-atlas/tests/content.test.ts`, `project-atlas/e2e/atlas.spec.ts`
- **Approach:** Use Server Components for metadata and shell, one focused client workspace with the five-stage persistent navigation defined in the Interaction Contract, self-hosted font packages, and CSS variables for the parchment/navy/vermillion editorial register.
- **Patterns to follow:** `ai-control-builder/src/app/layout.tsx`, `ai-control-builder/src/app/globals.css`, `ai-control-builder/e2e/demo.spec.ts`
- **Test scenarios:** The disclosure is present near the first input and result; prohibited product/advice phrases do not appear; keyboard focus is visible; the shell works at 320 pixels and reduced motion.
- **Verification:** The app loads without secrets, presents a clear fictional-demo path, and has no dependency on the repository-root build.

### U2. Define validated financial-twin, evidence, and analysis contracts

- **Goal:** Establish the schemas and seeded example data that all calculations and renderers share.
- **Requirements:** R1-R3, R7, R10-R11
- **Dependencies:** U1
- **Files:** `project-atlas/src/lib/types.ts`, `project-atlas/src/data/demo-profile.ts`, `project-atlas/src/data/evidence.ts`, `project-atlas/tests/types.test.ts`
- **Approach:** Model money as bounded numbers with explicit currency and as-of dates; use the exact content labels Fact, Model Output, User Assumption, and Illustrative Belief; model preferences separately as financial-twin inputs; validate cross-object IDs and allocation totals.
- **Execution note:** Add failing boundary and relationship tests before wiring data into the UI.
- **Patterns to follow:** `ai-control-builder/src/lib/types.ts`, `ai-control-builder/src/lib/demo.ts`
- **Test scenarios:** Valid demo data parses; negative or non-finite money fails; allocations outside tolerance fail; synthetic assumptions cannot claim an external empirical source; every cited factual item has publisher, date, URL, and supported claim; superannuation underlying weights cannot be double-counted as a separate asset class.
- **Verification:** One validated demo object and evidence registry can serialize without loss and recover from invalid user input with actionable messages.

### U3. Implement the seeded simulation, stress, and strategy engine

- **Goal:** Produce reproducible distributions, scenarios, alternatives, and frontier points from a canonical snapshot.
- **Requirements:** R4-R7, R17
- **Dependencies:** U2
- **Files:** `project-atlas/src/lib/quant/prng.ts`, `project-atlas/src/lib/quant/statistics.ts`, `project-atlas/src/lib/quant/simulation.ts`, `project-atlas/src/lib/quant/scenarios.ts`, `project-atlas/src/lib/quant/strategies.ts`, `project-atlas/tests/quant.test.ts`
- **Approach:** Implement the Quantitative Model Contract as pure functions, including the documented seeded PRNG, annual correlated broad-asset-class real returns, fixed cash-flow ordering, bounded run counts, constraint flags, sensitivity-ranking reversal, display-only rounding, deterministic tie-breaking, and scenario transforms that retain before/after assumptions.
- **Execution note:** Implement quantitative invariants and golden seeded fixtures test-first.
- **Test scenarios:** Same seed and inputs return identical output; changed seed changes paths; compared strategies reuse common draws; zero volatility is deterministic; simple returns never fall below negative 100%; larger goal cannot improve success; larger contribution cannot reduce success; percentiles are ordered; weights sum to 100%; outputs contain no NaN or Infinity; drawdown and probability stay in bounds; each scenario reports its transformed inputs; super is modelled through underlying weights; property is excluded from investable wealth; constraints flag non-viable leaders; statistically unresolved rankings are indeterminate; sensitivity reports a significant reversal threshold or a bounded no-reversal result; the golden fixture matches its versioned outputs.
- **Verification:** The default example completes responsively and every result includes its canonical input, seed, run count, model version, warnings, and assumptions.

### U4. Build onboarding, financial twin, CSV import, and scenario interaction

- **Goal:** Let a user edit the example, import holdings, run analysis, and challenge it with macro or custom assumptions.
- **Requirements:** R1-R5, R7, R15, R17
- **Dependencies:** U1-U3
- **Files:** `project-atlas/src/components/GoalTwinForm.tsx`, `project-atlas/src/components/PortfolioImport.tsx`, `project-atlas/src/components/ScenarioBuilder.tsx`, `project-atlas/src/components/AtlasApp.tsx`, `project-atlas/tests/csv.test.ts`, `project-atlas/e2e/atlas.spec.ts`
- **Approach:** Use labelled native fields, button-based allocation editing, the preview-first bounded CSV flow, the single-scenario contract, visible validation, and the explicit ready/validating/running/completed/failed/stale run-state model; edits after a run mark every derived surface stale.
- **Test scenarios:** The default flow reaches a result; manual input edits are reflected in the snapshot; CSV preview maps supported rows and replaces the portfolio only after confirmation; malformed, oversized, overlong, or non-UTF-8 CSV fails without losing valid state; a recession scenario shows assumption and outcome deltas; custom shocks enforce bounds and reset to baseline; duplicate runs are prevented; failure preserves inputs and retries; stale outputs cannot be exported; loading paints before calculation and default analysis completes within the stated mobile budget.
- **Verification:** Keyboard and touch users can complete the full flow without drag-and-drop, and input values never enter the URL or network requests.

### U5. Render strategy comparison and accessible quantitative visuals

- **Goal:** Make probability, risk, distributions, frontier position, and trade-offs explorable without hiding the underlying numbers.
- **Requirements:** R4-R7, R15
- **Dependencies:** U3-U4
- **Files:** `project-atlas/src/components/ProbabilityDial.tsx`, `project-atlas/src/components/EfficientFrontier.tsx`, `project-atlas/src/components/StrategyExplorer.tsx`, `project-atlas/src/components/DistributionChart.tsx`, `project-atlas/e2e/atlas.spec.ts`
- **Approach:** Use responsive SVG with labelled focusable points, one accent colour plus shape/labels, textual summaries, and an equivalent comparison table.
- **Test scenarios:** Strategy points and table rows expose the same values; the selected comparison works by keyboard; no state is communicated only by colour; labels remain readable at 200% zoom; charts provide a useful text summary when SVG is unavailable.
- **Verification:** A user can compare the baseline and three alternatives, identify the highest modelled goal-success result, and read its trade-offs and limitations without interacting with the chart.

### U6. Generate committee views, trust report, evidence trace, and memo

- **Goal:** Turn the validated analysis bundle into contestable professional lenses and a traceable export.
- **Requirements:** R8-R12
- **Dependencies:** U2-U5
- **Files:** `project-atlas/src/lib/committee.ts`, `project-atlas/src/lib/trust.ts`, `project-atlas/src/lib/memo.ts`, `project-atlas/src/components/InvestmentCommittee.tsx`, `project-atlas/src/components/TrustReport.tsx`, `project-atlas/src/components/EvidenceExplorer.tsx`, `project-atlas/src/components/MemoPanel.tsx`, `project-atlas/tests/explainability.test.ts`, `project-atlas/e2e/atlas.spec.ts`
- **Approach:** Generate deterministic role perspectives from the same bundle without forcing disagreement, disclose their shared-model basis, expose each trust dimension's formula and inputs, and create a client-side Markdown memo plus versioned JSON reproduction artifact; escape all user-controlled values for Markdown, show a sensitivity notice before download, and use generic filenames.
- **Test scenarios:** Role conclusions reflect actual overlap or divergence without contradicting the numeric bundle or implying independent models; trust dimensions remain in bounds and reveal their contributors; the memo and JSON artifact match displayed metrics and reproduce the run; every memo citation resolves; user-controlled Markdown syntax is escaped; the download notice appears and filenames contain no user data; no stale bundle exports; no committee statement invents a number or product.
- **Verification:** A reviewer can trace each conclusion from memo to committee view, trust dimension, evidence item, model assumption, and immutable run metadata.

### U7. Harden, document, and deploy the independent Vercel project

- **Goal:** Complete production validation, document limitations and local operation, deploy Atlas, and smoke-test the public URL.
- **Requirements:** R13-R16
- **Dependencies:** U1-U6
- **Files:** `project-atlas/README.md`, `project-atlas/next.config.ts`, `project-atlas/playwright.config.ts`, `project-atlas/eslint.config.mjs`, `project-atlas/package.json`, `project-atlas/e2e/atlas.spec.ts`
- **Approach:** Pin Node 22.x, keep the core secret-free and free of third-party runtime scripts, configure a restrictive Content-Security-Policy plus X-Content-Type-Options, Referrer-Policy, Permissions-Policy, and frame-ancestor protection, run all quality gates separately from `next build`, deploy with `project-atlas/` as the Vercel working directory, and verify production headers plus console/network behavior.
- **Test scenarios:** Production build succeeds; unit and browser suites pass; axe reports no WCAG A/AA violations on the main journey; production security headers are present and block framing/third-party scripts; the production URL loads, runs the golden simulation, changes a scenario, downloads a memo, and emits no client error; repository-root Vercel settings are not inherited.
- **Verification:** The deployed URL serves the complete golden path and README names the demonstration, data, regulatory, model, and privacy limitations.

---

## Verification Contract

| Gate | Command or method | Units | Done signal |
|---|---|---|---|
| Static analysis | `npm run lint` and `npm run typecheck` from `project-atlas/` | U1-U7 | No lint or type errors |
| Unit and invariant tests | `npm test` from `project-atlas/` | U1-U6 | All deterministic, boundary, citation, and content tests pass |
| Production build | `npm run build` from `project-atlas/` | U1-U7 | Next.js production build completes on Node 22.x |
| Browser journeys | `npm run test:e2e` from `project-atlas/` | U1, U4-U7 | Desktop, 320-pixel, keyboard, export, scenario, and axe journeys pass |
| Visual review | Real-browser screenshots of the landing state and analysed state | U1, U5-U7 | Editorial register, typography, responsive layout, focus, and probability visual render correctly |
| Deployment smoke | Production Vercel URL | U7 | Security headers, load, analyse, scenario rerun, evidence trace, and memo download succeed without console/network errors |

---

## Definition of Done

- All R1-R17 requirements and AE1-AE7 acceptance examples are implemented or directly verified.
- The default journey works without credentials, external APIs, live data, or persistent personal information.
- Every quantitative result is reproducible from the exported JSON input snapshot, seed, assumptions, constraints, unrounded outputs, and model version.
- Every factual citation resolves; every illustrative assumption is labelled as synthetic rather than falsely sourced.
- Committee, trust, evidence, and memo outputs use the same immutable analysis bundle and become stale after upstream edits.
- The UI meets the stated keyboard, mobile, zoom, contrast, non-colour, reduced-motion, and chart-equivalence requirements.
- Unit, lint, typecheck, build, browser, accessibility, visual, and production-smoke gates pass.
- Atlas is deployed as its own Vercel project from `project-atlas/`, and the final URL is handed to the user.
- Abandoned experiments, unused dependencies, generated test artifacts, and dead code are removed from the shipped diff.
