# EarthCoin wallet and governance decision

Status: development design authorized; production configuration not approved or verified.

- Personal holdings: owner's existing NNS identity is the proposed receiving account. Verify the ICRC owner and optional subaccount privately with a small test transfer before any allocation. Do not publish personal identifiers in this repository.
- MarketEarth operating funds: existing named ICP subaccount may organize operating funds but is not independent custody.
- Treasury: separate multisig governance account; membership, threshold, recovery and public account remain unverified. No funds assigned.
- Minting: dedicated cap-enforcing canister must be the sole ledger minting account; separate governance authorizes issuance. No direct human mint bypass.
- Upgrades: separate controller governance; independently verify actual controller and archive permissions and disclose upgrade trust assumptions.
- WE voting and ME rewards remain separate; no automatic conversion or governance authority granted.
- Lifetime gross issuance target: 1 billion whole EARTH; no burn credit. Precision, initial issuance, allocations, vesting and fees remain undecided.

## Release gates

1. Verify separate public authority principals, actual multisig membership, thresholds and recovery. Never request secrets.
2. Compile and test controller, reconcile ledger results and prove upgrade persistence and cap enforcement.
3. Rehearse privately with disposable accounts and dummy tokens; verify wallet compatibility separately.
4. Resolve failed CI and independently review production artifacts and custody.
5. Obtain explicit production configuration and launch approval before live issuance, funding or distribution.

No wallet connection, custody change, mainnet deployment or allocation is performed by this document.
