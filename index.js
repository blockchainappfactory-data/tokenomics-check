/**
 * tokenomics-check: catch common token and tokenomics mistakes before launch.
 * Pilot rule set by Blockchain App Factory (https://www.blockchainappfactory.com).
 */

const INSIDER = /\b(team|founders?|advisors?|investors?|seed|private|strategic|core)\b/i;
const TEAM = /\b(team|founders?|advisors?|core)\b/i;

const PENALTY = { error: 20, warning: 8, info: 0 };

/**
 * @param {import("./index.d.ts").TokenConfig} config
 * @returns {import("./index.d.ts").CheckResult}
 */
export function check(config = {}) {
  const issues = [];
  const add = (severity, id, message) => issues.push({ severity, id, message });

  const { name, symbol, decimals, totalSupply, maxSupply, mintable, owner, allocations, liquidity, audit } = config;

  // Basics
  if (!name || String(name).trim().length < 2) add("error", "NAME_MISSING", "Token name is missing or too short.");
  if (!symbol) add("error", "SYMBOL_MISSING", "Token symbol is missing.");
  else if (!/^[A-Z0-9]{2,6}$/.test(symbol))
    add("warning", "SYMBOL_FORMAT", "Symbol should be 2–6 uppercase letters or digits so exchanges and wallets display it cleanly.");

  if (decimals === undefined) add("warning", "DECIMALS_MISSING", "Decimals not set; most EVM tokens use 18.");
  else if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18)
    add("error", "DECIMALS_RANGE", "Decimals must be a whole number from 0 to 18.");

  // Supply
  const total = Number(totalSupply);
  if (!(total > 0)) add("error", "SUPPLY_INVALID", "Total supply must be greater than zero.");
  if (maxSupply !== undefined && Number(maxSupply) < total)
    add("error", "CAP_BELOW_SUPPLY", "Max supply is lower than total supply.");
  if (mintable && maxSupply === undefined)
    add("warning", "UNCAPPED_MINT", "Token is mintable with no max supply. Buyers and listing teams treat unlimited minting as a red flag.");

  // Allocations
  if (!Array.isArray(allocations) || allocations.length === 0) {
    add("warning", "ALLOC_MISSING", "No allocation table provided; tokenomics can't be reviewed.");
  } else {
    const sum = allocations.reduce((s, a) => s + Number(a.percent || 0), 0);
    if (Math.abs(sum - 100) > 0.01) add("error", "ALLOC_SUM", `Allocations add up to ${+sum.toFixed(2)}%, not 100%.`);

    const team = allocations.filter((a) => TEAM.test(a.label)).reduce((s, a) => s + Number(a.percent || 0), 0);
    if (team > 20) add("warning", "TEAM_HIGH", `Team and advisors hold ${team}%. Above 20% often worries investors and exchanges.`);

    for (const a of allocations) {
      if (!INSIDER.test(a.label)) continue;
      if (!a.vestingMonths) add("error", "INSIDER_NO_VESTING", `"${a.label}" has no vesting. Unvested insider tokens are a common dump risk.`);
      else if ((a.cliffMonths ?? 0) < 6)
        add("warning", "SHORT_CLIFF", `"${a.label}" has a cliff under 6 months.`);
    }
  }

  // Liquidity
  if (!liquidity || liquidity.lockMonths === undefined)
    add("warning", "LIQUIDITY_LOCK_UNKNOWN", "No liquidity lock specified.");
  else if (liquidity.lockMonths < 6) add("warning", "LIQUIDITY_LOCK_SHORT", "Liquidity is locked for under 6 months.");

  // Control and security
  if (!owner?.type) add("warning", "OWNER_UNKNOWN", "Contract owner type not specified.");
  else if (owner.type === "eoa")
    add("warning", "OWNER_EOA", "Contract is controlled by a single wallet. Use a multisig or timelock.");

  if (!audit?.done) add("warning", "NO_AUDIT", "No smart contract audit recorded.");

  add("info", "QUANTUM_AGILITY", "Not checked in this pilot: whether signature verification can be upgraded to post-quantum schemes.");

  const score = Math.max(0, 100 - issues.reduce((s, i) => s + PENALTY[i.severity], 0));
  const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "F";
  const order = { error: 0, warning: 1, info: 2 };
  issues.sort((a, b) => order[a.severity] - order[b.severity]);

  return { score, grade, passed: !issues.some((i) => i.severity === "error"), issues };
}
