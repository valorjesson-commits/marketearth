# MarketEarth — Civic Ledger

MarketEarth is a community-economy application built on the Internet Computer. Me-Coins represent earned contributions; We-Coins represent governance participation.

## Architecture

- `src/frontend`: React, TypeScript, Vite and Tailwind; dashboard, work, staking and proposals.
- `src/backend`: Motoko canister, authorization and economy/governance APIs.
- `src/backend/dist`: generated backend artifacts; regenerate using the established toolchain.
- `test`: backend test infrastructure.
- `DESIGN.md`: existing visual language.
- `SECURITY.md`: responsible disclosure policy.

## Development

Use Node.js 24, pnpm 10.30.0, Mops, and the Caffeine binding generator (when changing Candid). Mops pins the Motoko compiler in `mops.toml`.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm --dir src/frontend test
pnpm build
mops install
mops check --no-check-limit
mops build --no-check-deploy
REQUIRE_BACKEND_TESTS=1 POCKETIC_SIDECAR_URL=http://localhost:PORT pnpm test:backend
```

Replace `http://localhost:PORT` with the configured PocketIC sidecar URL (it supplies both `/healthz` and `/descriptor`). The runner does not start a server. Without `REQUIRE_BACKEND_TESTS=1`, the platform can skip an unavailable lane and return success; a skipped lane is not a passing test run. Keep build artifacts and frontend bindings in sync with source. If the Candid interface changes, rebuild the canister and run `pnpm bindgen` before frontend validation.

### Account and reward boundaries

- New work and activity records are scoped to the signed-in account. Legacy rows without owner metadata are left controller-only. Existing roles and balances are not reassigned.
- Repeated submissions by the same account with the same trimmed title and description do not earn again. Different accounts can submit independently without using duplicate detection to infer one another's records. Text matching is not proof of work; independent review or attestations and abuse controls are needed before relying on self-reported rewards.

## Platform roadmap

Preserve existing identity, governance, and token semantics. Keep exchange contracts separately testable. Add AI and document services behind an authenticated server-side gateway; never expose provider credentials to browser code. Scope document retrieval to authorized users and workspaces. AI output must not authorize financial transactions.

Production deployment requires passing builds and tests, verification of published assets, authorization review, and explicit deployment configuration. This repository is not represented as production-ready by this document.
