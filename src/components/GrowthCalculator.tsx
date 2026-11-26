"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compact, money, pct, projectGrowth } from "@/lib/finance";
import { AccountId, FPC, Fund, TYPICAL_MUTUAL_FUND_MER } from "@/lib/canada";
import { AccountNote, AccountPicker } from "./AccountNote";
import { chartTooltip, Field, Headline, Panel, SectionTitle, Stat } from "./ui";

export default function GrowthCalculator({ rate, fund }: { rate: number; fund: Fund | null }) {
  const [account, setAccount] = useState<AccountId>("tfsa");
  const [initial, setInitial] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [years, setYears] = useState(25);
  const [inflation, setInflation] = useState(FPC.inflation);
  const [raise, setRaise] = useState(0);
  const [taxRate, setTaxRate] = useState(30);
  const [showTable, setShowTable] = useState(false);

  const yrs = Math.min(Math.max(Math.round(years), 1), 80);
  const rows = useMemo(
    () =>
      projectGrowth({ initial, monthly, annualRate: rate, years: yrs, inflation, contributionIncrease: raise }),
    [initial, monthly, rate, yrs, inflation, raise],
  );
  const last = rows[rows.length - 1];
  const multiple = last.contributed > 0 ? last.balance / last.contributed : 0;

  // Same plan in a typical ~2% MER mutual fund holding the same mix.
  const mutualFundEnd = useMemo(() => {
    if (!fund) return null;
    const r = rate + fund.mer - TYPICAL_MUTUAL_FUND_MER;
    const mf = projectGrowth({ initial, monthly, annualRate: r, years: yrs, inflation, contributionIncrease: raise });
    return mf[mf.length - 1].balance;
  }, [fund, rate, initial, monthly, yrs, inflation, raise]);

  return (
    <div className="grid gap-12 lg:grid-cols-[280px_1fr] lg:gap-16">
      <aside className="grid grid-cols-2 gap-x-6 gap-y-5 lg:block lg:space-y-6">
        <AccountPicker value={account} onChange={setAccount} />
        <Field label="Starting amount" prefix="$" value={initial} onChange={setInitial} step={1000} />
        <Field label="Monthly contribution" prefix="$" value={monthly} onChange={setMonthly} step={50} />
        <Field label="Years invested" suffix="years" value={years} onChange={setYears} min={1} max={80} />
        <Field label="Inflation" suffix="%" value={inflation} onChange={setInflation} step={0.1} />
        <Field label="Yearly contribution raise" suffix="%" value={raise} onChange={setRaise} step={0.5} />
        {account === "rrsp" && (
          <Field label="Your marginal tax rate" suffix="%" value={taxRate} onChange={setTaxRate} step={1} max={60} />
        )}
      </aside>

      <section className="min-w-0 space-y-12">
        <Headline
          lead={
            <>
              Invest {money(monthly)} a month{fund ? ` in ${fund.ticker}` : ""} on top of {money(initial)}, and in {yrs}{" "}
              years it could be worth
            </>
          }
          figure={money(last.balance)}
          after={`That's ${multiple.toFixed(1)}× everything you put in, at ${pct(rate)} a year after fees.`}
        />

        <div className="grid gap-8 border-y border-line py-8 sm:grid-cols-3">
          <Stat label="You contribute" value={money(last.contributed)} />
          <Stat label="Growth earned" value={money(last.growth)} tone="sage" />
          <Stat
            label="In today's dollars"
            value={money(last.realBalance)}
            hint={`What it would buy today, after ${inflation}% yearly inflation.`}
          />
        </div>

        <AccountNote account={account} initial={initial} monthly={monthly} years={yrs} taxRate={taxRate} />

        {fund && mutualFundEnd !== null && (
          <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <SectionTitle>What low fees are worth</SectionTitle>
              <p className="max-w-xl text-sm leading-relaxed text-mist">
                The same plan in a typical bank or advisor mutual fund charging about {TYPICAL_MUTUAL_FUND_MER}% a year
                would end at {money(mutualFundEnd)}. {fund.ticker}&apos;s {pct(fund.mer, 2)} MER keeps the difference
                in your account.
              </p>
            </div>
            <Stat label={`Kept by choosing ${fund.ticker}`} value={money(last.balance - mutualFundEnd)} tone="sage" />
          </div>
        )}

        <div>
          <SectionTitle>How it builds</SectionTitle>
          <div className="mb-3 flex gap-6 text-xs text-mist">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#3a4d6e]" /> Your contributions
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-gold" /> Growth
            </span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rows} margin={{ left: 0, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c8a96a" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#c8a96a" stopOpacity={0.12} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#26344d" strokeDasharray="2 4" vertical={false} />
                <XAxis
                  dataKey="year"
                  tickFormatter={(y) => `Yr ${y}`}
                  stroke="#8e9aae"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: "#26344d" }}
                />
                <YAxis
                  tickFormatter={(v) => `$${compact(v)}`}
                  width={56}
                  stroke="#8e9aae"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip {...chartTooltip} formatter={(v) => money(Number(v))} labelFormatter={(y) => `Year ${y}`} />
                <Area type="monotone" dataKey="contributed" name="Contributions" stackId="1" stroke="#5b6e8c" fill="#3a4d6e" fillOpacity={0.6} />
                <Area type="monotone" dataKey="growth" name="Growth" stackId="1" stroke="#c8a96a" strokeWidth={1.5} fill="url(#gold)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <button
            onClick={() => setShowTable((s) => !s)}
            className="text-sm text-gold-soft underline decoration-gold/40 underline-offset-4 hover:decoration-gold"
            aria-expanded={showTable}
          >
            {showTable ? "Hide year-by-year breakdown" : "Show year-by-year breakdown"}
          </button>
          {showTable && (
            <Panel className="mt-4 overflow-x-auto p-0">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-left text-mist">
                  <tr className="border-b border-line">
                    <th className="px-5 py-3 font-normal">Year</th>
                    <th className="px-5 py-3 text-right font-normal">Contributed</th>
                    <th className="px-5 py-3 text-right font-normal">Growth</th>
                    <th className="px-5 py-3 text-right font-normal">Balance</th>
                    <th className="px-5 py-3 text-right font-normal">Today&apos;s dollars</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(1).map((r) => (
                    <tr key={r.year} className="border-b border-line/50 last:border-0">
                      <td className="px-5 py-2 text-mist">{r.year}</td>
                      <td className="px-5 py-2 text-right">{money(r.contributed)}</td>
                      <td className="px-5 py-2 text-right text-sage">{money(r.growth)}</td>
                      <td className="px-5 py-2 text-right text-gold-soft">{money(r.balance)}</td>
                      <td className="px-5 py-2 text-right text-mist">{money(r.realBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          )}
        </div>
      </section>
    </div>
  );
}
