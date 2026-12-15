#!/usr/bin/env bash
# check-doc-claims.sh - fail the build if a known-false claim comes back.
#
# Runs before `npm run build` (the prebuild script), so the Amplify build
# fails instead of publishing it.
set -euo pipefail
cd "$(dirname "$0")/.."

fail=0
scan() { # scan <reason> <pattern>...
  local reason=$1; shift
  local args=()
  for p in "$@"; do args+=(-e "$p"); done
  if grep -rniI "${args[@]}" docs i18n; then
    echo "check-doc-claims: the lines above $reason" >&2
    fail=1
  fi
}

# the chain accepts any valid FIPS-204 ML-DSA-87 signature,
# hedged or deterministic. Deterministic is the libraries' default for
# reproducible signatures and tx hashes, not a chain requirement.
scan "claim the chain rejects hedged ML-DSA signatures" \
  'rejects hedged' \
  'hedged signatures are rejected' \
  'hedged signatures are \*\*not accepted' \
  'hedged signatures are not accepted' \
  'accepts \*\*only deterministic' \
  'accepts only deterministic' \
  'only variant the chain accepts'

# precompiles are not active, the
# qor_ namespace is not served, the PQC route is singular, and v0.53 ignores
# pagination.limit on tx search.
scan "repeat a stale API claim" \
  'Precompiles are available on both' \
  'The `qor_` namespace is available on the' \
  '/pqc/v1/accounts/' \
  'txs?[^ ]*pagination\.limit' \
  'txs?events='

# the Phantom-signature account derivation was removed in SDK
# 0.8.0 because it turned a replayable wallet signature into a spend key. The
# names may appear only in removal notes, which always mention 0.8.0.
if grep -rnI -e 'connectPhantomUnified' -e 'unifiedAccountFromPhantomSignature' \
  -e 'unified_account_from_phantom_signature' -e 'UnifiedAccountFromPhantomSignature' docs i18n | grep -v '0\.8\.0'; then
  echo "check-doc-claims: the lines above present the removed Phantom derivation as usable" >&2
  fail=1
fi

# Every translation must carry the code-21 troubleshooting section.
for f in docs/developer-guide/post-quantum-signing.md \
  i18n/*/docusaurus-plugin-content-docs/current/developer-guide/post-quantum-signing.md; do
  if ! grep -q '{#code-21}' "$f"; then
    echo "check-doc-claims: $f has no {#code-21} section" >&2
    fail=1
  fi
done

# Statements corrected in the v3.3.0 docs pass: each pattern is the old,
# wrong wording (English) or a language-neutral token of it.
scan "repeat a corrected protocol claim" \
  'implements a 5-lane mempool' \
  'to register it on first use' \
  'carrying the proof of possession, signed with the classical key alone' \
  'only the gas-fee and failed-transaction' \
  'burned at the Token Generation Event' \
  'burned at TGE' \
  'burned at the token generation event' \
  'TGE burn happened before genesis' \
  'There is no public gRPC endpoint' \
  'No parameters are changed. Default in code' \
  '(bool, uint8, bytes));'

# The hero and footer carry no release number (the version pages do).
if grep -nE 'Mainnet live</Translate> · v[0-9]|© QoreChain · v[0-9]' src/pages/index.tsx docusaurus.config.ts; then
  echo "check-doc-claims: the lines above hard-code a release number in the hero or footer" >&2
  fail=1
fi

# Every translation must carry the corrected sections (language-neutral tokens).
need() { # need <relative doc path> <fixed string> <reason>
  local rel=$1 tok=$2 why=$3 f
  for f in "docs/$rel" i18n/*/docusaurus-plugin-content-docs/current/"$rel"; do
    # A number such as 588.05 may be written with the decimal comma in a
    # translation (588,05): the same value, so the same check.
    local alt=$tok
    if [[ $f == i18n/* && $tok =~ ^[0-9]+\.[0-9]+$ ]]; then alt=${tok/./,}; fi
    if ! grep -qF -e "$tok" -e "$alt" -- "$f"; then
      echo "check-doc-claims: $f lacks $why" >&2
      fail=1
    fi
  done
}
need appendix/networks.md '{#rpc-history}' 'the public RPC history note'
need appendix/networks.md '17:03 UTC' 'the current genesis time'
need getting-started/first-transaction.md '--key-type eth_secp256k1 --coin-type 60' 'the EVM key-type note'
need getting-started/first-transaction.md '`MsgRegisterPQCKey` (V1)' 'V1 or V2 registration'
need developer-guide/evm-precompiles.md '(bool, uint8, bytes, bool)' 'the four-value pqcKeyStatus decode'
need developer-guide/evm-precompiles.md 'pqcVerify(publicKey, message, signature)' 'the pqcVerify argument-order note'
need user-guide/token-operations.md '588.05' 'the staking_tier_penalty burns'
need architecture/tokenomics.md '`staking_tier_penalty` |' 'the staking_tier_penalty row'
need api-reference/rest-grpc-endpoints.md 'application/grpc-web+proto' 'the gRPC-web note'
need api-reference/json-rpc-eth_-namespace.md '{#gas-charged}' 'the gas floor note'
need architecture/post-quantum-security.md 'MsgExec' 'the authz signer wording'

if [ "$fail" -ne 0 ]; then
  exit 1
fi
echo "check-doc-claims: ok"
