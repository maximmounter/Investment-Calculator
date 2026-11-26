"use client";

import { useState } from "react";
import { money, monthsToGoal, requiredMonthly } from "@/lib/finance";
import { Card, Field, Stat } from "./ui";

export default function GoalPlanner() {
  const [goal, setGoal] = useState(100000);
  const [initial, setInitial] = useState(5000);
  const [rate, setRate] = useState(6);
  const [years, setYears] = useState(10);
  const [monthly, setMonthly] = useState(500);

  const needed = requiredMonthly(goal, initial, rate, years);
  const months = monthsToGoal(goal, initial, monthly, rate);
  const timeLabel =
    months === null ? "100+ years" : months === 0 ? "Already there!" : `${Math.floor(months / 12)} yrs ${months % 12} mo`;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">What do I need to save?</h2>
        <p className="text-sm text-slate-500">Pick a target and a deadline — we&apos;ll work out the monthly amount.</p>
        <Field label="Savings goal" prefix="$" value={goal} onChange={setGoal} step={1000} />
        <Field label="Already saved" prefix="$" value={initial} onChange={setInitial} step={500} />
        <Field label="Expected annual return" suffix="%" value={rate} onChange={setRate} step={0.5} />
        <Field label="Years until goal" suffix="yrs" value={years} onChange={setYears} min={1} />
        <Stat
          label="Monthly contribution needed"
          value={money(needed)}
          hint={`${money(needed * 12)} per year for ${years} years`}
          accent
        />
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">How long will it take?</h2>
        <p className="text-sm text-slate-500">Uses the goal, savings and return on the left, plus what you can put in monthly.</p>
        <Field label="I can invest monthly" prefix="$" value={monthly} onChange={setMonthly} step={50} />
        <Stat label="Time to reach goal" value={timeLabel} accent />
        {months !== null && months > 0 && (
          <p className="text-sm text-slate-500">
            {monthly >= needed
              ? `You'll hit ${money(goal)} ahead of your ${years}-year deadline.`
              : `That's ${money(needed - monthly)}/mo short of hitting it in ${years} years.`}
          </p>
        )}
      </Card>
    </div>
  );
}
