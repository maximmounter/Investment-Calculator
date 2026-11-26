# InvestPlan

An investment calculator & planner built with Next.js, TypeScript, Tailwind CSS and Recharts.

**Tools**
- **Growth calculator** — starting amount + monthly contributions, compounding monthly, with inflation-adjusted totals, a chart and a year-by-year table.
- **Goal planner** — monthly amount needed to hit a target by a deadline, and how long it takes at a given monthly amount.
- **Retirement** — how long savings last with inflation-adjusted withdrawals, plus a 4% rule check.

All math lives in `src/lib/finance.ts`.

## Run locally
```bash
npm install
npm run dev   # http://localhost:3000
```

## Deploy
Import the GitHub repo at https://vercel.com/new — Vercel detects Next.js automatically; no settings needed. Every push to `main` redeploys.

_Estimates only, not financial advice._
