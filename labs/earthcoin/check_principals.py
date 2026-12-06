#!/usr/bin/env python3
"""Offline format check for the proposed EarthCoin authority principals."""

import base64
import binascii
import re
import sys
import zlib


def parse_principal(text: str) -> bytes:
    if not re.fullmatch(r"[a-z2-7]{1,5}(?:-[a-z2-7]{1,5})*", text):
        raise ValueError("use a lowercase, hyphenated ICP principal")

    encoded = text.replace("-", "")
    try:
        raw = base64.b32decode(encoded.upper() + "=" * (-len(encoded) % 8))
    except binascii.Error as exc:
        raise ValueError("invalid principal encoding") from exc

    if len(raw) < 4 or len(raw) > 33:
        raise ValueError("invalid principal length")
    checksum, principal = raw[:4], raw[4:]
    expected = zlib.crc32(principal).to_bytes(4, "big")
    canonical = base64.b32encode(raw).decode("ascii").lower().rstrip("=")
    canonical = "-".join(canonical[i : i + 5] for i in range(0, len(canonical), 5))
    if checksum != expected or text != canonical:
        raise ValueError("invalid checksum or non-canonical principal")
    if principal in (b"", b"\x04"):
        raise ValueError("the management and anonymous principals cannot be authorities")
    return principal


def main() -> int:
    print("EarthCoin authority format check — offline, no deployment")
    print("Enter PUBLIC principal IDs only. Never enter private keys or seed phrases.")
    try:
        mint = parse_principal(input("Mint governance principal: ").strip())
        controller = parse_principal(input("Canister controller governance principal: ").strip())
    except (ValueError, EOFError) as exc:
        print(f"Cannot validate principals: {exc or 'input ended'}", file=sys.stderr)
        return 1
    if mint == controller:
        print("The mint and controller principals must be different.", file=sys.stderr)
        return 1

    print("Formats are valid and the principals are different. No settings were saved.")
    print("This does not verify ownership, multisig membership, permissions, or on-chain status.")
    print("The 1B cap and disabled issuance are not implemented or enforced by this check.")
    print("Do not deploy until the supply controls, release schedule, fee and authorities are reviewed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
