# EarthCoin local trial

EarthCoin is a separate transferable-token prototype. This lab never imports existing Me-Coin or We-Coin balances, connects to MarketEarth's live canisters, or uses a funded wallet. The name **EarthCoin Local Test**, symbol **tEARTH**, 8 decimals, 1,000 dummy units, and a fee of 10,000 base units are test settings, not approved production terms.

## Run the local trial

Use Bash, curl, gzip, sha256sum, and the [ICP CLI](https://github.com/dfinity/icp-cli/releases/tag/v1.8.0) (1.8.0 used for validation):

```sh
bash smoke.sh --build-only    # Validate the config and rebuild the pinned artifact; no replica needed
bash smoke.sh                 # Requires a host that can launch a local replica
```

The script downloads the [DFINITY ledger release](https://github.com/dfinity/ic/releases/tag/ledger-suite-icrc-2026-03-09), checks its SHA-256, and uses a temporary project and separate disposable mint, sender, and recipient. The replica, if started, binds to loopback only. No production network option is accepted. The smoke test checks the symbol and opening balance, transfers one dummy token, rejects a bad fee and an over-balance transfer, and reconciles both accounts.

Passing this trial only verifies the local test ledger flow. It does not create a public canister, configure production keys, or make tokens available online.

## Check proposed authorities

Once both separate public ICP principal IDs are available, run this offline check with Python 3:

```sh
python3 labs/earthcoin/check_principals.py
```

Enter only public principal IDs, not private keys or seed phrases. The check validates their format and that they differ; it does not save them, connect to a network, or verify who controls them. Independently confirm the multisig membership, thresholds, permissions and recovery arrangements before any deployment.

## Production decisions recorded so far

These are planning decisions, not implemented production settings:

- The intended maximum is 1,000,000,000 whole EARTH tokens. The production decimal precision and issuance schedule are still undecided; no production issuance should be enabled until a schedule is published and approved.
- Mint authority and canister control will use separate multisig or governance principals. Their public principal IDs have not been added. Never put private keys, seed phrases, or recovery material in this repository.
- A founder allocation is deferred until a public allocation and vesting plan is documented. The project owner will decide the production transfer fee.
- No token design can guarantee that market value only increases.

The local trial's 1,000 dummy tEARTH units, 8 decimals, and test fee are not the production supply, precision, or fee. The local ledger does **not** implement a 1B cap or disabled production issuance. A separately implemented, tested and independently reviewed enforcement mechanism is required; a documented cap alone is not enforcement. Canister upgrade and mint permissions must also be reviewed to ensure they cannot bypass it.

## Before a public launch

- Verify the local canister and transactions end-to-end, then independently review custody, mint authority, and the deployment.
- Publish and review the release schedule, allocations, treasury, and production fee; provide the separate public mint and controller principals; and review all mint, upgrade, and archive permissions.
- Keep the token separate from in-app rewards and votes. Do not convert balances or add liquidity without a separately reviewed design and authorization. A public sale or listing is a separate decision requiring appropriate legal review.
