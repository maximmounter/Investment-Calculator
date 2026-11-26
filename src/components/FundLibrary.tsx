"use client";

import { useMemo, useRef, useState } from "react";
import { CATEGORIES, Category, FUNDS, Fund, TYPICAL_MUTUAL_FUND_MER, findFund, grossReturn, netReturn } from "@/lib/canada";
import { money, monthsToGoal, pct, projectGrowth } from "@/lib/finance";
import MixBar from "./MixBar";
import { Field, SectionTitle, Stat } from "./ui";

type Sort = "fee" | "speed" | "ticker";

const duration = (months: number | null) => {
  if (months === null) return "100+ years";
  if (months === 0) return "Already there";
  const y = Math.floor(months / 12);
  const mo = months % 12;
  if (y === 0) return `${mo} mo`;
  return mo ? `${y} yrs ${mo} mo` : `${y} yrs`;
};

const longDuration = (months: number) => {
  const y = Math.floor(months / 12);
  const mo = months % 12;
  const ys = y === 1 ? "1 year" : `${y} years`;
  const ms = mo === 1 ? "1 month" : `${mo} months`;
  if (y === 0) return ms;
  return mo ? `${ys}, ${ms}` : ys;
};

const doublingYears = (rate: number) => (rate > 0 ? Math.log(2) / (12 * Math.log(1 + rate / 1200)) : Infinity);

export default function FundLibrary({ currentId, onUse }: { currentId: string; onUse: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");
  const [sort, setSort] = useState<Sort>("fee");
  const [selectedId, setSelectedId] = useState<string>(findFund(currentId) ? currentId : "XEQT");
  const [initial, setInitial] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [goal, setGoal] = useState(500000);
  const detailRef = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = FUNDS.filter((f) => category === "All" || f.category === category)
      .filter(
        (f) =>
          !q ||
          [f.ticker, f.name, f.issuer, f.category, f.kind].some((v) => v.toLowerCase().includes(q)) ||
          (q.includes("500") && f.name.includes("S&P 500")),
      )
      .map((f) => {
        const rate = netReturn(f);
        return { f, rate, months: monthsToGoal(goal, initial, monthly, rate) };
      });
    return list.sort((a, b) =>
      sort === "fee"
        ? a.f.mer - b.f.mer
        : sort === "speed"
          ? (a.months ?? 1e9) - (b.months ?? 1e9)
          : a.f.ticker.localeCompare(b.f.ticker),
    );
  }, [query, category, sort, goal, initial, monthly]);

  const select = (id: string) => {
    setSelectedId(id);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  const selected = findFund(selectedId);

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
        <Field label="Starting amount" prefix="$" value={initial} onChange={setInitial} step={1000} />
        <Field label="Monthly contribution" prefix="$" value={monthly} onChange={setMonthly} step={50} />
        <div className="col-span-2 sm:col-span-1">
          <Field label="Goal" prefix="$" value={goal} onChange={setGoal} step={10000} />
        </div>
      </div>

      <div className="space-y-4">
        <label className="block">
          <span className="sr-only">Search funds</span>
          <div className="flex items-center gap-3 border-b border-line py-2 focus-within:border-gold">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-gold">
              <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search, like VFV or S&P 500"
              className="w-full min-w-0 bg-transparent font-serif text-xl text-ivory lining-nums placeholder:text-mist/60 outline-none sm:text-2xl"
            />
          </div>
        </label>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`shrink-0 rounded-full border px-3 py-1 text-sm transition-colors ${
                category === c ? "border-gold bg-gold/10 text-gold-soft" : "border-line text-mist hover:text-ivory"
              }`}
            >
              {c}
            </button>
          ))}
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm text-mist sm:ml-auto">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="cursor-pointer border-b border-line bg-ink py-1 text-ivory outline-none focus:border-gold"
            >
              <option value="fee">Lowest fee</option>
              <option value="speed">Fastest to goal</option>
              <option value="ticker">Ticker A–Z</option>
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <div className="mb-2 grid grid-cols-[1fr_auto_auto] gap-4 px-3 text-xs text-mist sm:grid-cols-[1fr_4rem_4rem_6.5rem]">
            <span>{rows.length} funds</span>
            <span className="text-right">MER</span>
            <span className="hidden text-right sm:block">Return</span>
            <span className="text-right">To {money(goal).replace(/,000$/, "k")}</span>
          </div>
          <ul className="max-h-[640px] divide-y divide-line/60 overflow-y-auto rounded-md border border-line">
            {rows.map(({ f, rate, months }) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => select(f.id)}
                  aria-current={selectedId === f.id}
                  className={`grid w-full grid-cols-[1fr_auto_auto] items-center gap-4 px-3 py-3 text-left transition-colors sm:grid-cols-[1fr_4rem_4rem_6.5rem] ${
                    selectedId === f.id ? "bg-gold/10" : "hover:bg-panel"
                  }`}
                >
                  <span className="min-w-0">
                    <span className={`font-serif text-xl ${selectedId === f.id ? "text-gold" : "text-ivory"}`}>{f.ticker}</span>
                    <span className="block truncate text-xs text-mist">
                      {f.name}
                    </span>
                  </span>
                  <span className="text-right text-sm tabular-nums">{pct(f.mer, 2)}</span>
                  <span className="hidden text-right text-sm tabular-nums text-mist sm:block">{pct(rate)}</span>
                  <span className="text-right text-sm tabular-nums text-gold-soft">{duration(months)}</span>
                </button>
              </li>
            ))}
            {rows.length === 0 && (
              <li className="px-3 py-8 text-center text-sm text-mist">
                No funds match &ldquo;{query}&rdquo;. Try a ticker like XIC, or clear the category filter.
              </li>
            )}
          </ul>
        </div>

        <div ref={detailRef} className="scroll-mt-6 lg:sticky lg:top-6 lg:self-start">
          {selected && (
            <FundDetail
              fund={selected}
              initial={initial}
              monthly={monthly}
              goal={goal}
              inPlan={currentId === selected.id}
              onUse={() => onUse(selected.id)}
              onSelect={select}
            />
          )}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-mist">
        Returns are long-term planning estimates from FP Canada&apos;s 2026 guidelines for each fund&apos;s mix, minus its
        MER. They aren&apos;t predictions of any fund&apos;s actual performance. MERs come from issuer pages, Cboe Canada,
        MoneySense and Morningstar (2026). Check each fund&apos;s Fund Facts before investing.
      </p>
    </div>
  );
}

function FundDetail({
  fund,
  initial,
  monthly,
  goal,
  inPlan,
  onUse,
  onSelect,
}: {
  fund: Fund;
  initial: number;
  monthly: number;
  goal: number;
  inPlan: boolean;
  onUse: () => void;
  onSelect: (id: string) => void;
}) {
  const rate = netReturn(fund);
  const gross = grossReturn(fund);
  const months = monthsToGoal(goal, initial, monthly, rate);
  const toMillion = monthsToGoal(1_000_000, initial, monthly, rate);
  const double = doublingYears(rate);

  const at = (years: number, r: number) => {
    const rows = projectGrowth({ initial, monthly, annualRate: r, years, inflation: 0, contributionIncrease: 0 });
    return rows[rows.length - 1].balance;
  };
  const horizon = 25;
  const feeCost = at(horizon, gross) - at(horizon, rate);
  const mutualFeeCost = at(horizon, gross) - at(horizon, gross - TYPICAL_MUTUAL_FUND_MER);
  const similar = FUNDS.filter((f) => f.category === fund.category && f.id !== fund.id).sort((a, b) => a.mer - b.mer);

  return (
    <article className="rounded-md border border-line bg-panel/60 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-4xl font-semibold text-ivory">{fund.ticker}</h2>
          <p className="mt-1 text-sm text-mist">{fund.name}</p>
        </div>
        <button
          type="button"
          onClick={onUse}
          disabled={inPlan}
          className="rounded-full border border-gold px-4 py-2 text-sm text-gold-soft transition-colors hover:bg-gold/10 disabled:cursor-default disabled:border-line disabled:text-mist"
        >
          {inPlan ? "In your plan" : `Use ${fund.ticker} in my plan`}
        </button>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2 text-xs text-mist">
        {[fund.category, fund.issuer, fund.kind, fund.hedged ? "Currency-hedged" : null]
          .filter(Boolean)
          .map((t) => (
            <li key={t} className="rounded-full border border-line px-2.5 py-0.5">
              {t}
            </li>
          ))}
      </ul>

      <div className="mt-8">
        <p className="font-serif text-xl text-ivory/90 lining-nums">
          With {money(initial)} to start and {money(monthly)} a month, reaching {money(goal)} takes
        </p>
        <div key={`${fund.id}-${months}`} className="figure-in mt-1 font-serif text-5xl font-semibold text-gold lining-nums sm:text-6xl">
          {months === null ? "over 100 years" : months === 0 ? "no time at all" : longDuration(months)}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-6 border-y border-line py-6">
        <Stat label="Expected return" value={pct(rate)} hint={`${pct(gross)} before its ${pct(fund.mer, 2)} MER`} />
        <Stat label="Yearly fee on $10,000" value={money(fund.mer * 100)} hint={`vs about ${money(TYPICAL_MUTUAL_FUND_MER * 100)} in a typical mutual fund`} />
        <Stat
          label="A lump sum doubles in"
          value={Number.isFinite(double) ? `${double.toFixed(1)} years` : "never"}
          hint="With no new contributions"
        />
        <Stat label="Reaching $1 million" value={duration(toMillion)} hint="At your monthly contribution" />
      </div>

      <div className="mt-6">
        <SectionTitle>What your plan could grow to</SectionTitle>
        <div className="grid grid-cols-3 gap-4">
          {[10, 20, 30].map((y) => (
            <div key={y}>
              <div className="text-xs text-mist">In {y} years</div>
              <div className="mt-1 font-serif text-2xl text-ivory lining-nums tabular-nums">{money(at(y, rate))}</div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-mist">
          Over {horizon} years, {fund.ticker}&apos;s fee would cost this plan about {money(feeCost)}. A typical{" "}
          {TYPICAL_MUTUAL_FUND_MER}% mutual fund would cost about {money(mutualFeeCost)}.
        </p>
      </div>

      <div className="mt-6">
        <SectionTitle>What&apos;s inside</SectionTitle>
        <MixBar mix={fund.mix} />
      </div>

      <div className="mt-6">
        <SectionTitle>Good to know</SectionTitle>
        <ul className="space-y-2 text-sm leading-relaxed text-mist">
          {notesFor(fund).map((n) => (
            <li key={n} className="flex gap-2">
              <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />
              {n}
            </li>
          ))}
        </ul>
      </div>

      {similar.length > 0 && (
        <div className="mt-6">
          <SectionTitle>Similar funds</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {similar.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelect(f.id)}
                className="rounded-full border border-line px-3 py-1 text-sm text-ivory transition-colors hover:border-gold"
              >
                {f.ticker} <span className="text-mist">{pct(f.mer, 2)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

function notesFor(f: Fund): string[] {
  const notes: string[] = [];
  switch (f.category) {
    case "All-in-one":
      notes.push(
        `One fund holding thousands of stocks worldwide${f.equity < 100 ? ` plus ${100 - f.equity}% bonds` : ""}, rebalanced for you automatically.`,
      );
      break;
    case "Canadian stocks":
      notes.push(
        "Concentrated in banks, energy and materials, so it's usually paired with U.S. and international funds.",
        "Canadian dividends get the dividend tax credit in a non-registered account.",
      );
      break;
    case "U.S. stocks":
      notes.push(
        "Gives you U.S. companies in Canadian dollars, so the value also moves with the USD/CAD exchange rate.",
        "Dividends from U.S. companies are subject to 15% U.S. withholding tax, a small ongoing drag.",
      );
      break;
    case "Nasdaq-100":
      notes.push(
        "About 100 of the largest Nasdaq companies, heavily weighted to technology. It swings more than a broad market fund.",
        "The return estimate here uses FP Canada's general U.S. stock assumption, not a tech-specific one.",
      );
      break;
    case "International stocks":
      notes.push("Developed markets outside North America, led by Japan, the U.K. and Europe.");
      break;
    case "Emerging markets":
      notes.push("Higher long-term return assumption, but bigger swings. Taiwan, China, India and Korea are the largest markets.");
      break;
    case "Global ex-Canada":
      notes.push("Covers the world except Canada. Pair it with a Canadian fund such as XIC or VCN for a simple two-fund portfolio.");
      break;
    case "Bonds":
      notes.push(
        "Steadier than stocks. Useful for money you'll need within a few years, or to soften a portfolio's swings.",
        "Bond interest is fully taxable outside a TFSA or RRSP.",
      );
      break;
  }
  if (f.hedged) notes.push("Currency-hedged to Canadian dollars, which removes USD/CAD swings but adds a little cost.");
  if (f.shortTerm)
    notes.push("Short-term bonds are less sensitive to interest rates. The estimate blends FP Canada's short-term and bond assumptions.");
  if (f.kind === "Index mutual fund")
    notes.push(
      "An index mutual fund, not an ETF. Buy it through TD, with no trading commissions and easy automatic monthly purchases, but a higher fee than a comparable ETF.",
    );
  return notes;
}
