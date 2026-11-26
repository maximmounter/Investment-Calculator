"use client";

import { useState } from "react";
import GrowthCalculator from "@/components/GrowthCalculator";
import GoalPlanner from "@/components/GoalPlanner";
import RetirementPlanner from "@/components/RetirementPlanner";

const TABS = [
  { id: "growth", label: "Growth calculator", Component: GrowthCalculator },
  { id: "goal", label: "Goal planner", Component: GoalPlanner },
  { id: "retire", label: "Retirement", Component: RetirementPlanner },
] as const;

export default function Home() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("growth");
  const Active = TABS.find((t) => t.id === tab)!.Component;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Invest<span className="text-emerald-600">Plan</span>
        </h1>
        <p className="mt-2 text-slate-500">See how your money can grow, plan for a goal, and stress-test retirement.</p>
      </header>

      <nav className="mb-6 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.id
                ? "bg-white shadow dark:bg-slate-900"
                : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <Active />

      <footer className="mt-12 text-xs text-slate-400">
        Estimates only — assumes a constant return and monthly compounding. Not financial advice.
      </footer>
    </main>
  );
}
