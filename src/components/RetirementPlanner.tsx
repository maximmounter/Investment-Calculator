"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compact, drawdown, money } from "@/lib/finance";
import { FPC, Fund } from "@/lib/canada";
import { chartTooltip, Field, Headline, SectionTitle, Stat } from "./ui";

export default function RetirementPlanner({ rate, fund }: { rate: number; fund: Fund | null }) {
  const [balance, setBalance] = useState(1000000);
  const [age, setAge] = useState(65);
  const [spend, setSpend] = useState(45000);
  const [inflation, setInflation] = useState(FPC.inflation);

  const startAge = Math.round(age);
  const { rows, depletedAge } = useMemo(
    () => drawdown(balance, startAge, spend, rate, inflation),
    [balance, startAge, spend, rate, inflation],
  );
  const withdrawalRate = balance > 0 ? (spend / balance) * 100 : 0;

  return (
    <div className="grid gap-12 lg:grid-cols-[280px_1fr] lg:gap-16">
      <aside className="grid grid-cols-2 gap-x-6 gap-y-5 lg:block lg:space-y-6">
        <Field label="Savings at retirement" prefix="$" value={balance} onChange={setBalance} step={10000} />
        <Field label="Retirement age" value={age} onChange={setAge} min={30} max={100} />
        <Field label="Yearly spending from savings, in today's dollars" prefix="$" value={spend} onChange={setSpend} step={1000} />
        <Field label="Inflation" suffix="%" value={inflation} onChange={setInflation} step={0.1} />
      </aside>

      <section className="min-w-0 space-y-12">
        <Headline
          lead={
            <>
              Spending {money(spend)} a year from age {startAge}, your savings last until
            </>
          }
          figure={depletedAge ? `age ${depletedAge}` : "beyond 110"}
          after={
            depletedAge
              ? `${depletedAge - startAge} years of income${fund ? ` from ${fund.ticker}` : ""} at ${rate.toFixed(1)}% after fees, with spending rising ${inflation}% a year to keep pace with prices.`
              : "In this scenario, growth keeps up with your withdrawals for life."
          }
        />

        <div className="grid gap-8 border-y border-line py-8 sm:grid-cols-2">
          <Stat
            label="Withdrawal rate"
            value={`${withdrawalRate.toFixed(1)}%`}
            tone={withdrawalRate <= 4 ? "sage" : "claret"}
            hint={withdrawalRate <= 4 ? "At or below the classic 4% guideline." : "Above the classic 4% guideline."}
          />
          <Stat label="Income under the 4% rule" value={money(balance * 0.04)} hint="A first-year withdrawal most plans treat as sustainable." />
        </div>

        <p className="max-w-xl text-sm leading-relaxed text-mist">
          Many retirees move toward a balanced fund like VBAL, XBAL or ZBAL for steadier withdrawals. Switch funds above
          to compare. CPP and OAS income aren&apos;t included here, so include only the spending your savings need to cover.
        </p>

        <div>
          <SectionTitle>Your portfolio through retirement</SectionTitle>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rows} margin={{ left: 0, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="goldR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c8a96a" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#c8a96a" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#26344d" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="age" stroke="#8e9aae" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: "#26344d" }} />
                <YAxis tickFormatter={(v) => `$${compact(v)}`} width={56} stroke="#8e9aae" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip {...chartTooltip} formatter={(v) => money(Number(v))} labelFormatter={(a) => `Age ${a}`} />
                {depletedAge && <ReferenceLine x={depletedAge} stroke="#c9787a" strokeDasharray="3 3" />}
                <Area type="monotone" dataKey="balance" name="Balance" stroke="#c8a96a" strokeWidth={1.5} fill="url(#goldR)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
