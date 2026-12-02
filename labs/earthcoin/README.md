# EarthCoin local trial

EarthCoin is a separate transferable-token prototype. This lab never imports existing Me-Coin or We-Coin balances, connects to MarketEarth's live canisters, or uses a funded wallet. The name **EarthCoin Local Test**, symbol **tEARTH**, 8 decimals, 1,000 dummy units, and a fee of 10,000 base units are test settings, not approved production terms.

## Run the trial

Use Bash, curl, gzip, sha256sum, and the [ICP CLI](https://github.com/dfinity/icp-cli/releases/tag/v1.8.0) (1.8.0 used for validation):

```sh
bash smoke.sh --build-only    # Validate the config and rebuild the pinned artifact; no replica needed
bash smoke.sh                 # Requires a host that can launch a local replica
```

The script downloads the [DFINITY ledger release](https://github.com/dfinity/ic/releases/tag/ledger-suite-icrc-2026-03-09), checks its SHA-256, and uses a temporary project and separate disposable mint, sender, and recipient. The replica, if started, binds to loopback only. No production network option is accepted. The smoke test checks the symbol and opening balance, transfers one dummy token, rejects a bad fee and an over-balance transfer, and reconciles both accounts.

## Before a public launch

- Verify the local canister and transactions end-to-end, then independently review custody, mint authority, and the deployment.
- Confirm the real symbol, supply policy and allocations, transfer fee, treasury and controller principals, and any mint, upgrade, or archive permissions. The test settings are not defaults for production.
- Keep the token separate from in-app rewards and votes. Do not convert balances or add liquidity without a separately reviewed design and authorization. A public sale or listing is a separate decision requiring appropriate legal review.
