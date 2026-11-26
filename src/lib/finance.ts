// Core investment math. All rates are annual percentages (e.g. 7 = 7%).
// Compounding and contributions are monthly.

export type YearRow = {
  year: number;
  contributed: number; // total money put in so far (incl. initial)
  balance: number; // nominal balance
  growth: number; // balance - contributed
  realBalance: number; // balance in today's dollars
};

export type GrowthInput = {
  initial: number;
  monthly: number;
  annualRate: number;
  years: number;
  inflation: number;
  contributionIncrease: number; // % raise in monthly contribution each year
};

export function projectGrowth(i: GrowthInput): YearRow[] {
  const r = i.annualRate / 100 / 12;
  const rows: YearRow[] = [
    { year: 0, contributed: i.initial, balance: i.initial, growth: 0, realBalance: i.initial },
  ];
  let balance = i.initial;
  let contributed = i.initial;
  let monthly = i.monthly;
  for (let y = 1; y <= i.years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + r) + monthly;
      contributed += monthly;
    }
    const real = balance / Math.pow(1 + i.inflation / 100, y);
    rows.push({ year: y, contributed, balance, growth: balance - contributed, realBalance: real });
    monthly *= 1 + i.contributionIncrease / 100;
  }
  return rows;
}

/** Monthly contribution needed to reach `goal` in `years`, starting from `initial`. */
export function requiredMonthly(goal: number, initial: number, annualRate: number, years: number): number {
  const n = years * 12;
  if (n <= 0) return Math.max(0, goal - initial);
  const r = annualRate / 100 / 12;
  const fvInitial = initial * Math.pow(1 + r, n);
  const remaining = goal - fvInitial;
  if (remaining <= 0) return 0;
  if (r === 0) return remaining / n;
  return (remaining * r) / (Math.pow(1 + r, n) - 1);
}

/** Months until `goal` is reached with a given monthly contribution, or null if > 100 years. */
export function monthsToGoal(goal: number, initial: number, monthly: number, annualRate: number): number | null {
  const r = annualRate / 100 / 12;
  let b = initial;
  for (let m = 0; m <= 1200; m++) {
    if (b >= goal) return m;
    b = b * (1 + r) + monthly;
  }
  return null;
}

export type DrawdownRow = { age: number; balance: number; withdrawal: number };

/**
 * Retirement drawdown: withdraw an inflation-adjusted annual amount (start of year),
 * the rest grows at the expected return. Stops at age 110 or when money runs out.
 */
export function drawdown(
  startBalance: number,
  startAge: number,
  annualWithdrawal: number,
  annualRate: number,
  inflation: number,
): { rows: DrawdownRow[]; depletedAge: number | null } {
  const rows: DrawdownRow[] = [{ age: startAge, balance: startBalance, withdrawal: 0 }];
  let balance = startBalance;
  let w = annualWithdrawal;
  for (let age = startAge + 1; age <= 110; age++) {
    const take = Math.min(w, balance);
    balance = (balance - take) * (1 + annualRate / 100);
    rows.push({ age, balance, withdrawal: take });
    if (balance <= 0.5) return { rows, depletedAge: age };
    w *= 1 + inflation / 100;
  }
  return { rows, depletedAge: null };
}

export const money = (n: number) =>
  n.toLocaleString("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });

export const compact = (n: number) =>
  n.toLocaleString("en-CA", { notation: "compact", maximumFractionDigits: 1 });

export const pct = (n: number, digits = 1) => `${n.toFixed(digits)}%`;
