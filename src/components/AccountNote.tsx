"use client";

import { AccountId, ACCOUNTS, LIMITS } from "@/lib/canada";
import { money } from "@/lib/finance";

export function AccountPicker({ value, onChange }: { value: AccountId; onChange: (a: AccountId) => void }) {
  return (
    <fieldset className="col-span-2">
      <legend className="text-[13px] text-mist">Account</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {ACCOUNTS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onChange(a.id)}
            aria-pressed={value === a.id}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              value === a.id ? "border-gold bg-gold/10 text-gold-soft" : "border-line text-mist hover:text-ivory"
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Plain-language check of the plan against 2026 CRA limits. */
export function AccountNote({
  account,
  initial,
  monthly,
  years,
  taxRate,
}: {
  account: AccountId;
  initial: number;
  monthly: number;
  years: number;
  taxRate: number;
}) {
  const yearly = monthly * 12;
  let title = "";
  let body: string;
  let warn = false;

  if (account === "tfsa") {
    title = "Growth and withdrawals are tax-free";
    const firstYear = initial + yearly;
    warn = yearly > LIMITS.tfsaAnnual;
    body = warn
      ? `${money(yearly)} a year is more than the ${money(LIMITS.tfsaAnnual)} of new room each year. You'd need unused room carried forward (up to ${money(LIMITS.tfsaCumulative)} if you've been 18+ and resident since 2009), or to put the extra in an RRSP or non-registered account. Over-contributions are taxed 1% a month.`
      : `${money(yearly)} a year fits within the ${money(LIMITS.tfsaAnnual)} of new room each year.${
          firstYear > LIMITS.tfsaAnnual
            ? ` Your ${money(initial)} starting amount needs unused room carried forward from past years.`
            : ""
        } Unused room carries forward, up to ${money(LIMITS.tfsaCumulative)} in total for someone eligible since 2009.`;
  } else if (account === "rrsp") {
    title = "Contributions are tax-deductible";
    warn = yearly > LIMITS.rrspMax;
    const refund = yearly * (taxRate / 100);
    body = `Your limit is 18% of last year's earned income, up to ${money(LIMITS.rrspMax)} for 2026, plus any unused room. At a ${taxRate}% marginal tax rate, ${money(yearly)} a year could bring back about ${money(refund)} in tax refunds. Withdrawals are taxed as income.${
      warn ? ` ${money(yearly)} a year is above the 2026 maximum.` : ""
    }`;
  } else if (account === "fhsa") {
    title = "Deductible going in, tax-free for a first home";
    const total = initial + yearly * years;
    const capYears = yearly > 0 ? Math.max(0, (LIMITS.fhsaLifetime - initial) / yearly) : Infinity;
    warn = yearly > LIMITS.fhsaAnnual || total > LIMITS.fhsaLifetime;
    body = `You can add up to ${money(LIMITS.fhsaAnnual)} a year and ${money(LIMITS.fhsaLifetime)} in total.${
      yearly > LIMITS.fhsaAnnual ? ` ${money(yearly)} a year is over the annual limit.` : ""
    }${
      total > LIMITS.fhsaLifetime
        ? ` At this pace you'd reach the lifetime limit in about ${capYears.toFixed(1)} years, so later contributions would need another account. This projection doesn't stop them.`
        : ""
    }`;
  } else {
    title = "No contribution limits, but taxable";
    body =
      "There's no contribution limit, but dividends and capital gains are taxed. This projection doesn't take those taxes off, so real results will be lower. Fill your TFSA and RRSP room first if you can.";
  }

  return (
    <div className={`rounded-md border p-5 text-sm leading-relaxed ${warn ? "border-claret/50" : "border-line"}`}>
      <div className={`font-serif text-lg ${warn ? "text-claret" : "text-ivory"}`}>{title}</div>
      <p className="mt-1 text-mist">{body}</p>
    </div>
  );
}
