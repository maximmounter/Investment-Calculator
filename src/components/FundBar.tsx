"use client";

import { FPC, FUNDS, Fund, MIX_LABEL, grossReturn } from "@/lib/canada";
import { pct } from "@/lib/finance";

export const CUSTOM = "custom";

const SEGMENTS = [
  { key: "canada", label: "Canada", color: "#c8a96a" },
  { key: "us", label: "U.S.", color: "#8f7a4e" },
  { key: "intl", label: "Intl. developed", color: "#5b6e8c" },
  { key: "em", label: "Emerging", color: "#3a4d6e" },
  { key: "bonds", label: "Bonds", color: "#7fa894" },
] as const;

export default function FundBar({
  fundId,
  setFundId,
  customRate,
  setCustomRate,
  rate,
}: {
  fundId: string;
  setFundId: (id: string) => void;
  customRate: number;
  setCustomRate: (n: number) => void;
  rate: number;
}) {
  const fund = FUNDS.find((f) => f.id === fundId);

  return (
    <section aria-label="Your fund" className="mb-14 grid gap-6 rounded-md border border-line bg-panel/60 p-6 lg:grid-cols-[280px_1fr] lg:gap-16">
      <div>
        <label htmlFor="fund" className="text-[13px] text-mist">
          Your index fund
        </label>
        <div className="relative mt-1 border-b border-line focus-within:border-gold">
          <select
            id="fund"
            value={fundId}
            onChange={(e) => setFundId(e.target.value)}
            className="w-full cursor-pointer appearance-none bg-transparent py-2 pr-8 font-serif text-2xl text-ivory outline-none"
          >
            {[100, 80, 60, 40].map((eq) => (
              <optgroup key={eq} label={MIX_LABEL[eq]} className="bg-ink font-sans text-base">
                {FUNDS.filter((f) => f.equity === eq).map((f) => (
                  <option key={f.id} value={f.id} className="bg-ink">
                    {f.ticker} ({f.issuer})
                  </option>
                ))}
              </optgroup>
            ))}
            <option value={CUSTOM} className="bg-ink">
              My own return
            </option>
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 12 8"
            className="pointer-events-none absolute right-1 top-1/2 h-2 w-3 -translate-y-1/2 text-gold"
          >
            <path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
        {fund ? (
          <p className="mt-2 text-xs text-mist">{fund.name}</p>
        ) : (
          <label className="mt-3 flex items-baseline gap-2 text-sm text-mist">
            Expected return
            <input
              type="number"
              step={0.1}
              value={customRate}
              onChange={(e) => setCustomRate(Number(e.target.value) || 0)}
              className="w-16 border-b border-line bg-transparent py-1 text-right text-ivory outline-none focus:border-gold"
            />
            % a year, after fees
          </label>
        )}
      </div>

      {fund ? <FundDetail fund={fund} rate={rate} /> : <CustomDetail />}
    </section>
  );
}

function FundDetail({ fund, rate }: { fund: Fund; rate: number }) {
  const e = fund.equity / 100;
  const weights: Record<string, number> = {
    canada: fund.regions.canada * e,
    us: fund.regions.us * e,
    intl: fund.regions.intl * e,
    em: fund.regions.em * e,
    bonds: 100 - fund.equity,
  };

  return (
    <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:gap-10">
      <div>
        <div className="text-[13px] text-mist">Expected return</div>
        <div className="mt-1 font-serif text-4xl font-medium text-gold lining-nums tabular-nums">{pct(rate)}</div>
        <div className="mt-1 text-xs text-mist">a year, after its {pct(fund.mer, 2)} MER</div>
      </div>

      <div className="min-w-0">
        <div className="flex h-2 overflow-hidden rounded-full" role="img" aria-label="Fund allocation">
          {SEGMENTS.map((s) =>
            weights[s.key] > 0 ? (
              <span key={s.key} style={{ width: `${weights[s.key]}%`, background: s.color }} />
            ) : null,
          )}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-mist">
          {SEGMENTS.filter((s) => weights[s.key] > 0).map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              {s.label} {Math.round(weights[s.key])}%
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-mist">
          Based on FP Canada&apos;s {FPC.year} long-term planning assumptions for this mix ({pct(grossReturn(fund))} before
          fees). Allocations are approximate.
        </p>
      </div>
    </div>
  );
}

function CustomDetail() {
  return (
    <p className="self-center text-sm leading-relaxed text-mist">
      For reference, FP Canada&apos;s {FPC.year} planning assumptions are {pct(FPC.canada)} for Canadian stocks,{" "}
      {pct(FPC.us)} for U.S. and international stocks, and {pct(FPC.fixedIncome)} for bonds, before fees.
    </p>
  );
}
