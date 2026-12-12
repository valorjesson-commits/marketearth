# Bitcoin time registry (development only)

This prototype records observer-submitted 32-byte commitments and ICP receipt times. It does not verify Bitcoin inclusion or establish transaction creation time. Do not use for settlement or rewards.

## Local validation
Install a compatible current DFX SDK. From this directory run `dfx start --background`, `dfx build` after creating local canisters, and `dfx deploy time_registry --argument '(principal "YOUR_OBSERVER_PRINCIPAL")'` (replace placeholder with an authorized non-anonymous test principal). Use separate identities to test unauthorized writes, duplicate submissions, malformed commitments, lookup, and upgrade persistence. Never use a production wallet key.

## Release gates
Implement a Bitcoin Core observer with reorg handling, canonical record encoding, Merkle inclusion proofs and independent Bitcoin anchoring. Add bounded scalable storage, authenticated proof responses, monitoring and reproducible build tests. Confirm controller identities and cycles budget before deployment. No EarthCoin minting, swaps or treasury access is permitted by this prototype.
