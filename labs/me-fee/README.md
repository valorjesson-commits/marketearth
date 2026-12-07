# Local ME checkout fee simulator

Run from the repo root: `node --test labs/me-fee/simulator.test.mjs`.

This is a dependency-free experiment with fake balances. The example deducts a
0.5% test fee from the price of a completed purchase: 100 ME total means 99.50 ME
to the seller and 0.50 ME to the test treasury. The fee is quoted and checked
before settlement, rounded down to the atomic unit, and counted once per order.
No fees are taken for browsing, listing, staking, or voting in this experiment.

The current app does not have a checkout settlement path on this baseline.
Nothing here adds an app endpoint, deploys a canister, or moves real funds.
The simulator is not production ledger code: it has no durable storage or
caller authorization. Integration needs authenticated buyer and merchant
accounts, persistent and unique order IDs, atomic balance and receipt writes
(or a recoverable ledger workflow), clear fee disclosure, and a refund policy.
