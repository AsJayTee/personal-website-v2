type Tone = "blue" | "orange" | "red" | "aqua" | "grey";

type Series = { name: string; tone: Tone };
type Group = { label: string; values: number[] };

const toneVar: Record<Tone, string> = {
  blue: "var(--chart-blue)",
  orange: "var(--chart-orange)",
  red: "var(--chart-red)",
  aqua: "var(--chart-aqua)",
  grey: "var(--chart-grey)",
};

// Room kept at the right of each bar row for its value label, so a full-length bar never pushes it out.
const LABEL_ROOM = "3.25rem";
const at = (share: number) => `calc((100% - ${LABEL_ROOM}) * ${share})`;

/**
 * Horizontal grouped bars for project pages. Use in MDX:
 *   <BarChart title="…" unit="%" max={100}
 *     series={[{ name: "No liar", tone: "blue" }, …]}
 *     groups={[{ label: "MMLU", values: [73.6, …] }, …]} />
 * Each group gets one bar per series, in series order. Bars are HTML, so the text stays readable
 * at phone width and the colours follow the site's light/dark theme. Hovering a bar names it, and
 * the numbers are also available as a table underneath.
 */
export default function BarChart({
  title,
  caption,
  series,
  groups,
  max,
  unit = "",
  decimals = 0,
  reference,
}: {
  title: string;
  caption?: string;
  series: Series[];
  groups: Group[];
  max: number;
  unit?: string;
  decimals?: number;
  /** A thin line marking a value worth comparing against, such as "a fair split". */
  reference?: { value: number; label: string };
}) {
  const fmt = (v: number) => `${v.toFixed(decimals)}${unit}`;

  return (
    <figure className="rounded-xl border border-line bg-card p-5 sm:p-6">
      <p className="text-[15px] font-medium leading-snug text-fg">{title}</p>

      {series.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted" aria-hidden>
          {series.map((s) => (
            <span key={s.name} className="flex items-center gap-2">
              <span className="size-2.5 rounded-[3px]" style={{ background: toneVar[s.tone] }} />
              {s.name}
            </span>
          ))}
        </div>
      )}

      <div className="relative mt-5">
        {/* Baseline the bars grow from. */}
        <div className="absolute inset-y-0 left-0 w-px bg-line-strong" />
        {reference && (
          <div className="absolute inset-y-0 w-px bg-subtle/60" style={{ left: at(reference.value / max) }}>
            <span className="absolute -top-5 left-1.5 whitespace-nowrap text-[12px] text-subtle">
              {reference.label}
            </span>
          </div>
        )}

        <div className={`space-y-4 ${reference ? "pt-2" : ""}`}>
          {groups.map((g) => (
            <div key={g.label}>
              {/* The label sits on the card colour so a reference line passes behind it, not through it. */}
              <p className="mb-1.5 pl-3 text-[13px] text-muted">
                <span className="relative bg-card pr-1.5">{g.label}</span>
              </p>
              <div className="space-y-0.5">
                {g.values.map((v, i) => {
                  const s = series[i];
                  const share = Math.max(0, Math.min(1, v / max));
                  return (
                    <div
                      key={s.name}
                      className="group/bar relative h-3.5"
                      title={`${g.label} · ${s.name}: ${fmt(v)}`}
                      role="img"
                      aria-label={`${g.label}, ${s.name}: ${fmt(v)}`}
                    >
                      <div
                        className="absolute inset-y-0 left-0 rounded-r-sm transition-opacity group-hover/bar:opacity-80"
                        style={{ width: at(share), background: toneVar[s.tone] }}
                      />
                      <span
                        className="absolute top-1/2 -translate-y-1/2 pl-1.5 text-[12px] leading-none tabular-nums text-muted"
                        style={{ left: at(share) }}
                      >
                        {fmt(v)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {caption && <figcaption className="mt-5 text-sm leading-relaxed text-subtle">{caption}</figcaption>}

      <details className="mt-4 text-sm text-subtle">
        <summary className="cursor-pointer select-none hover:text-fg">Show as a table</summary>
        <div className="prose mt-3">
          <table>
            <thead>
              <tr>
                <th />
                {series.map((s) => (
                  <th key={s.name}>{s.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g.label}>
                  <td>{g.label}</td>
                  {g.values.map((v, i) => (
                    <td key={series[i].name}>{fmt(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
