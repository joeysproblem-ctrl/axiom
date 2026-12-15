import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { joey, posters } from "./profile";
import {
  fmt,
  ratio,
  weight,
  multiplier,
  maxLoad,
  type Formula,
  type Unit,
} from "./math";
import { singles } from "./analytics";
import { Bars, Chart, Metrics, NumberField } from "./Charts";
import type { Go } from "./stations";

function Plates({ lb }: { lb: number }) {
  const remaining = (lb - 45) / 2;
  if (
    remaining < 0 ||
    remaining > 700 ||
    Math.abs(remaining / 2.5 - Math.round(remaining / 2.5)) > 0.000001
  )
    return <p>No exact 45 lb bar setup with this plate set.</p>;
  const plates: number[] = [];
  let rest = remaining;
  for (const plate of [45, 35, 25, 10, 5, 2.5])
    while (rest >= plate - 1e-6) {
      plates.push(plate);
      rest -= plate;
    }
  const dx = Math.min(17, 135 / plates.length);
  return (
    <div className="fit-plates">
      <svg viewBox="0 0 540 136" role="img" aria-label="Balanced weight plates">
        <rect
          x="6"
          y="61"
          width="528"
          height="14"
          rx="6"
          fill="#9c92bc"
          stroke="#4b3768"
          strokeWidth="3"
        />
        <path d="M11 65H529" stroke="white" strokeWidth="3" />
        {[-1, 1].map((s) => (
          <g key={s} transform={"translate(270 68) scale(" + s + " 1)"}>
            <rect x="92" y="-19" width="10" height="38" rx="3" fill="#51406c" />
            {plates.map((p, i) => (
              <rect
                key={i}
                className="fit-plate"
                style={{ animationDelay: i * 55 + "ms" }}
                x={104 + i * dx}
                y={-17 - p}
                width={dx + 1}
                height={34 + 2 * p}
                rx="5"
                stroke="#463661"
                strokeWidth="2.6"
                fill={
                  p === 45
                    ? "#fb74ae"
                    : p === 25
                      ? "#58ddc9"
                      : p === 10
                        ? "#ffbe61"
                        : "#b8a8fe"
                }
              />
            ))}
          </g>
        ))}
      </svg>
      <small>
        45 lb bar ·{" "}
        {plates.length ? plates.join(" + ") + " lb per side" : "Empty bar"}
      </small>
    </div>
  );
}
function Radar({
  values,
  names,
  index,
  choose,
}: {
  values: number[];
  names: string[];
  index: number;
  choose: (i: number) => void;
}) {
  const pos = (i: number, r: number) => [
    175 + Math.sin((i * 2 * Math.PI) / values.length) * r,
    150 - Math.cos((i * 2 * Math.PI) / values.length) * r,
  ];
  const top = Math.max(...values);
  return (
    <div className="fit-radar">
      <svg
        viewBox="0 0 350 300"
        aria-label="Best recorded load divided by bodyweight"
        role="group"
      >
        {[0.25, 0.5, 0.75, 1].map((n) => (
          <polygon
            key={n}
            points={values.map((_, i) => pos(i, 111 * n)).join(" ")}
            fill="#8267ad14"
            stroke="#ad9ac9"
          />
        ))}
        {values.map((v, i) => (
          <line
            key={i}
            x1="175"
            y1="150"
            x2={pos(i, 111)[0]}
            y2={pos(i, 111)[1]}
            stroke="#a48fd1"
          />
        ))}
        <polygon
          points={values.map((v, i) => pos(i, (111 * v) / top)).join(" ")}
          fill="#73efdd5e"
          stroke="#84f5df"
          strokeWidth="3"
        />
        {names.map((n, i) => {
          const [x, y] = pos(i, (111 * values[i]) / top),
            [a, b] = pos(i, 133);
          return (
            <g
              key={n}
              role="button"
              tabIndex={0}
              aria-label={n + " " + fmt(values[i], 2) + " times bodyweight"}
              onClick={() => choose(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  choose(i);
                }
              }}
            >
              <title>
                {n} · {fmt(values[i], 2)}×
              </title>
              <circle cx={x} cy={y} r="15" fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={i === index ? 9 : 5}
                fill={i === index ? "#ff91bc" : "#fff7ce"}
              />
              <text
                x={a}
                y={b + 5}
                textAnchor="middle"
                fill="white"
                fontSize="14"
              >
                {n
                  .replace("Incline bench press", "Incline")
                  .replace("Dumbbell curls", "Curls")
                  .replace("Overhead press", "OHP")}
              </text>
            </g>
          );
        })}
      </svg>
      <small>
        {names[index]} · {fmt(values[index], 2)}× bodyweight · outer ring{" "}
        {fmt(top, 2)}×
      </small>
    </div>
  );
}
export function Strength({
  exercise,
  u,
  go,
}: {
  exercise?: string;
  u: Unit;
  go: Go;
}) {
  const rows = joey.lifts;
  const [i, choose] = useState(
      Math.max(
        0,
        rows.findIndex((l) => l.name === exercise),
      ),
    ),
    [day, setDay] = useState(0);
  const record = rows[i],
    total = singles(rows).total;
  const scale = (v: number) => fmt(weight(v, "lb", u)) + " " + u;
  return (
    <>
      <div className="fit-split">
        <section className="fit-card">
          <div className="fit-kicker">
            Joey’s public dashboard · owner reported
          </div>
          <h2>{total ? scale(total) : "Strength records"}</h2>
          {total && (
            <p>
              Sum of Joey’s individually reported squat, bench and deadlift
              singles. No official competition total is claimed.
            </p>
          )}
          <Metrics
            items={[
              ...(joey.body
                ? [["Bodyweight", scale(joey.body)] as [string, string]]
                : []),
              ...(joey.years
                ? [["Lifting", joey.years + " years"] as [string, string]]
                : []),
              ...(joey.days
                ? [["Per week", joey.days + " days"] as [string, string]]
                : []),
            ]}
          />
          {joey.week && (
            <>
              <div className="fit-week">
                {joey.week.map((name, j) => (
                  <button
                    key={j}
                    aria-pressed={day === j}
                    onClick={() => setDay(j)}
                  >
                    <small>0{j + 1}</small>
                    {name}
                  </button>
                ))}
              </div>
              <p>
                Day {day + 1} · {joey.week[day]} ·{" "}
                {joey.week[day] === "Rest"
                  ? posters[3]
                  : (
                      {
                        Push: "Chest, shoulders and triceps",
                        Pull: "Back and biceps",
                        Legs: "Lower body",
                      } as Record<string, string>
                    )[joey.week[day]]}
              </p>
            </>
          )}
          {joey.goal && (
            <button className="fit-link" onClick={() => go("swim")}>
              Goal · Swim a mile in under {joey.goal.seconds / 60} min{" "}
              <ArrowRight />
            </button>
          )}
        </section>
        {record && (
          <section className="fit-card fit-highlight">
            <div className="fit-kicker">
              Best set · {record.each ? "per dumbbell" : "bar included"}
            </div>
            <h2>{record.name}</h2>
            <strong className="fit-big">
              {scale(record.load)} × {record.reps}
            </strong>
            {record.each ? (
              <div className="fit-dumbbell">
                ✦ {scale(record.load)} in each hand ✦
              </div>
            ) : (
              <Plates key={record.name} lb={record.load} />
            )}
            <p>
              {joey.body &&
                fmt(ratio(record.load, joey.body), 2) + "× bodyweight · "}
              {record.reps === 1
                ? "Reported single"
                : "Epley estimate " + scale(maxLoad(record.load, record.reps))}
            </p>
            <button
              className="fit-primary"
              onClick={() => go("calculator", record.name)}
            >
              Explore this lift <ArrowRight />
            </button>
          </section>
        )}
      </div>
      <div className="fit-records">
        {rows.map((l, j) => (
          <button key={l.name} aria-pressed={i === j} onClick={() => choose(j)}>
            <small>{l.name}</small>
            <strong>
              {scale(l.load)} × {l.reps}
            </strong>
            <span>
              {l.each ? "Per dumbbell" : l.reps === 1 ? "Single" : "Rep record"}
            </span>
          </button>
        ))}
      </div>
      <div className="fit-split">
        <section className="fit-card">
          <h3>Reported load by exercise</h3>
          <Bars
            rows={rows.map((l) => [l.name, weight(l.load, "lb", u)])}
            choose={choose}
            unit={u}
          />
          <p>
            Reps vary across lifts. The curl uses one dumbbell. These loads
            alone can’t measure effort.
          </p>
        </section>
        {joey.body && rows.length >= 3 && (
          <section className="fit-card">
            <h3>Load ÷ bodyweight</h3>
            <Radar
              index={i}
              names={rows.map((r) => r.name)}
              values={rows.map((r) => ratio(r.load, joey.body))}
              choose={choose}
            />
          </section>
        )}
      </div>
    </>
  );
}
export function Calculator({ exercise, u }: { exercise?: string; u: Unit }) {
  const lift = joey.lifts.find((l) => l.name === exercise) ?? joey.lifts[0];
  const [pounds, set] = useState(lift?.load ?? 0),
    [body, weigh] = useState(joey.body ?? NaN),
    [reps, count] = useState(lift?.reps ?? 1);
  const [formula, change] = useState<Formula>("Epley");
  const w = weight(pounds, "lb", u),
    b = weight(body, "lb", u);
  const estimate = maxLoad(w, reps, formula),
    valid = Number.isFinite(estimate) && pounds <= 9999;
  return (
    <div className="fit-split">
      <section className="fit-card">
        <div className="fit-kicker">
          Try a set · {lift?.name} {lift?.each ? "· per hand" : ""}
        </div>
        <h2>One-rep max</h2>
        <p>This scratch pad never saves to the journal.</p>
        <div className="fit-fields">
          <NumberField
            label={"Weight (" + u + ")"}
            min={0.01}
            value={w}
            change={(v) => set(weight(v, u, "lb"))}
          />
          <NumberField
            label="Repetitions"
            min={1}
            max={12}
            step={1}
            value={reps}
            change={count}
          />
          <NumberField
            label={"Bodyweight (" + u + ")"}
            min={0.01}
            value={b}
            change={(v) => weigh(weight(v, u, "lb"))}
          />
          <label>
            Formula
            <select
              value={formula}
              onChange={(e) => change(e.target.value as Formula)}
            >
              <option>Epley</option>
              <option>Brzycki</option>
            </select>
          </label>
        </div>
        {valid ? (
          <>
            <p>
              {reps === 1 ? "Single · entered weight" : "Estimated maximum"} ·{" "}
              {formula}
            </p>
            <strong className="fit-big">
              {fmt(estimate)} {u}
            </strong>
            <Metrics
              items={[
                ["Epley", fmt(maxLoad(w, reps)) + " " + u],
                ["Brzycki", fmt(maxLoad(w, reps, "Brzycki")) + " " + u],
                ["Max / BW", b > 0 ? fmt(ratio(estimate, b), 2) + "×" : "—"],
              ]}
            />
          </>
        ) : (
          <p role="alert">
            Use a positive weight up to 9,999 lb and 1–12 whole reps.
          </p>
        )}
        <details open>
          <summary>How it works</summary>
          <p>
            Epley · w(1 + r/30)
            <br />
            Brzycki · 36w/(37 − r)
          </p>
          <p>
            For one rep both use w. Estimates assume a set near your limit.
            Fatigue, technique and higher reps can widen the error. These are
            estimates, not prescriptions.
          </p>
        </details>
      </section>
      <section className="fit-card">
        {valid && (
          <>
            <Chart
              title="Predicted load by repetitions"
              points={Array.from({ length: 12 }, (_, i) => ({
                x: i + 1,
                label: i + 1 + " reps",
                y: estimate / multiplier(i + 1, formula),
              }))}
              unit={u}
              overlay={Array.from(
                { length: 12 },
                (_, i) =>
                  estimate /
                  multiplier(i + 1, formula === "Epley" ? "Brzycki" : "Epley"),
              )}
              tag={formula === "Epley" ? "Brzycki" : "Epley"}
            />
            <small>
              Mint · selected formula. Pink · alternate curve, same maximum.
            </small>
            <h3>Percentages of max</h3>
            <Bars
              unit={u}
              rows={[50, 60, 70, 75, 80, 85, 90, 95].map((n) => [
                n + "%",
                (estimate * n) / 100,
              ])}
            />
          </>
        )}
      </section>
    </div>
  );
}
