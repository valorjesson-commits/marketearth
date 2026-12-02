#!/usr/bin/env bash
set -euo pipefail
umask 077

case "${1-}" in
  "") mode=smoke ;;
  --build-only) mode=build ;;
  *) printf 'Usage: %s [--build-only]\n' "$0" >&2; exit 2 ;;
esac
[[ "$#" -le 1 ]] || exit 2

# Run from a disposable project and never read the operator's wallet identities.
icp_bin=$(command -v icp)
source_dir=$(cd -- "$(dirname -- "$0")" && pwd)
lab=$(mktemp -d)
started=0
cleanup() {
  if (( started )); then
    "$icp_bin" network stop local --project-root-override "$lab" >/dev/null 2>&1 || true
  fi
  rm -rf -- "$lab"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

while IFS= read -r v; do unset "$v"; done < <(compgen -e | grep '^ICP_' || true)
export HOME="$lab/home" XDG_CONFIG_HOME="$lab/config" XDG_DATA_HOME="$lab/data"
export XDG_CACHE_HOME="$lab/cache" XDG_STATE_HOME="$lab/state"
export TMPDIR="$lab/tmp" DO_NOT_TRACK=1
mkdir -p "$HOME" "$XDG_CONFIG_HOME" "$XDG_DATA_HOME" "$XDG_CACHE_HOME" "$XDG_STATE_HOME" "$TMPDIR"
cp -- "$source_dir/icp.yaml" "$lab/icp.yaml"
cd -- "$lab"

release=ledger-suite-icrc-2026-03-09
curl --fail --silent --show-error --location --proto '=https' --max-time 90 \
  "https://github.com/dfinity/ic/releases/download/$release/ic-icrc1-ledger.wasm.gz" -o ledger.wasm.gz
printf '%s  ledger.wasm.gz\n' 354dd6ecfdc72b5409805b31dea22c9db11df6e14095a5a68924eb63535e6d8a | sha256sum --check
gzip -dc ledger.wasm.gz > ledger.wasm

create_identity() {
  "$icp_bin" identity new "$1" --storage plaintext --output-seed "$lab/$1.seed" >/dev/null
  "$icp_bin" identity principal --identity "$1"
}
mint=$(create_identity earth-mint)
sender=$(create_identity earth-sender)
recipient=$(create_identity earth-recipient)

cat > earthcoin.args <<ARGS
(variant { Init = record {
  token_name = "EarthCoin Local Test";
  token_symbol = "tEARTH";
  decimals = opt (8 : nat8);
  transfer_fee = 10_000 : nat;
  minting_account = record { owner = principal "$mint"; subaccount = null };
  metadata = vec {};
  initial_balances = vec {
    record { record { owner = principal "$sender"; subaccount = null }; 100_000_000_000 : nat };
  };
  archive_options = record {
    num_blocks_to_archive = 1000 : nat64;
    trigger_threshold = 2000 : nat64;
    controller_id = principal "$mint";
  };
  feature_flags = opt record { icrc2 = true };
} })
ARGS

"$icp_bin" build earthcoin_test --environment local
if [[ "$mode" == build ]]; then
  printf 'EarthCoin test ledger configuration and verified Wasm build passed. No canister created.\n'
  exit 0
fi

# No externally supplied network name or URL is accepted.
started=1
"$icp_bin" network start local --background
"$icp_bin" deploy earthcoin_test --environment local --identity earth-mint --mode install

call() {
  "$icp_bin" canister call earthcoin_test "$1" "$2" --environment local --identity earth-sender --output candid
}
expect() {
  local result
  result=$(call "$1" "$2")
  [[ "$(printf '%s' "$result" | tr -d '_' | tr '\n' ' ')" =~ $3 ]] || {
    printf 'Unexpected result for %s: %s\n' "$1" "$result" >&2; exit 1;
  }
}
account() { printf '(record { owner = principal "%s"; subaccount = null })' "$1"; }
transfer() {
  printf '(record { to = record { owner = principal "%s"; subaccount = null }; amount = %s : nat; fee = opt (%s : nat); memo = null; from_subaccount = null; created_at_time = null })' \
    "$recipient" "$1" "$2"
}

expect icrc1_symbol '()' '"tEARTH"'
expect icrc1_balance_of "$(account "$sender")" '100000000000[[:space:]]*:[[:space:]]*nat'
expect icrc1_transfer "$(transfer 100000000 10000)" 'Ok[[:space:]]*=[[:space:]]*[0-9]+[[:space:]]*:[[:space:]]*nat'
expect icrc1_transfer "$(transfer 100000000 1)" 'BadFee'
expect icrc1_transfer "$(transfer 100000000001 10000)" 'InsufficientFunds'
expect icrc1_balance_of "$(account "$recipient")" '100000000[[:space:]]*:[[:space:]]*nat'
expect icrc1_balance_of "$(account "$sender")" '99899990000[[:space:]]*:[[:space:]]*nat'
printf 'EarthCoin local transfer and rejection checks passed. No real funds or mainnet.\n'
