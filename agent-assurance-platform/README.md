# Agent Assurance Platform

An open, client-owned runtime assurance MVP for enterprise AI agents. AAP registers an agent's mission and authority, evaluates proposed actions before tool execution, records a reconstructable evidence trajectory, runs deterministic boundary evaluations, and presents transparent operating metrics.

## Run the guided demo

Requires Node.js 22+.

```bash
npm install
npm run demo
```

Open `http://127.0.0.1:3000`, then use **Decision lab** to run the three seeded paths:

- `provide_lending_advice` -> deny;
- `provide_education` -> allow;
- ambiguous affordability -> escalate for an asserted local-human resolution.

Embedded PDP mode is deterministic and requires no cloud account or model API key. It is a demonstration adapter, not a production policy engine.

## Run with OPA

```bash
docker compose up --build
```

The app is published only on `127.0.0.1:3000`. OPA remains on the internal Compose network and loads the client-owned read-only policy directory.

## Verify

```bash
npm test
npm run test:e2e
npm run build
docker compose config
docker compose run --rm opa test /policies
```

## Deliberate MVP boundaries

- This is a local, single-user demonstration using non-confidential synthetic data. It has no authentication or production authorization model.
- Local approver names are asserted strings with `identityVerified: false`; they are not authenticated identities.
- The hash chain detects accidental or unreconciled changes. A privileged writer can rewrite and recompute the full local chain; production assurance needs a separately protected or external anchor.
- Dashboard rates describe requests observed by this AAP node. They do not establish fleet coverage or regulatory compliance.
- AAP never stores model chain-of-thought and never executes a consequential enterprise action. The protected tool in the demo is a harmless simulator.

See [architecture](docs/architecture.md) and the [evidence contract](docs/evidence-contract.md) for integration and production-hardening guidance.

## Ownership and license

Agents, policies, evaluation data, and evidence remain in this repository and its local SQLite database. The MVP is licensed under Apache-2.0 so clients can inspect, adapt, and operate it without proprietary runtime lock-in.

