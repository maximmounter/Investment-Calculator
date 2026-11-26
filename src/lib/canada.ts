// Canadian data used across the planner. Update these once a year.

/**
 * FP Canada / Institute of Financial Planning — 2026 Projection Assumption Guidelines.
 * Long-term (10+ year) gross returns, before fees. Effective April 30, 2026.
 */
export const FPC = {
  year: 2026,
  inflation: 2.1,
  shortTerm: 2.4,
  fixedIncome: 3.2,
  canada: 6.4,
  us: 6.6,
  intl: 6.6,
  em: 7.5,
};

/** Approximate allocation as % of the whole fund (sums to 100). */
export type Mix = { canada: number; us: number; intl: number; em: number; bonds: number };

export type Category =
  | "All-in-one"
  | "Canadian stocks"
  | "U.S. stocks"
  | "Nasdaq-100"
  | "International stocks"
  | "Emerging markets"
  | "Global ex-Canada"
  | "Bonds";

export const CATEGORIES: Category[] = [
  "All-in-one",
  "Canadian stocks",
  "U.S. stocks",
  "Nasdaq-100",
  "International stocks",
  "Emerging markets",
  "Global ex-Canada",
  "Bonds",
];

export type Fund = {
  id: string;
  ticker: string;
  name: string;
  issuer: string;
  category: Category;
  kind: "ETF" | "Index mutual fund";
  mer: number; // %
  mix: Mix;
  equity: number; // % stocks
  hedged?: boolean;
  shortTerm?: boolean;
};

const m = (canada: number, us: number, intl: number, em: number, bonds = 0): Mix => ({ canada, us, intl, em, bonds });
const scale = (eq: Mix, equity: number): Mix => {
  const k = equity / 100;
  return m(eq.canada * k, eq.us * k, eq.intl * k, eq.em * k, 100 - equity);
};

// Equity sleeves of the all-in-one families (approximate, issuer pages / Cboe Canada, 2026)
const VANGUARD = m(30, 45, 18, 7);
const ISHARES = m(25, 45, 25, 5);
const BMO = m(25, 48, 21, 6);

type Row = [ticker: string, name: string, issuer: string, category: Category, mer: number, mix: Mix, extra?: Partial<Fund>];

const allInOne = (issuer: string, eq: Mix, list: [string, string, number, number][]): Row[] =>
  list.map(([t, n, equity, mer]) => [t, n, issuer, "All-in-one", mer, scale(eq, equity)]);

const CA = m(100, 0, 0, 0);
const US = m(0, 100, 0, 0);
const INTL = m(0, 0, 100, 0);
const EM = m(0, 0, 0, 100);
const BONDS = m(0, 0, 0, 0, 100);

// MERs from issuer pages, Cboe Canada, MoneySense and Morningstar (checked 2026).
const ROWS: Row[] = [
  ...allInOne("Vanguard", VANGUARD, [
    ["VEQT", "Vanguard All-Equity ETF Portfolio", 100, 0.24],
    ["VGRO", "Vanguard Growth ETF Portfolio", 80, 0.24],
    ["VBAL", "Vanguard Balanced ETF Portfolio", 60, 0.24],
    ["VCNS", "Vanguard Conservative ETF Portfolio", 40, 0.25],
  ]),
  ...allInOne("iShares", ISHARES, [
    ["XEQT", "iShares Core Equity ETF Portfolio", 100, 0.2],
    ["XGRO", "iShares Core Growth ETF Portfolio", 80, 0.2],
    ["XBAL", "iShares Core Balanced ETF Portfolio", 60, 0.19],
    ["XCNS", "iShares Core Conservative Balanced ETF Portfolio", 40, 0.19],
  ]),
  ...allInOne("BMO", BMO, [
    ["ZEQT", "BMO All-Equity ETF", 100, 0.18],
    ["ZGRO", "BMO Growth ETF", 80, 0.18],
    ["ZBAL", "BMO Balanced ETF", 60, 0.18],
    ["ZCON", "BMO Conservative ETF", 40, 0.18],
  ]),
  ["HEQT", "Global X All-Equity Asset Allocation ETF", "Global X", "All-in-one", 0.24, m(20, 46, 25, 9)],

  ["XIC", "iShares Core S&P/TSX Capped Composite Index ETF", "iShares", "Canadian stocks", 0.06, CA],
  ["VCN", "Vanguard FTSE Canada All Cap Index ETF", "Vanguard", "Canadian stocks", 0.06, CA],
  ["ZCN", "BMO S&P/TSX Capped Composite Index ETF", "BMO", "Canadian stocks", 0.06, CA],
  ["XIU", "iShares S&P/TSX 60 Index ETF", "iShares", "Canadian stocks", 0.18, CA],
  ["ZIU", "BMO S&P/TSX 60 Index ETF", "BMO", "Canadian stocks", 0.14, CA],
  ["TDB900", "TD Canadian Index Fund – e-Series", "TD", "Canadian stocks", 0.22, CA, { kind: "Index mutual fund" }],

  ["VFV", "Vanguard S&P 500 Index ETF", "Vanguard", "U.S. stocks", 0.09, US],
  ["XUS", "iShares Core S&P 500 Index ETF", "iShares", "U.S. stocks", 0.09, US],
  ["ZSP", "BMO S&P 500 Index ETF", "BMO", "U.S. stocks", 0.09, US],
  ["XUU", "iShares Core S&P U.S. Total Market Index ETF", "iShares", "U.S. stocks", 0.07, US],
  ["VUN", "Vanguard U.S. Total Market Index ETF", "Vanguard", "U.S. stocks", 0.17, US],
  ["TDB902", "TD U.S. Index Fund – e-Series", "TD", "U.S. stocks", 0.28, US, { kind: "Index mutual fund" }],

  ["QQC", "Invesco NASDAQ 100 Index ETF", "Invesco", "Nasdaq-100", 0.21, US],
  ["ZNQ", "BMO NASDAQ 100 Equity Index ETF", "BMO", "Nasdaq-100", 0.39, US],
  ["ZQQ", "BMO NASDAQ 100 Equity Hedged to CAD Index ETF", "BMO", "Nasdaq-100", 0.39, US, { hedged: true }],
  ["XQQ", "iShares NASDAQ 100 Index ETF (CAD-Hedged)", "iShares", "Nasdaq-100", 0.39, US, { hedged: true }],

  ["XEF", "iShares Core MSCI EAFE IMI Index ETF", "iShares", "International stocks", 0.23, INTL],
  ["VIU", "Vanguard FTSE Developed All Cap ex North America Index ETF", "Vanguard", "International stocks", 0.23, INTL],
  ["TPE", "TD International Equity Index ETF", "TD", "International stocks", 0.19, INTL],
  ["TDB911", "TD International Index Fund – e-Series", "TD", "International stocks", 0.39, INTL, { kind: "Index mutual fund" }],

  ["XEC", "iShares Core MSCI Emerging Markets IMI Index ETF", "iShares", "Emerging markets", 0.28, EM],
  ["VEE", "Vanguard FTSE Emerging Markets All Cap Index ETF", "Vanguard", "Emerging markets", 0.26, EM],
  ["ZEM", "BMO MSCI Emerging Markets Index ETF", "BMO", "Emerging markets", 0.27, EM],

  ["XAW", "iShares Core MSCI All Country World ex Canada Index ETF", "iShares", "Global ex-Canada", 0.22, m(0, 63, 27, 10)],
  ["VXC", "Vanguard FTSE Global All Cap ex Canada Index ETF", "Vanguard", "Global ex-Canada", 0.22, m(0, 62, 28, 10)],

  ["ZAG", "BMO Aggregate Bond Index ETF", "BMO", "Bonds", 0.09, BONDS],
  ["VAB", "Vanguard Canadian Aggregate Bond Index ETF", "Vanguard", "Bonds", 0.09, BONDS],
  ["XBB", "iShares Core Canadian Universe Bond Index ETF", "iShares", "Bonds", 0.1, BONDS],
  ["TDB", "TD Canadian Aggregate Bond Index ETF", "TD", "Bonds", 0.08, BONDS],
  ["XSB", "iShares Core Canadian Short Term Bond Index ETF", "iShares", "Bonds", 0.1, BONDS, { shortTerm: true }],
  ["TDB909", "TD Canadian Bond Index Fund – e-Series", "TD", "Bonds", 0.39, BONDS, { kind: "Index mutual fund" }],
];

export const FUNDS: Fund[] = ROWS.map(([ticker, name, issuer, category, mer, mix, extra]) => ({
  id: ticker,
  ticker,
  name,
  issuer,
  category,
  kind: "ETF",
  mer,
  mix,
  equity: Math.round(100 - mix.bonds),
  ...extra,
}));

export const findFund = (id: string) => FUNDS.find((f) => f.id === id) ?? null;

/** Gross expected return for a fund's mix using the FP Canada assumptions. */
export function grossReturn(f: Fund): number {
  const x = f.mix;
  const bondRate = f.shortTerm ? (FPC.shortTerm + FPC.fixedIncome) / 2 : FPC.fixedIncome;
  return (x.canada * FPC.canada + x.us * FPC.us + x.intl * FPC.intl + x.em * FPC.em + x.bonds * bondRate) / 100;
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
