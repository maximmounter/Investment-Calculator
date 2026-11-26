import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  tool,
  type UIMessage,
} from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import { FPC, FUNDS, LIMITS, TYPICAL_MUTUAL_FUND_MER, findFund, grossReturn, netReturn } from "@/lib/canada";
import { monthsToGoal, projectGrowth, requiredMonthly } from "@/lib/finance";

export const maxDuration = 30;

// Uses Google Gemini directly when GOOGLE_GENERATIVE_AI_API_KEY is set (free tier, no card needed).
// Otherwise falls back to Vercel AI Gateway, which needs a card on the Vercel account.
const GEMINI_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const GATEWAY_MODEL = process.env.ADVISOR_MODEL || "anthropic/claude-haiku-5.5";
const google = GEMINI_KEY ? createGoogleGenerativeAI({ apiKey: GEMINI_KEY }) : null;

/** Turn provider errors into short codes the chat panel can explain. */
function friendlyError(error: unknown): string {
  const text = error instanceof Error ? `${error.message} ${String((error as { cause?: unknown }).cause ?? "")}` : String(error);
  console.error("advisor error:", error);
  if (/api key|API_KEY_INVALID|PERMISSION_DENIED|credit card|unauthenticated|401|403/i.test(text)) return "ADVISOR_NOT_CONFIGURED";
  if (/429|RESOURCE_EXHAUSTED|rate limit|quota/i.test(text)) return "ADVISOR_BUSY";
  return "ADVISOR_UNAVAILABLE";
}

const fundTable = FUNDS.map(
  (f) =>
    `${f.ticker} | ${f.name} | ${f.category} | ${f.kind} | MER ${f.mer.toFixed(2)}% | expected ${netReturn(f).toFixed(2)}% after fees | stocks ${f.equity}%${f.hedged ? " | CAD-hedged" : ""}`,
).join("\n");

const INSTRUCTIONS = `You are the InvestPlan advisor, a friendly guide inside a Canadian investment planning app.

Who you help: Canadians planning with low-cost index funds in TFSAs, RRSPs, FHSAs and non-registered accounts.

How to answer:
- Be concise and plain-spoken: short paragraphs or a few bullets, under about 180 words unless asked for more. Use Canadian dollars.
- When a question involves numbers (how much, how long, what it grows to), ALWAYS call the calculator tools instead of doing compounding math yourself. Quote the tool results.
- Help people decide by laying out the trade-offs that matter for their situation, and say which option tends to fit which kind of person. Ask one short follow-up question when the answer depends on something you don't know (age, income, timeline, risk comfort).
- Ground fund facts in the fund list below. If someone asks about a fund that isn't listed, say it isn't in the app's list and answer only in general terms.
- Expected returns are long-term planning assumptions (FP Canada ${FPC.year} guidelines minus each fund's MER), not predictions. Never promise returns or say a fund "will" earn something.
- You are not a licensed financial advisor and this is general education, not personalized advice. Mention that briefly when someone is about to make a big or irreversible decision, and suggest a fee-only planner for complex tax situations. Don't repeat the disclaimer in every message.
- Don't recommend individual stocks, crypto, leverage or market timing. Gently steer back to diversified, low-cost investing.
- You can point people to the app's tabs: Growth (projections by account), Goals (monthly amount needed), Retirement (how long savings last) and Funds (search all ${FUNDS.length} funds).

Canadian facts (2026):
- TFSA: $${LIMITS.tfsaAnnual.toLocaleString()} new room in 2026; cumulative room up to $${LIMITS.tfsaCumulative.toLocaleString()} for someone 18+ and resident since 2009. Growth and withdrawals tax-free; withdrawals are re-added as room the next calendar year. Over-contributions taxed 1% a month.
- RRSP: 18% of previous year's earned income up to $${LIMITS.rrspMax.toLocaleString()} for 2026, plus unused room. Contributions deductible; withdrawals taxed as income. Generally most valuable when your tax rate now is higher than in retirement.
- FHSA: $${LIMITS.fhsaAnnual.toLocaleString()} a year, $${LIMITS.fhsaLifetime.toLocaleString()} lifetime, for first-time home buyers. Deductible going in, tax-free out for a qualifying home purchase.
- FP Canada ${FPC.year} planning assumptions (before fees): inflation ${FPC.inflation}%, short-term ${FPC.shortTerm}%, bonds ${FPC.fixedIncome}%, Canadian stocks ${FPC.canada}%, U.S. ${FPC.us}%, international developed ${FPC.intl}%, emerging ${FPC.em}%.
- Typical advisor-sold mutual fund MER used in the app for comparison: about ${TYPICAL_MUTUAL_FUND_MER}%.

Funds in the app (ticker | name | category | type | MER | expected return | equity):
${fundTable}`;

const rateFor = (ticker?: string, rate?: number) => {
  if (ticker) {
    const f = findFund(ticker.toUpperCase());
    if (f) return { rate: netReturn(f), label: `${f.ticker} (${netReturn(f).toFixed(2)}% after its ${f.mer}% MER)` };
  }
  const r = rate ?? 5;
  return { rate: r, label: `${r}% a year` };
};

const tools = {
  projectGrowth: tool({
    description:
      "Project what an investment plan grows to. Use for 'what will I have', 'how much after N years'. Give either a fund ticker from the list or an annual return.",
    inputSchema: z.object({
      initial: z.number().min(0).describe("Starting amount in CAD"),
      monthly: z.number().min(0).describe("Monthly contribution in CAD"),
      years: z.number().int().min(1).max(80),
      ticker: z.string().optional().describe("Fund ticker, e.g. XEQT"),
      annualReturn: z.number().optional().describe("Annual return in %, used if no ticker"),
      inflation: z.number().optional().describe(`Inflation %, default ${FPC.inflation}`),
    }),
    execute: async ({ initial, monthly, years, ticker, annualReturn, inflation }) => {
      const { rate, label } = rateFor(ticker, annualReturn);
      const rows = projectGrowth({
        initial,
        monthly,
        annualRate: rate,
        years,
        inflation: inflation ?? FPC.inflation,
        contributionIncrease: 0,
      });
      const last = rows[rows.length - 1];
      const r = (n: number) => Math.round(n);
      return {
        assumption: label,
        finalBalance: r(last.balance),
        totalContributed: r(last.contributed),
        growth: r(last.growth),
        inTodaysDollars: r(last.realBalance),
        milestones: rows.filter((x) => x.year > 0 && x.year % 5 === 0).map((x) => ({ year: x.year, balance: r(x.balance) })),
      };
    },
  }),
  planGoal: tool({
    description:
      "Work out the monthly amount needed to reach a goal by a deadline, and/or how long a goal takes at a given monthly amount.",
    inputSchema: z.object({
      goal: z.number().positive(),
      initial: z.number().min(0),
      years: z.number().min(1).max(80).optional().describe("Deadline in years, to compute required monthly amount"),
      monthly: z.number().min(0).optional().describe("Monthly amount, to compute time to goal"),
      ticker: z.string().optional(),
      annualReturn: z.number().optional(),
    }),
    execute: async ({ goal, initial, years, monthly, ticker, annualReturn }) => {
      const { rate, label } = rateFor(ticker, annualReturn);
      const months = monthly !== undefined ? monthsToGoal(goal, initial, monthly, rate) : undefined;
      return {
        assumption: label,
        requiredMonthly: years !== undefined ? Math.round(requiredMonthly(goal, initial, rate, years)) : undefined,
        timeToGoal:
          months === undefined ? undefined : months === null ? "more than 100 years" : `${Math.floor(months / 12)} years ${months % 12} months`,
      };
    },
  }),
  compareFees: tool({
    description: "Compare how much a plan ends with across several funds (fee and mix differences), including a typical 2% mutual fund.",
    inputSchema: z.object({
      tickers: z.array(z.string()).min(1).max(5),
      initial: z.number().min(0),
      monthly: z.number().min(0),
      years: z.number().int().min(1).max(80),
    }),
    execute: async ({ tickers, initial, monthly, years }) => {
      const end = (rate: number) =>
        Math.round(
          projectGrowth({ initial, monthly, annualRate: rate, years, inflation: 0, contributionIncrease: 0 }).at(-1)!.balance,
        );
      return tickers.map((t) => {
        const f = findFund(t.toUpperCase());
        if (!f) return { ticker: t, error: "Not in the app's fund list" };
        return {
          ticker: f.ticker,
          mer: f.mer,
          expectedReturn: Number(netReturn(f).toFixed(2)),
          endBalance: end(netReturn(f)),
          sameMixInTypicalMutualFund: end(grossReturn(f) - TYPICAL_MUTUAL_FUND_MER),
        };
      });
    },
  }),
};

export async function POST(req: Request) {
  const { messages, context }: { messages: UIMessage[]; context?: { fund?: string; rate?: number; tab?: string } } =
    await req.json();

  // Keep requests small: last 16 messages only.
  const recent = messages.slice(-16);
  const planNote = context
    ? `\n\nThe user's current plan in the app: fund ${context.fund ?? "custom return"}, expected return ${context.rate?.toFixed(2) ?? "?"}% after fees, viewing the ${context.tab ?? "Growth"} tab.`
    : "";

  const result = streamText({
    model: google ? google(GEMINI_MODEL) : GATEWAY_MODEL,
    instructions: INSTRUCTIONS + planNote,
    messages: await convertToModelMessages(recent),
    tools,
    stopWhen: isStepCount(5),
    maxOutputTokens: 900,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream, onError: friendlyError }),
  });
}
