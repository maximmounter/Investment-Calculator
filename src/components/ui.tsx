"use client";

import { ReactNode } from "react";

/** Ledger-style input: label above, hairline underline, gold on focus. */
export function Field({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
  min = 0,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <label className="group block">
      <span className="text-[13px] text-mist transition-colors group-focus-within:text-gold-soft">{label}</span>
      <div className="mt-1 flex items-baseline border-b border-line transition-colors group-focus-within:border-gold">
        {prefix && <span className="pr-1.5 text-mist">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          className="w-full bg-transparent py-2 text-lg tabular-nums text-ivory outline-none"
          value={Number.isFinite(value) ? value : ""}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        />
        {suffix && <span className="pl-1.5 text-sm text-mist">{suffix}</span>}
      </div>
    </label>
  );
}

/** Secondary figure: small label, mid-size serif number. */
export function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "sage" | "claret" }) {
  const color = tone === "sage" ? "text-sage" : tone === "claret" ? "text-claret" : "text-ivory";
  return (
    <div>
      <div className="text-[13px] text-mist">{label}</div>
      <div className={`mt-1 font-serif text-3xl font-medium lining-nums tabular-nums ${color}`}>{value}</div>
      {hint && <div className="mt-1 text-xs leading-relaxed text-mist">{hint}</div>}
    </div>
  );
}

/** The one big moment per tab: a sentence leading into a large gold serif figure. */
export function Headline({ lead, figure, after }: { lead: ReactNode; figure: string; after?: ReactNode }) {
  return (
    <div>
      <p className="max-w-xl font-serif text-2xl lining-nums leading-snug text-ivory/90 sm:text-[28px]">{lead}</p>
      <div
        key={figure}
        className="figure-in mt-2 font-serif text-6xl font-semibold leading-none tracking-tight text-gold lining-nums tabular-nums sm:text-7xl lg:text-8xl"
      >
        {figure}
      </div>
      {after && <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">{after}</p>}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-md border border-line bg-panel/70 p-6 ${className}`}>{children}</div>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-4 font-serif text-xl font-medium text-ivory">{children}</h3>;
}

export const chartTooltip = {
  contentStyle: {
    background: "#0e1726",
    border: "1px solid #26344d",
    borderRadius: 6,
    color: "#efe8da",
    fontSize: 13,
  },
  labelStyle: { color: "#8e9aae", marginBottom: 4 },
  itemStyle: { color: "#efe8da" },
};
