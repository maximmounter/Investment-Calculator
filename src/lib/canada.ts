// Canadian data used across the planner. Update these once a year.

/**
 * FP Canada / Institute of Financial Planning — 2026 Projection Assumption Guidelines.
 * Long-term (10+ year) gross returns, before fees. Effective April 30, 2026.
 */
export const FPC = {
  year: 2026,
  inflation: 2.1,
  fixedIncome: 3.2,
  canada: 6.4,
  us: 6.6,
  intl: 6.6,
  em: 7.5,
};

/** Approximate equity split by region, as % of the equity sleeve (sums to 100). */
type Regions = { canada: number; us: number; intl: number; em: number };

export type Fund = {
  id: string;
  ticker: string;
  name: string;
  issuer: "Vanguard" | "iShares" | "BMO";
  equity: number; // % stocks; the rest is bonds
  mer: number; // %
  regions: Regions;
};

// Equity sleeves (approximate, from issuer pages / Cboe Canada, 2026)
const VANGUARD: Regions = { canada: 30, us: 45, intl: 18, em: 7 };
const ISHARES: Regions = { canada: 25, us: 45, intl: 25, em: 5 };
const BMO: Regions = { canada: 25, us: 48, intl: 21, em: 6 };

const family = (
  issuer: Fund["issuer"],
  regions: Regions,
  list: [string, string, number, number][],
): Fund[] =>
  list.map(([ticker, name, equity, mer]) => ({ id: ticker, ticker, name, issuer, equity, mer, regions }));

// MERs as published by issuers (checked June 2026). Vanguard cut its management fee to 0.17%
// in Nov 2025; its published MERs will fall once the next fiscal-year figures are released.
export const FUNDS: Fund[] = [
  ...family("Vanguard", VANGUARD, [
    ["VEQT", "Vanguard All-Equity ETF Portfolio", 100, 0.24],
    ["VGRO", "Vanguard Growth ETF Portfolio", 80, 0.24],
    ["VBAL", "Vanguard Balanced ETF Portfolio", 60, 0.24],
    ["VCNS", "Vanguard Conservative ETF Portfolio", 40, 0.25],
  ]),
  ...family("iShares", ISHARES, [
    ["XEQT", "iShares Core Equity ETF Portfolio", 100, 0.2],
    ["XGRO", "iShares Core Growth ETF Portfolio", 80, 0.2],
    ["XBAL", "iShares Core Balanced ETF Portfolio", 60, 0.19],
    ["XCNS", "iShares Core Conservative Balanced ETF Portfolio", 40, 0.19],
  ]),
  ...family("BMO", BMO, [
    ["ZEQT", "BMO All-Equity ETF", 100, 0.18],
    ["ZGRO", "BMO Growth ETF", 80, 0.18],
    ["ZBAL", "BMO Balanced ETF", 60, 0.18],
    ["ZCON", "BMO Conservative ETF", 40, 0.18],
  ]),
];

export const MIX_LABEL: Record<number, string> = {
  100: "All equity",
  80: "Growth (80/20)",
  60: "Balanced (60/40)",
  40: "Conservative (40/60)",
};

/** Gross expected return for a fund's mix using the FP Canada assumptions. */
export function grossReturn(f: Fund): number {
  const e = f.equity / 100;
  const r = f.regions;
  const equityReturn = (r.canada * FPC.canada + r.us * FPC.us + r.intl * FPC.intl + r.em * FPC.em) / 100;
  return e * equityReturn + (1 - e) * FPC.fixedIncome;
}

export const netReturn = (f: Fund) => grossReturn(f) - f.mer;

/** Typical advisor-sold mutual fund MER used for the fee comparison. */
export const TYPICAL_MUTUAL_FUND_MER = 2.0;

export type AccountId = "tfsa" | "rrsp" | "fhsa" | "nonreg";

export const ACCOUNTS: { id: AccountId; label: string }[] = [
  { id: "tfsa", label: "TFSA" },
  { id: "rrsp", label: "RRSP" },
  { id: "fhsa", label: "FHSA" },
  { id: "nonreg", label: "Non-registered" },
];

/** CRA limits for 2026. */
export const LIMITS = {
  tfsaAnnual: 7000,
  tfsaCumulative: 109000, // if 18+ and resident since 2009
  rrspMax: 33810, // or 18% of 2025 earned income, whichever is lower
  fhsaAnnual: 8000,
  fhsaLifetime: 40000,
};
