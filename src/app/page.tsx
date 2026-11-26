"use client";

import { useState } from "react";
import GrowthCalculator from "@/components/GrowthCalculator";
import GoalPlanner from "@/components/GoalPlanner";
import RetirementPlanner from "@/components/RetirementPlanner";
import FundBar from "@/components/FundBar";
import FundLibrary from "@/components/FundLibrary";
import { FPC, FUNDS, netReturn } from "@/lib/canada";

const TABS = [
  { id: "growth", label: "Growth", Component: GrowthCalculator },
  { id: "goal", label: "Goals", Component: GoalPlanner },
  { id: "retire", label: "Retirement", Component: RetirementPlanner },
  { id: "funds", label: "Funds", Component: null },
] as const;

export default function Home() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("growth");
  const [fundId, setFundId] = useState("XEQT");
  const [customRate, setCustomRate] = useState(5);
  const Active = TABS.find((t) => t.id === tab)!.Component;
  const browse = () => {
    setTab("funds");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const fund = FUNDS.find((f) => f.id === fundId) ?? null;
  const rate = fund ? Math.round(netReturn(fund) * 100) / 100 : customRate;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 sm:py-14">
      <header className="mb-10 flex flex-col gap-8 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Monogram />
            <span className="font-serif text-3xl font-semibold tracking-wide text-ivory">InvestPlan</span>
          </div>
          <p className="mt-2 text-sm text-mist">
            Plan with Canadian index ETFs: how your TFSA, RRSP or FHSA could grow, and how long it will last.
          </p>
        </div>

        <nav className="flex gap-6 sm:gap-8" aria-label="Planners">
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

      {Active ? (
        <>
          <FundBar
            fundId={fundId}
            setFundId={setFundId}
            customRate={customRate}
            setCustomRate={setCustomRate}
            rate={rate}
            onBrowse={browse}
          />
          <Active rate={rate} fund={fund} />
        </>
      ) : (
        <FundLibrary
          currentId={fundId}
          onUse={(id) => {
            setFundId(id);
            setTab("growth");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      <footer className="mt-20 space-y-2 border-t border-line pt-6 text-xs leading-relaxed text-mist">
        <p>
          Projections assume a steady return, monthly compounding and {FPC.inflation}% inflation, and don&apos;t include
          taxes or trading costs. They are estimates for planning, not financial advice.
        </p>
        <p>
          Sources: FP Canada &amp; Institute of Financial Planning, 2026 Projection Assumption Guidelines; CRA 2026 TFSA,
          RRSP and FHSA limits; fund MERs from issuer pages, Cboe Canada, MoneySense and Morningstar (2026). Check each fund&apos;s
          current Fund Facts before investing.
        </p>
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
