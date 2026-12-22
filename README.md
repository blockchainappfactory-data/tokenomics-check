# tokenomics-check

Catch common token and tokenomics mistakes **before launch**: supply and cap, allocations, insider vesting, liquidity lock, contract ownership and audits.

A pilot rule set by [Blockchain App Factory](https://www.blockchainappfactory.com/), from experience with 90+ token launches.

## Quick start

```bash
npx @blockchainappfactory/tokenomics-check token.json
```

```
Example Token (EXMPL)  Score 32/100  Grade F

  ✖ [INSIDER_NO_VESTING] "Investors" has no vesting. Unvested insider tokens are a common dump risk.
  ! [UNCAPPED_MINT] Token is mintable with no max supply. Buyers and listing teams treat unlimited minting as a red flag.
  ! [TEAM_HIGH] Team and advisors hold 25%. Above 20% often worries investors and exchanges.
  ! [SHORT_CLIFF] "Team" has a cliff under 6 months.
  ! [LIQUIDITY_LOCK_SHORT] Liquidity is locked for under 6 months.
  ! [OWNER_EOA] Contract is controlled by a single wallet. Use a multisig or timelock.
  ! [NO_AUDIT] No smart contract audit recorded.
```

The CLI exits with code `1` when there are errors, so you can use it in CI. Add `--json` for machine-readable output.

## Config file

```json
{
  "name": "Example Token",
  "symbol": "EXMPL",
  "decimals": 18,
  "totalSupply": 100000000,
  "maxSupply": 100000000,
  "mintable": false,
  "owner": { "type": "multisig" },
  "allocations": [
    { "label": "Team", "percent": 15, "vestingMonths": 36, "cliffMonths": 12 },
    { "label": "Investors", "percent": 15, "vestingMonths": 24, "cliffMonths": 6 },
    { "label": "Community", "percent": 50 },
    { "label": "Liquidity", "percent": 20 }
  ],
  "liquidity": { "lockMonths": 12 },
  "audit": { "done": true }
}
```

`owner.type` is one of `eoa`, `multisig`, `timelock` or `renounced`. Allocations labelled team, founders, advisors, investors, seed, private, strategic or core are treated as insider allocations.

## API

```bash
npm install @blockchainappfactory/tokenomics-check
```

```js
import { check } from "@blockchainappfactory/tokenomics-check";

const { score, grade, passed, issues } = check(config);
```

TypeScript types are included.

## What it checks

| Rule | Severity |
| --- | --- |
| Name, symbol and decimals are valid | error / warning |
| Supply > 0, cap ≥ supply | error |
| Mintable without a cap | warning |
| Allocations add up to 100% | error |
| Team and advisors over 20% | warning |
| Insider allocation with no vesting | error |
| Insider cliff under 6 months | warning |
| Liquidity lock missing or under 6 months | warning |
| Single-wallet (EOA) ownership | warning |
| No audit | warning |

Score: 100, minus 20 per error and 8 per warning.

## Pilot scope

This package checks your **plan**, not your deployed contract. It does not read on-chain code, simulate unlocks, model token price or circulating supply, or check post-quantum readiness.

For a full review of tokenomics, smart contracts and launch plan, [talk to Blockchain App Factory](https://www.blockchainappfactory.com/).

## Related

- [blockchain-quantum-readiness](https://www.npmjs.com/package/blockchain-quantum-readiness): post-quantum status of 19 blockchains
- [Web3 Token Starter Kit](https://github.com/blockchainappfactory-data/web3-token-starter-kit): a minimal ERC-20 pilot

## License

MIT
