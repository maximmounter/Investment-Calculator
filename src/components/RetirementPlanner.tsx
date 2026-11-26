"use client";

import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compact, drawdown, money } from "@/lib/finance";
import { Card, Field, Stat } from "./ui";

export default function RetirementPlanner() {
  const [balance, setBalance] = useState(1000000);
  const [age, setAge] = useState(65);
  const [spend, setSpend] = useState(45000);
  const [rate, setRate] = useState(5);
  const [inflation, setInflation] = useState(2.5);

  const { rows, depletedAge } = useMemo(
    () => drawdown(balance, Math.round(age), spend, rate, inflation),
    [balance, age, spend, rate, inflation],
  );
  const withdrawalRate = balance > 0 ? (spend / balance) * 100 : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Retirement drawdown</h2>
        <Field label="Savings at retirement" prefix="$" value={balance} onChange={setBalance} step={10000} />
        <Field label="Retirement age" value={age} onChange={setAge} min={30} max={100} />
        <Field label="Annual spending (today's $)" prefix="$" value={spend} onChange={setSpend} step={1000} />
        <Field label="Return during retirement" suffix="%" value={rate} onChange={setRate} step={0.5} />
        <Field label="Inflation" suffix="%" value={inflation} onChange={setInflation} step={0.1} />
      </Card>

      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat
            label="Money lasts until"
            value={depletedAge ? `Age ${depletedAge}` : "110+"}
            hint={depletedAge ? `${depletedAge - Math.round(age)} years of income` : "Never runs out in this scenario"}
            accent
          />
          <Stat
            label="Withdrawal rate"
            value={`${withdrawalRate.toFixed(1)}%`}
            hint={withdrawalRate <= 4 ? "At or below the classic 4% rule" : "Above the classic 4% rule"}
          />
          <Stat label="4% rule income" value={money(balance * 0.04)} hint="First-year withdrawal" />
        </div>
        <Card>
          <h3 className="mb-3 font-semibold">Portfolio balance by age</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows} margin={{ left: 8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="age" />
                <YAxis tickFormatter={(v) => `$${compact(v)}`} width={60} />
                <Tooltip formatter={(v) => money(Number(v))} labelFormatter={(a) => `Age ${a}`} />
                <Line type="monotone" dataKey="balance" name="Balance" stroke="#059669" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
