# EarthCoin release gates (draft, not launch approval)

The existing `tEARTH` lab is local-only. Its transfer and rejection checks do not verify production issuance, wallet support, or the proposed maximum of 1,000,000,000 whole EARTH. Do not reuse the test supply, fee, identities, or configuration as production defaults. ME rewards and WE governance balances stay separate.

## Recommended first milestone: private ICP rehearsal

Use the standard ICRC ledger in an isolated environment, with disposable accounts, fake units, no public sale, and no connection to live MarketEarth. Verify both ends of a send/receive flow and reconcile the sender debit (including the fee), recipient credit, and ledger history. Verify balances and history after restart/upgrade. Do not count a command-line transfer as wallet UI compatibility; test the specific wallet separately against a supported test environment. Leave delegated spending out of the pilot unless needed.

## Write down the supply policy before implementing it

Choose one-time issuance with no later minting, or staged issuance with a reviewed schedule. The number minted at launch is a separate choice from the proposed maximum. Specify whether burns permanently reduce the tokens that can ever be issued (recommended if describing the limit as a lifetime cap). Track gross issuance, including genesis allocations, if burns must not reopen headroom. Convert the whole-token cap to base units using the approved decimal precision and integer arithmetic. A standard ledger with a minting account, standing alone, is not evidence of a cap.

For staged issuance, no human signer should have an independent direct-mint path around the enforcement logic. Review all minting, upgrade, and controller paths. If controllers can replace the logic, disclose that trust assumption instead of describing the cap as immutable. Keep treasury, mint governance, and upgrade responsibilities distinct; independently verify control before production.

## Acceptance evidence before minting live

- Reject genesis allocations above the cap. At the boundary, accept an authorized issuance up to the cap and reject an issuance one base unit over it.
- Reject unauthorized issuance. Verify the default-closed state and that transfer/delegated-transfer roles cannot mint.
- Verify retried and concurrent requests cannot exceed the cap. Account for ambiguous ledger results without retrying blindly or discarding a reservation.
- Verify that burned tokens do not restore lifetime headroom if the chosen policy is a lifetime cap. Confirm counters and pending issuance survive upgrades. For one-time issuance, verify no later mint succeeds.
- Review the actual release artifact and custody/recovery controls independently. Record separately: network, precision, initial amount and allocations, transfer fee, mint policy, controller and archive permissions. No guessed fee or price, no presale or liquidity assumption.
- Obtain appropriate Canadian legal review before a public offering or distribution plan, and explicit approval of the final release configuration before any mainnet issuance.

References: [ICRC standards](https://docs.internetcomputer.org/references/icrc-standards/) · [CSA guidance on token offerings](https://www.securities-administrators.ca/news/canadian-securities-regulators-provide-additional-guidance-on-securities-law-implications-for-offerings-of-tokens/)
