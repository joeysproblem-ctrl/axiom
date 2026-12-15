import { useState } from "react";
import { dt, feet, type Result } from "./environment";
import { percent } from "./data";
import type { Trace } from "./learning";
export function Plot({
  title,
  lines,
  x,
  axis,
  ratio = false,
}: {
  title: string;
  lines: { label: string; values: number[] }[];
  x: number[];
  axis: string;
  ratio?: boolean;
}) {
  const [index, set] = useState<number>();
  if (
    x.length === 0 ||
    !lines.length ||
    lines.some((l) => l.values.length !== x.length)
  )
    return <p>Awaiting experiment data</p>;
  const ys = lines.flatMap((l) => l.values);
  const low = ratio ? 0 : Math.min(...ys),
    high = ratio ? 1 : Math.max(...ys);
  const min = low === high ? low - 1 : low,
    max = low === high ? high + 1 : high;
  const l = Math.min(...x),
    r = Math.max(...x),
    i = Math.min(index ?? x.length - 1, x.length - 1);
  const px = (v: number) => 65 + (404 * (v - l)) / (r - l || 1),
    py = (v: number) => 158 - (137 * (v - min)) / (max - min);
  const colors = ["#7cffe0", "#ff92c5", "#ffe19b", "#b4b8ff", "#edffbf"];
  const fmt = (v: number) =>
    ratio ? percent(v) : Number(v.toFixed(2)).toString();
  return (
    <figure className="cw-plot">
      <figcaption>{title}</figcaption>
      <svg
        viewBox="0 0 490 195"
        role="img"
        aria-label={title + " by " + axis}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect(),
            at = ((e.clientX - rect.left) / rect.width) * 490;
          let j = 0;
          for (let k = 1; k < x.length; k++)
            if (Math.abs(px(x[k]) - at) < Math.abs(px(x[j]) - at)) j = k;
          set(j);
        }}
      >
        {[0, 0.5, 1].map((t) => {
          const v = min + (max - min) * t;
          return (
            <g key={t}>
              <path
                d={"M62 " + py(v) + "h412"}
                stroke="#c6a6ed"
                strokeDasharray="3 5"
                opacity=".6"
              />
              <text x="55" y={py(v) + 5} textAnchor="end">
                {fmt(v)}
              </text>
            </g>
          );
        })}
        {lines.map((line, j) => (
          <g key={line.label}>
            <path
              fill="none"
              stroke={colors[j]}
              strokeWidth="3"
              strokeLinejoin="round"
              d={line.values
                .map((v, k) => (k ? "L" : "M") + px(x[k]) + " " + py(v))
                .join(" ")}
            />
            <circle
              cx={px(x[i])}
              cy={py(line.values[i])}
              r="5"
              stroke="#fff"
              fill={colors[j]}
            />
          </g>
        ))}
        <path
          d={"M" + px(x[i]) + " 14v153"}
          stroke="white"
          strokeDasharray="3 3"
        />
        <text x="62" y="184">
          {+l.toFixed(2)}
        </text>
        <text x="267" y="184" textAnchor="middle">
          {axis}
        </text>
        <text x="470" y="184" textAnchor="end">
          {+r.toFixed(2)}
        </text>
      </svg>
      <div>
        <span>
          {axis} {+x[i].toFixed(2)}
        </span>{" "}
        {lines.map((v, j) => (
          <span key={j} style={{ color: colors[j] }}>
            {v.label} {fmt(v.values[i])}
          </span>
        ))}
      </div>
      <input
        aria-label={"Inspect " + title}
        type="range"
        max={x.length - 1}
        min={0}
        value={i}
        onChange={(e) => set(+e.target.value)}
      />
    </figure>
  );
}
export function Curves({ trace }: { trace: Trace[] }) {
  const x = trace.map((v) => v.generation);
  return (
    <div className="cw-two">
      <Plot
        title="Mean return"
        axis="Generation"
        x={x}
        lines={[{ label: "R", values: trace.map((v) => v.reward) }]}
      />
      <Plot
        title="Success & stability"
        axis="Generation"
        x={x}
        ratio
        lines={[
          { label: "Success", values: trace.map((v) => v.success) },
          { label: "Stability", values: trace.map((v) => v.stability) },
        ]}
      />
    </div>
  );
}
export function Motion({ run }: { run: Result }) {
  const frames = run.frames,
    t = frames.map((f) => f.tick * dt);
  return (
    <>
      <div className="cw-two">
        <Plot
          title="Joint openings · degrees"
          axis="Seconds"
          x={t}
          lines={[
            { label: "L hip", values: frames.map((f) => f.left) },
            { label: "R hip", values: frames.map((f) => f.right) },
            { label: "Arms", values: frames.map((f) => f.arm) },
          ]}
        />
        <Plot
          title="Mass center path · m"
          axis="Horizontal m"
          x={frames.map((f) => f.mid.x)}
          lines={[{ label: "Height", values: frames.map((f) => f.mid.y) }]}
        />
      </div>
      <div className="cw-plot">
        <h3>Contact timing</h3>
        {feet.map((foot, i) => (
          <div key={i} className="cw-contact">
            <span>{foot}</span>
            <div>
              {frames.map((f) => (
                <i
                  key={f.tick}
                  data-lit={!!(f.contacts & (1 << i))}
                  title={(f.tick * dt).toFixed(2) + " s"}
                />
              ))}
            </div>
          </div>
        ))}
        <small>
          0 → {t.at(-1)?.toFixed(2)} seconds · Each mint tick marks a pad within
          2.7 cm of the mat.
        </small>
      </div>
    </>
  );
}
