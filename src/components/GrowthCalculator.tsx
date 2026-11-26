"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compact, money, projectGrowth } from "@/lib/finance";
import { Card, Field, Stat } from "./ui";

export default function GrowthCalculator() {
  const [initial, setInitial] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(25);
  const [inflation, setInflation] = useState(2.5);
  const [raise, setRaise] = useState(0);

  const rows = useMemo(
    () =>
      projectGrowth({
        initial,
        monthly,
        annualRate: rate,
        years: Math.min(Math.max(Math.round(years), 1), 80),
        inflation,
        contributionIncrease: raise,
      }),
    [initial, monthly, rate, years, inflation, raise],
  );
  const last = rows[rows.length - 1];

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Your inputs</h2>
        <Field label="Starting amount" prefix="$" value={initial} onChange={setInitial} step={1000} />
        <Field label="Monthly contribution" prefix="$" value={monthly} onChange={setMonthly} step={50} />
        <Field label="Expected annual return" suffix="%" value={rate} onChange={setRate} step={0.5} />
        <Field label="Years to invest" suffix="yrs" value={years} onChange={setYears} min={1} max={80} />
        <Field label="Inflation" suffix="%" value={inflation} onChange={setInflation} step={0.1} />
        <Field label="Yearly contribution increase" suffix="%" value={raise} onChange={setRaise} step={0.5} />
      </Card>

      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Final balance" value={money(last.balance)} accent />
          <Stat label="You contribute" value={money(last.contributed)} />
          <Stat label="Investment growth" value={money(last.growth)} />
        </div>
        <Stat
          label="In today's dollars"
          value={money(last.realBalance)}
          hint={`What ${money(last.balance)} would buy today at ${inflation}% inflation`}
        />
        <Card>
          <h3 className="mb-3 font-semibold">Balance over time</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rows} margin={{ left: 8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="year" tickFormatter={(y) => `Yr ${y}`} />
                <YAxis tickFormatter={(v) => `$${compact(v)}`} width={60} />
                <Tooltip formatter={(v) => money(Number(v))} labelFormatter={(y) => `Year ${y}`} />
                <Legend />
                <Area type="monotone" dataKey="contributed" name="Contributed" stackId="1" stroke="#64748b" fill="#94a3b8" />
                <Area type="monotone" dataKey="growth" name="Growth" stackId="1" stroke="#059669" fill="#34d399" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="overflow-x-auto">
          <h3 className="mb-3 font-semibold">Year by year</h3>
          <table className="w-full text-sm tabular-nums">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="py-1">Year</th>
                <th className="py-1 text-right">Contributed</th>
                <th className="py-1 text-right">Growth</th>
                <th className="py-1 text-right">Balance</th>
                <th className="py-1 text-right">Today&apos;s $</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(1).map((r) => (
                <tr key={r.year} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-1">{r.year}</td>
                  <td className="py-1 text-right">{money(r.contributed)}</td>
                  <td className="py-1 text-right">{money(r.growth)}</td>
                  <td className="py-1 text-right font-medium">{money(r.balance)}</td>
                  <td className="py-1 text-right text-slate-500">{money(r.realBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
