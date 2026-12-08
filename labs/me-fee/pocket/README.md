# Buyer-paid checkout, disposable ICP canister

This is a separate test from the in-memory seller-paid example. With Node 24,
run `npm ci` and `npm test` from this directory. It starts a local PocketIC
instance; no mainnet canister, token, or MarketEarth user is involved.

The fixture seeds balances and a stake in the app’s existing format: integer
hundredths of an ME. An upgrade must not rescale these values. The test uses
the staging formatter to check that a 10-unit stake still displays as 0.10 ME. A 100 ME
purchase charges the buyer 100.50, credits the seller 100, and credits a test
treasury 0.50. The test checks fee rounding, rejected payments, preservation of
the synthetic hundredths-based state, and the same receipt before and after another
upgrade. The instruction counters measure only the instrumented Motoko code,
not ingress, storage or the cost of a production ledger transaction.

This fixture has one scripted buyer, seller and order. It is not an app upgrade
or a production ledger. It does not propose a final fee rate or precision.
