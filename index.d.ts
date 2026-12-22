export interface Allocation {
  label: string;
  percent: number;
  vestingMonths?: number;
  cliffMonths?: number;
}

export interface TokenConfig {
  name?: string;
  symbol?: string;
  decimals?: number;
  totalSupply?: number | string;
  maxSupply?: number | string;
  mintable?: boolean;
  owner?: { type: "eoa" | "multisig" | "timelock" | "renounced" };
  allocations?: Allocation[];
  liquidity?: { percent?: number; lockMonths?: number };
  audit?: { done: boolean; by?: string };
  chain?: string;
}

export interface Issue {
  severity: "error" | "warning" | "info";
  id: string;
  message: string;
}

export interface CheckResult {
  score: number;
  grade: "A" | "B" | "C" | "D" | "F";
  passed: boolean;
  issues: Issue[];
}

export declare function check(config: TokenConfig): CheckResult;
