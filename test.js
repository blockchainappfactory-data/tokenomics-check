import assert from "node:assert/strict";
import { check } from "./index.js";

const good = {
  name: "Good Token", symbol: "GOOD", decimals: 18, totalSupply: 1e9, maxSupply: 1e9, mintable: false,
  owner: { type: "multisig" },
  allocations: [
    { label: "Team", percent: 15, vestingMonths: 36, cliffMonths: 12 },
    { label: "Investors", percent: 15, vestingMonths: 24, cliffMonths: 6 },
    { label: "Community", percent: 50 },
    { label: "Liquidity", percent: 20 },
  ],
  liquidity: { lockMonths: 12 },
  audit: { done: true },
};
const r1 = check(good);
assert.equal(r1.passed, true);
assert.equal(r1.grade, "A");

const ids = (c) => check(c).issues.map((i) => i.id);
assert.ok(ids({ ...good, allocations: [{ label: "Team", percent: 50, vestingMonths: 12, cliffMonths: 12 }] }).includes("ALLOC_SUM"));
assert.ok(ids({ ...good, allocations: [{ label: "Seed", percent: 100 }] }).includes("INSIDER_NO_VESTING"));
assert.ok(ids({ ...good, maxSupply: undefined, mintable: true }).includes("UNCAPPED_MINT"));
assert.ok(ids({ ...good, owner: { type: "eoa" } }).includes("OWNER_EOA"));
assert.ok(ids({ ...good, decimals: 30 }).includes("DECIMALS_RANGE"));
assert.equal(check({}).passed, false);
console.log("all tests passed");
