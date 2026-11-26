import { Mix } from "@/lib/canada";

const SEGMENTS = [
  { key: "canada", label: "Canada", color: "#c8a96a" },
  { key: "us", label: "U.S.", color: "#8f7a4e" },
  { key: "intl", label: "Intl. developed", color: "#5b6e8c" },
  { key: "em", label: "Emerging", color: "#3a4d6e" },
  { key: "bonds", label: "Bonds", color: "#7fa894" },
] as const;

export default function MixBar({ mix, legend = true }: { mix: Mix; legend?: boolean }) {
  const parts = SEGMENTS.filter((s) => mix[s.key] > 0);
  return (
    <div>
      <div className="flex h-2 overflow-hidden rounded-full bg-line" role="img" aria-label="Fund allocation">
        {parts.map((s) => (
          <span key={s.key} style={{ width: `${mix[s.key]}%`, background: s.color }} />
        ))}
      </div>
      {legend && (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-mist">
          {parts.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              {s.label} {Math.round(mix[s.key])}%
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
