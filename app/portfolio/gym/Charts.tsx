import { useState, type ReactNode } from "react";
import { fmt, type Point } from "./math";
export function Metrics({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="fit-metrics">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <p className="fit-empty">✧ {children}</p>;
}
export function Chart({
  title,
  points,
  unit = "",
  fit,
  overlay,
  tag,
  mode = "line",
  empty = "Log measurements on two different dates to see this curve.",
  zero = false,
}: {
  title: string;
  points: Point[];
  unit?: string;
  fit?: (x: number) => number;
  overlay?: number[];
  tag?: string;
  mode?: "line" | "scatter" | "bars";
  empty?: string;
  zero?: boolean;
}) {
  const [selected, set] = useState<number>();
  const data = points
    .map((p, i) => ({ ...p, extra: overlay?.[i] ?? NaN }))
    .filter((p) => Number.isFinite(p.y) && Number.isFinite(p.x));
  if (data.length < (mode === "bars" ? 1 : 2))
    return (
      <section>
        <h3>{title}</h3>
        <Empty>{empty}</Empty>
      </section>
    );
  const xs = data.map((p) => p.x),
    a = Math.min(...xs),
    b = Math.max(...xs);
  if (a === b && mode !== "bars")
    return (
      <section>
        <h3>{title}</h3>
        <Empty>{empty}</Empty>
      </section>
    );
  const ys = data.flatMap((p) => [p.y, p.extra]).filter(Number.isFinite);
  if (fit) ys.push(fit(a), fit(b));
  if (zero || mode === "bars") ys.push(0);
  const min = Math.min(...ys),
    max = Math.max(...ys);
  const radius = min === max ? Math.max(1, Math.abs(min) * 0.05) : 0;
  const lo = min - radius,
    hi = max + radius,
    pad = Math.max(0.01, (hi - lo) * 0.07);
  const x = (v: number) => (a === b ? 280 : 57 + (465 * (v - a)) / (b - a)),
    y = (v: number) => 175 - (149 * (v - lo + pad)) / (hi - lo + 2 * pad);
  const cursor = Math.min(selected ?? data.length - 1, data.length - 1),
    active = data[cursor];
  const every = Math.max(1, Math.ceil(data.length / 540));
  const shown = data.filter((_, i) => i % every === 0 || i === data.length - 1);
  return (
    <figure className="fit-trace">
      <figcaption>{title}</figcaption>
      <svg
        viewBox="0 0 560 211"
        role="img"
        aria-label={title + " · " + data.length + " observations"}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect(),
            px = ((e.clientX - rect.left) * 560) / rect.width;
          let i = 0;
          for (let j = 1; j < data.length; j++)
            if (Math.abs(x(data[j].x) - px) < Math.abs(x(data[i].x) - px))
              i = j;
          set(i);
        }}
      >
        {[0, 0.5, 1].map((k) => {
          const v = lo + (hi - lo) * k;
          return (
            <g key={k}>
              <path
                stroke="#dbcef34a"
                d={"M54 " + y(v) + "h480"}
                strokeDasharray="5 5"
              />
              <text
                x="49"
                y={y(v) + 4}
                textAnchor="end"
                fill="#eee3ff"
                fontSize="13"
              >
                {Math.abs(v) > 9999 ? fmt(v / 1000) + "k" : fmt(v, 2)}
              </text>
            </g>
          );
        })}
        {zero && <path stroke="#efe2ff" d={"M54 " + y(0) + "h480"} />}
        {mode === "line" && (
          <polyline
            points={shown.map((p) => [x(p.x), y(p.y)]).join(" ")}
            stroke="#89f4de"
            strokeWidth="3.5"
            fill="none"
            strokeLinejoin="round"
          />
        )}
        {fit && (
          <line
            x1={x(a)}
            y1={y(fit(a))}
            x2={x(b)}
            y2={y(fit(b))}
            stroke="#ff92c2"
            strokeWidth="3.8"
          />
        )}
        {overlay && (
          <polyline
            points={shown
              .filter((p) => Number.isFinite(p.extra))
              .map((p) => [x(p.x), y(p.extra)])
              .join(" ")}
            stroke="#ff97bb"
            strokeWidth="3"
            fill="none"
          />
        )}
        {shown.map((p, i) =>
          mode === "bars" ? (
            <rect
              key={i}
              x={x(p.x) - Math.min(14, 195 / shown.length)}
              y={y(p.y)}
              width={Math.min(28, 390 / shown.length)}
              height={Math.max(1, y(0) - y(p.y))}
              rx={3}
              fill="#82ecdd"
            />
          ) : (
            <circle
              key={i}
              cx={x(p.x)}
              cy={y(p.y)}
              r={shown.length > 100 ? 2 : 4.7}
              fill="#96ffeb"
              stroke="#35305a"
            />
          ),
        )}
        <path
          d={"M" + x(active.x) + " 17V179"}
          stroke="#fff"
          strokeDasharray="4 4"
        />
        <circle
          cx={x(active.x)}
          cy={y(active.y)}
          r="7"
          fill="#ffdd8d"
          stroke="#fff8eb"
          strokeWidth="2"
        />
        <text x="52" y="203" fill="#e8dafa" fontSize="15">
          {data[0].label}
        </text>
        <text x="535" y="203" textAnchor="end" fill="#e8dafa" fontSize="15">
          {data.at(-1)!.label}
        </text>
      </svg>
      <div className="fit-caption">
        <span>
          {active.label} · {fmt(active.y, 2)} {unit}
        </span>
        {tag && (
          <span>
            {tag} {fmt(fit ? fit(active.x) : active.extra, 2)}
          </span>
        )}
      </div>
      {data.length > 1 && (
        <input
          aria-label={"Inspect " + title}
          aria-valuetext={active.label + " " + fmt(active.y, 2) + " " + unit}
          type="range"
          min={0}
          max={data.length - 1}
          value={cursor}
          onChange={(e) => set(+e.target.value)}
        />
      )}
    </figure>
  );
}
export function Bars({
  rows,
  unit = "",
  choose,
}: {
  rows: [string, number][];
  unit?: string;
  choose?: (i: number) => void;
}) {
  const top = Math.max(0.001, ...rows.map(([, v]) => v));
  return (
    <div className="fit-bars">
      {rows.map(([label, v], i) => {
        const content = (
          <>
            <span>{label}</span>
            <i>
              <b style={{ width: (v / top) * 100 + "%" }} />
            </i>
            <strong>
              {fmt(v)} {unit}
            </strong>
          </>
        );
        return choose ? (
          <button key={label} onClick={() => choose(i)}>
            {content}
          </button>
        ) : (
          <div key={label}>{content}</div>
        );
      })}
    </div>
  );
}
export function NumberField({
  label,
  value,
  change,
  min = 0,
  max = 100000,
  step = "any",
}: {
  label: string;
  value: number;
  change: (v: number) => void;
  min?: number;
  max?: number;
  step?: number | "any";
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode={step === 1 ? "numeric" : "decimal"}
        min={min}
        max={max}
        step={step}
        required
        value={Number.isFinite(value) ? +value.toFixed(5) : ""}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}
