"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Monogram from "@/components/Monogram";
import { FPC, FUNDS, TYPICAL_MUTUAL_FUND_MER, findFund, grossReturn, netReturn } from "@/lib/canada";
import { money, projectGrowth } from "@/lib/finance";

const FUND = findFund("XEQT")!;
const RATE = netReturn(FUND);
const MF_RATE = grossReturn(FUND) - TYPICAL_MUTUAL_FUND_MER;
const RETIRE_AT = 65;
const WAIT = 5;

const balances = (monthly: number, years: number, rate: number) =>
  years <= 0
    ? [0]
    : projectGrowth({ initial: 0, monthly, annualRate: rate, years, inflation: 0, contributionIncrease: 0 }).map((r) => r.balance);

/** Smoothly tween a number toward its target. */
function useTween(target: number, ms = 650) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = duration === 0 ? 1 : Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      const v = a + (target - a) * e;
      from.current = v;
      setValue(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

export default function Landing() {
  const [monthly, setMonthly] = useState(500);
  const [age, setAge] = useState(30);
  const [counted, setCounted] = useState(false);

  const years = Math.max(1, RETIRE_AT - age);
  const now = useMemo(() => balances(monthly, years, RATE), [monthly, years]);
  const later = useMemo(() => balances(monthly, years - WAIT, RATE), [monthly, years]);
  const mutual = useMemo(() => balances(monthly, years, MF_RATE), [monthly, years]);

  const final = now.at(-1)!;
  const finalLater = later.at(-1)!;
  const finalMutual = mutual.at(-1)!;
  const contributed = monthly * 12 * years;

  // Count up from zero on first load, then tween between values.
  useEffect(() => {
    const t = setTimeout(() => setCounted(true), 150);
    return () => clearTimeout(t);
  }, []);
  const shown = useTween(counted ? final : 0, counted ? 900 : 0);
  const waitCost = useTween(final - finalLater);
  const feeCost = useTween(final - finalMutual);

  return (
    <div className="flex-1">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <Link href="/" className="flex items-center gap-3">
          <Monogram />
          <span className="font-serif text-2xl font-semibold tracking-wide text-ivory">InvestPlan</span>
        </Link>
        <Link
          href="/plan"
          className="rounded-full border border-gold/60 px-4 py-2 text-sm text-gold-soft transition-colors hover:border-gold hover:bg-gold/10"
        >
          Open the planner
        </Link>
      </nav>

      {/* Hero: the sentence is the interface */}
      <section className="mx-auto grid w-full max-w-6xl gap-12 px-6 pb-20 pt-10 sm:px-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-16">
        <div>
          <p className="text-sm text-mist">For Canadians investing in index funds</p>
          <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.15] text-ivory lining-nums sm:text-5xl">
            If I invest{" "}
            <InlineNumber value={monthly} onChange={setMonthly} min={25} max={5000} step={25} prefix="$" label="Monthly amount" />{" "}
            a month from age{" "}
            <InlineNumber value={age} onChange={setAge} min={18} max={60} step={1} label="Your age" />, by {RETIRE_AT} I could have
          </h1>

          <div className="mt-8 space-y-5">
            <Slider label="Monthly amount" value={monthly} onChange={setMonthly} min={25} max={3000} step={25} display={money(monthly)} />
            <Slider label="Starting age" value={age} onChange={setAge} min={18} max={60} step={1} display={`${age}`} />
          </div>
        </div>

        <div>
          <div
            className="font-serif text-6xl font-semibold leading-none tracking-tight text-gold lining-nums tabular-nums sm:text-7xl lg:text-8xl"
            aria-live="polite"
          >
            {money(shown)}
          </div>
          <p className="mt-3 text-sm text-mist">
            You&apos;d put in {money(contributed)}. Growth adds the rest, in {FUND.ticker} at {RATE.toFixed(1)}% a year after
            fees.
          </p>

          <GrowthCurve now={now} later={later} />

          <p className="mt-2 font-serif text-xl leading-snug text-ivory/90 lining-nums">
            Wait {WAIT} years to start and you&apos;d have{" "}
            <span className="text-claret lining-nums tabular-nums">{money(waitCost)}</span> less.
          </p>
        </div>
      </section>

      {/* Fees */}
      <section className="border-y border-line bg-panel/40">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-16 sm:px-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <h2 className="font-serif text-3xl leading-snug text-ivory lining-nums sm:text-4xl">
              A typical {TYPICAL_MUTUAL_FUND_MER}% mutual fund would quietly take
            </h2>
            <div className="mt-4 font-serif text-5xl font-semibold text-ivory lining-nums tabular-nums sm:text-6xl">
              {money(feeCost)}
            </div>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-mist lg:justify-self-end">
            Same plan, same mix of stocks. The only difference is the fee. {FUND.ticker} charges {FUND.mer.toFixed(2)}% a
            year, about {money(FUND.mer * 100)} on every $10,000. A bank mutual fund often charges around{" "}
            {money(TYPICAL_MUTUAL_FUND_MER * 100)}.
          </p>
        </div>
      </section>

      {/* What's inside */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20 sm:px-10">
        <h2 className="max-w-2xl font-serif text-3xl leading-snug text-ivory sm:text-4xl">
          Everything you need to plan it properly, in one place.
        </h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          <Feature title={`${FUNDS.length} Canadian index funds`}>
            Search XEQT, VFV, ZAG and more. See how long each takes to reach your goal, what it costs, and what&apos;s
            inside.
          </Feature>
          <Feature title="TFSA, RRSP and FHSA built in">
            Your plan is checked against 2026 CRA limits, with tax-refund estimates for RRSPs and FHSA lifetime caps.
          </Feature>
          <Feature title="An AI advisor that knows your plan">
            Ask whether to use your TFSA or RRSP first, compare two funds, or find the monthly amount for your goal. It runs
            the numbers for you.
          </Feature>
        </div>

        <div className="mt-16 flex flex-col items-start gap-4 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-serif text-2xl text-ivory lining-nums">Your {money(final)} plan starts here.</p>
          <Link
            href="/plan"
            className="rounded-full bg-gold px-6 py-3 font-medium text-ink transition hover:bg-gold-soft"
          >
            Build my plan
          </Link>
        </div>
      </section>

      <footer className="mx-auto w-full max-w-6xl px-6 pb-12 text-xs leading-relaxed text-mist sm:px-10">
        Estimates use FP Canada&apos;s {FPC.year} long-term planning assumptions minus each fund&apos;s MER, with monthly
        contributions and compounding, before tax and inflation. They aren&apos;t predictions or financial advice.
      </footer>
    </div>
  );
}

function InlineNumber({
  value,
  onChange,
  min,
  max,
  step,
  prefix,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  label: string;
}) {
  const width = `${String(value).length * 0.5 + 0.15}em`;
  return (
    <span className="inline-flex items-baseline border-b-2 border-gold/70 text-gold focus-within:border-gold">
      {prefix && <span>{prefix}</span>}
      <input
        type="number"
        inputMode="numeric"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        style={{ width }}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) onChange(Math.min(max, Math.max(0, n)));
        }}
        onBlur={() => onChange(Math.min(max, Math.max(min, value)))}
        className="bg-transparent text-gold lining-nums tabular-nums outline-none"
      />
    </span>
  );
}

function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  display,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  display: string;
}) {
  const pct = ((Math.min(max, value) - min) / (max - min)) * 100;
  return (
    <label className="block">
      <div className="flex justify-between text-xs text-mist">
        <span>{label}</span>
        <span className="tabular-nums text-ivory">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lux-range mt-2 w-full"
        style={{ background: `linear-gradient(to right, #c8a96a ${pct}%, #26344d ${pct}%)` }}
      />
    </label>
  );
}

function GrowthCurve({ now, later }: { now: number[]; later: number[] }) {
  const W = 560;
  const H = 220;
  const n = now.length - 1;
  const max = Math.max(...now, 1);
  const x = (i: number) => (n === 0 ? 0 : (i / n) * W);
  const y = (v: number) => H - (v / max) * (H - 12);
  const line = (arr: number[], offset = 0) =>
    arr.map((v, i) => `${i === 0 ? "M" : "L"}${x(i + offset).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line(now)} L${W},${H} L0,${H} Z`;
  const offset = n - (later.length - 1);

  return (
    <svg viewBox={`0 0 ${W} ${H + 24}`} className="mt-8 w-full overflow-visible" role="img" aria-label="Growth of your savings until 65">
      <defs>
        <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8a96a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#c8a96a" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#26344d" strokeDasharray="2 5" />
      ))}
      <path d={area} fill="url(#heroFill)" />
      {later.length > 1 && <path d={line(later, offset)} fill="none" stroke="#c9787a" strokeWidth="1.5" strokeDasharray="4 4" />}
      <path d={line(now)} fill="none" stroke="#c8a96a" strokeWidth="2.5" className="draw-in" pathLength={1} />
      <line x1="0" x2={W} y1={H} y2={H} stroke="#26344d" />
      <text x="0" y={H + 18} fill="#8e9aae" fontSize="12">
        Today
      </text>
      <text x={W} y={H + 18} fill="#8e9aae" fontSize="12" textAnchor="end">
        Age {RETIRE_AT}
      </text>
      <g transform={`translate(${W - 4}, ${y(later.at(-1) ?? 0) + 14})`}>
        <text fill="#c9787a" fontSize="12" textAnchor="end">
          Starting {WAIT} years later
        </text>
      </g>
    </svg>
  );
}

function Feature({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-gold/40 pt-5">
      <h3 className="font-serif text-2xl text-ivory lining-nums">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-mist">{children}</p>
    </div>
  );
}
