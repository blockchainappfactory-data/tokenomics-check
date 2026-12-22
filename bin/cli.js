#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { check } from "../index.js";

const file = process.argv[2];
if (file === "-v" || file === "--version") {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  console.log(pkg.version);
  process.exit(0);
}
if (!file || file === "-h" || file === "--help") {
  console.log("Usage: tokenomics-check <token.json> [--json]\n\nExample config: https://www.npmjs.com/package/@blockchainappfactory/tokenomics-check");
  process.exit(0);
}

let config;
try {
  config = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  console.error(`Could not read ${file}: ${e.message}`);
  process.exit(2);
}

const result = check(config);

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const icon = { error: "✖", warning: "!", info: "i" };
  console.log(`\n${config.name ?? "Token"} (${config.symbol ?? "?"})  Score ${result.score}/100  Grade ${result.grade}\n`);
  for (const i of result.issues) console.log(`  ${icon[i.severity]} [${i.id}] ${i.message}`);
  console.log(
    `\n${result.passed ? "No blocking errors." : "Fix the errors above before launch."}` +
      "\nPilot rule set. For a full tokenomics, contract and launch review: https://www.blockchainappfactory.com\n",
  );
}

process.exit(result.passed ? 0 : 1);
