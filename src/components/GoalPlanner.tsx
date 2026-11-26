"use client";

import { useState } from "react";
import { money, monthsToGoal, requiredMonthly } from "@/lib/finance";
import { Fund, LIMITS } from "@/lib/canada";
import { Field, Headline, Panel, SectionTitle, Stat } from "./ui";

export default function GoalPlanner({ rate, fund }: { rate: number; fund: Fund | null }) {
  const [goal, setGoal] = useState(100000);
  const [initial, setInitial] = useState(5000);
  const [years, setYears] = useState(10);
  const [monthly, setMonthly] = useState(500);

  const needed = requiredMonthly(goal, initial, rate, years);
  const months = monthsToGoal(goal, initial, monthly, rate);
  const timeLabel =
    months === null
      ? "More than 100 years"
      : months === 0
        ? "You're already there"
        : `${Math.floor(months / 12)} years, ${months % 12} months`;
  const onTrack = monthly >= needed;

  return (
    <div className="grid gap-12 lg:grid-cols-[280px_1fr] lg:gap-16">
      <aside className="grid grid-cols-2 gap-x-6 gap-y-5 lg:block lg:space-y-6">
        <Field label="Savings goal" prefix="$" value={goal} onChange={setGoal} step={1000} />
        <Field label="Already saved" prefix="$" value={initial} onChange={setInitial} step={500} />
        <Field label="Years until goal" suffix="years" value={years} onChange={setYears} min={1} />
      </aside>

      <section className="min-w-0 space-y-12">
        <Headline
          lead={
            <>
              To reach {money(goal)} in {years} years, set aside
            </>
          }
          figure={`${money(needed)}/mo`}
          after={`That's ${money(needed * 12)} a year, with ${money(initial)} already invested${fund ? ` in ${fund.ticker}` : ""} earning ${rate.toFixed(1)}% after fees.`}
        />

        <Panel className="grid gap-8 sm:grid-cols-[minmax(0,240px)_1fr] sm:items-end">
          <div>
            <SectionTitle>Already know your budget?</SectionTitle>
            <Field label="I can invest each month" prefix="$" value={monthly} onChange={setMonthly} step={50} />
          </div>
          <Stat
            label="Time to reach your goal"
            value={timeLabel}
            tone={months === null ? "claret" : onTrack ? "sage" : undefined}
            hint={
              months && months > 0
                ? onTrack
                  ? `Comfortably ahead of your ${years}-year deadline.`
                  : `${money(needed - monthly)} a month short of making it in ${years} years.`
                : undefined
            }
          />
        </Panel>

        <p className="max-w-xl text-sm leading-relaxed text-mist">
          Saving for a first home? An FHSA lets you put in up to {money(LIMITS.fhsaAnnual)} a year ({money(LIMITS.fhsaLifetime)}{" "}
          lifetime), deduct it from your income, and withdraw it tax-free for the purchase. Pair it with a TFSA for
          anything above that.
        </p>
      </section>
    </div>
  );
}
