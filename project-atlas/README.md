# Project Atlas

Project Atlas is an illustrative, AI-native personal investment committee. It turns a fictional investor's goals, financial position, constraints, and assumptions into reproducible strategy comparisons, then presents committee views, a transparent trust report, and an auditable decision memo.

Atlas is educational decision support, not financial advice. It does not recommend financial products, manage money, connect to a broker, or execute trades.

## Run locally

Atlas requires Node.js 22.x and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. No API key, database, or external market-data account is required for the demonstration.

To run the application on the same port used by Playwright:

```bash
npm run dev -- --hostname 127.0.0.1 --port 3107
```

## Verification

Run each quality gate from this `project-atlas/` directory:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The browser suite starts an isolated Next.js development server on port 3107 when one is not already running. It exercises Chromium at a desktop viewport and at a 320-pixel mobile viewport. Outside CI, Playwright reuses a compatible server already listening on that port.

## Architecture

Atlas is an independent Next.js application within the wider LifeOS repository. Its deployable root is this directory, not the repository root.

- `src/app/` provides the App Router shell, metadata, global design tokens, and security-conscious page boundary.
- `src/components/` contains the guided five-stage workspace, accessible quantitative visualisations, committee views, evidence trace, trust report, and export controls.
- `src/data/` holds the fictional demo profile, illustrative assumptions, and attributable evidence registry.
- `src/lib/quant/` contains the deterministic seeded simulation, scenarios, portfolio candidates, constraints, statistics, and efficient-frontier logic.
- `src/lib/` defines validated contracts, CSV handling, committee synthesis, trust scoring, and memo generation.
- `tests/` verifies schemas, invariants, deterministic outputs, content boundaries, and traceability.
- `e2e/` verifies the complete user journey, accessibility, responsive behavior, scenarios, and exports in a real browser.

The MVP is deliberately secret-free and runs its core model in the browser. A canonical input snapshot, fixed seed, model version, assumptions, constraints, and unrounded outputs make each completed analysis reproducible. Editing an upstream input makes the existing analysis stale until it is rerun.

## Important limitations

### Illustrative demonstration

The included investor, portfolio, goal, and scenarios are fictional. They are provided to demonstrate the interaction and reasoning model. Atlas is not currently a production service for real investor data.

### Synthetic data and assumptions

Return, volatility, correlation, inflation, and stress assumptions are synthetic model inputs—not live prices, forecasts, or current institutional views. Atlas labels user assumptions, illustrative beliefs, model outputs, and externally supported facts separately. An illustrative assumption is never presented as if an external source endorsed it.

### Quantitative model

The browser model is a simplified educational model, not a forecast of future performance. In particular:

- Monte Carlo paths use a versioned multivariate lognormal assumption set and do not capture fat tails, abrupt structural breaks, or persistent market regimes.
- Annual steps simplify intra-year cash flows, liquidity events, sequence effects, fees, tax, and transaction costs.
- Historical stress scenarios are examples rather than predictions that a past episode will repeat.
- Property is contextual net worth and is excluded from investable goal wealth; superannuation is represented as a wrapper over its underlying broad asset exposures.
- Mean-variance candidates are sensitive to their inputs and can create false precision. Sampling uncertainty, sensitivity results, constraints, and material model omissions should be considered alongside any ranking.
- Displayed probabilities describe outcomes under the stated assumptions. They are not guarantees and do not establish that one strategy is suitable for a person.

### Evidence and AI

The MVP does not retrieve live research or use a language model at runtime. Committee perspectives are deterministic interpretations of the same validated analysis bundle, not independent expert opinions or independently trained models. Evidence links support specific factual claims; they do not validate synthetic market assumptions or endorse an Atlas strategy.

### Regulatory scope

Atlas uses broad asset-class comparisons and neutral educational language. It is not licensed financial advice, a statement of product suitability, or a substitute for advice from an appropriately licensed professional who understands a person's circumstances. A disclaimer alone does not change the legal character of a service. Legal and compliance review is required before accepting real-user data, adding product-specific outputs, or releasing Atlas to consumers in any jurisdiction.

The MVP does not claim reliance on Australia's generic financial calculator relief or compliance with any particular regulatory regime.

### Privacy and data handling

The demonstration has no accounts, server-side database, analytics, broker connection, bank feed, or third-party runtime script. Entered values and CSV previews are intended to remain in the current browser session, and generic exports are generated client-side. Do not enter real personal, account, tax, health, identity, or credential information.

Browser downloads leave Atlas's control and may be retained by the device, browser, backup software, or a shared downloads folder. Clear the page and securely remove downloaded files after testing on a shared device. Any future persistence, telemetry, document ingestion, or external integration requires a new privacy and security assessment.

## Independent Vercel deployment

Create and deploy the Vercel project with `project-atlas/` as its working directory. Do not deploy from the repository root: the root Vercel configuration belongs to another application.

```bash
cd project-atlas
vercel
vercel --prod
```

The deployment should use Node.js 22.x and inherit no repository-root build or output settings. After deployment, rerun the production smoke journey and verify the Content-Security-Policy, frame protection, content-type, referrer, and permissions headers before sharing the URL.

