"use client";

import { useState } from "react";
import GrowthCalculator from "@/components/GrowthCalculator";
import GoalPlanner from "@/components/GoalPlanner";
import RetirementPlanner from "@/components/RetirementPlanner";

const TABS = [
  { id: "growth", label: "Growth", Component: GrowthCalculator },
  { id: "goal", label: "Goals", Component: GoalPlanner },
  { id: "retire", label: "Retirement", Component: RetirementPlanner },
] as const;

export default function Home() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("growth");
  const Active = TABS.find((t) => t.id === tab)!.Component;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 sm:py-14">
      <header className="mb-14 flex flex-col gap-8 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Monogram />
            <span className="font-serif text-3xl font-semibold tracking-wide text-ivory">InvestPlan</span>
          </div>
          <p className="mt-2 text-sm text-mist">Plan how your money grows, what your goals need, and how long retirement lasts.</p>
        </div>

        <nav className="flex gap-8" aria-label="Planners">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`-mb-[25px] border-b pb-6 font-serif text-xl transition-colors ${
                tab === t.id ? "border-gold text-gold" : "border-transparent text-mist hover:text-ivory"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <Active />

      <footer className="mt-20 border-t border-line pt-6 text-xs leading-relaxed text-mist">
        Projections assume a constant return and monthly compounding. They are estimates for planning, not financial advice.
      </footer>
    </main>
  );
}

function Monogram() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="16" fill="none" stroke="#c8a96a" strokeWidth="1" />
      <circle cx="17" cy="17" r="13" fill="none" stroke="#c8a96a" strokeWidth="0.5" opacity="0.6" />
      <text x="17" y="22.5" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize="15" fontWeight="600" fill="#c8a96a">
        IP
      </text>
    </svg>
  );
}
