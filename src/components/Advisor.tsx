"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Fragment, ReactNode, useEffect, useRef, useState } from "react";
import { FUNDS } from "@/lib/canada";

const STARTERS = [
  "Should I use my TFSA or RRSP first?",
  "XEQT or VEQT: which fits me?",
  "How much a month to reach $1M by 60?",
  "Is VFV enough on its own?",
];

export default function Advisor({ context }: { context: { fund: string; rate: number; tab: string } }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop, regenerate } = useChat({
    transport: new DefaultChatTransport({ api: "/api/advisor" }),
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = (text: string) => {
    if (!text.trim() || busy) return;
    sendMessage({ text }, { body: { context } });
    setInput("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className={`fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full border border-gold/60 bg-ink/90 py-3 pl-4 pr-5 font-serif text-lg text-gold-soft shadow-[0_10px_40px_-10px_rgba(200,169,106,0.45)] backdrop-blur transition hover:border-gold hover:text-gold ${
          open ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <Spark />
        Ask the advisor
      </button>

      <div
        className={`fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-label="InvestPlan advisor"
        aria-modal="true"
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-ink shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <div className="flex items-center gap-2 font-serif text-2xl text-ivory">
              <Spark /> Advisor
            </div>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              Knows your plan ({context.fund}), all {FUNDS.length} funds and 2026 TFSA, RRSP and FHSA rules. General education,
              not personalized financial advice. Powered by Google Gemini; please don&apos;t share personal details.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full p-1 text-mist hover:text-ivory"
            aria-label="Close advisor"
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          {messages.length === 0 && (
            <div>
              <p className="font-serif text-xl leading-snug text-ivory/90">
                Ask anything about your plan, a fund, or which account to use.
              </p>
              <div className="mt-5 flex flex-col items-start gap-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-line px-3.5 py-1.5 text-left text-sm text-ivory transition-colors hover:border-gold"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
              <div
                className={
                  m.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-sm bg-panel px-4 py-2.5 text-sm text-ivory"
                    : "text-sm leading-relaxed text-ivory/90"
                }
              >
                {m.parts.map((p, i) => {
                  if (p.type === "text") return <Markdown key={i} text={p.text} />;
                  if (p.type.startsWith("tool-")) {
                    const done = "state" in p && p.state === "output-available";
                    return (
                      <div key={i} className="my-2 inline-flex items-center gap-2 rounded-full border border-line px-2.5 py-0.5 text-xs text-mist">
                        <span className={`h-1.5 w-1.5 rounded-full ${done ? "bg-sage" : "animate-pulse bg-gold"}`} />
                        {done ? "Ran the numbers" : "Running the numbers…"}
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          ))}

          {status === "submitted" && (
            <div className="flex gap-1.5" aria-label="Advisor is thinking">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-md border border-claret/50 p-4 text-sm text-mist">
              <p className="text-claret">
                {error.message.includes("ADVISOR_BUSY")
                  ? "The advisor has had a lot of questions in the last minute."
                  : error.message.includes("ADVISOR_NOT_CONFIGURED")
                    ? "The advisor isn't switched on yet."
                    : "The advisor couldn't answer just now."}
              </p>
              <p className="mt-1">
                {error.message.includes("ADVISOR_NOT_CONFIGURED")
                  ? "Its AI key is missing or not working. The rest of the planner works as normal."
                  : "Wait a moment, then try again."}
              </p>
              <button
                type="button"
                onClick={() => regenerate()}
                className="mt-2 text-gold-soft underline decoration-gold/40 underline-offset-4"
              >
                Try again
              </button>
            </div>
          )}
        </div>

        <form
          className="border-t border-line px-4 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <div className="flex items-end gap-2 rounded-xl border border-line bg-panel/60 px-3 py-2 focus-within:border-gold">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask about funds, accounts or your goal"
              className="max-h-32 flex-1 resize-none bg-transparent py-1.5 text-sm text-ivory placeholder:text-mist/70 outline-none"
            />
            {busy ? (
              <button type="button" onClick={stop} className="rounded-lg px-3 py-1.5 text-sm text-mist hover:text-ivory">
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-lg bg-gold px-3 py-1.5 text-sm font-medium text-ink transition-opacity disabled:opacity-40"
              >
                Send
              </button>
            )}
          </div>
        </form>
      </aside>
    </>
  );
}

function Spark() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 text-gold" aria-hidden="true">
      <path d="M10 1.5l1.9 5.6 5.6 1.9-5.6 1.9L10 16.5l-1.9-5.6L2.5 9l5.6-1.9z" fill="currentColor" />
    </svg>
  );
}

/** Minimal markdown: paragraphs, "-"/"*"/"1." lists and **bold**. */
function Markdown({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        const isList = lines.every((l) => /^\s*([-*]|\d+\.)\s+/.test(l));
        if (isList)
          return (
            <ul key={i} className="my-2 space-y-1.5">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />
                  <span>{inline(l.replace(/^\s*([-*]|\d+\.)\s+/, ""))}</span>
                </li>
              ))}
            </ul>
          );
        if (/^#{1,4}\s/.test(b)) return <p key={i} className="mb-1 mt-3 font-serif text-lg text-ivory">{inline(b.replace(/^#+\s/, ""))}</p>;
        return (
          <p key={i} className="my-2">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold text-gold-soft">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}
