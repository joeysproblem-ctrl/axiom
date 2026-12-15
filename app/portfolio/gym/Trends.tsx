import { useState } from "react";
import { Bars, Chart, Metrics, Empty } from "./Charts";
import {
  aggregate,
  daily,
  day,
  distribution,
  iso,
  monday,
  prs,
  volume,
} from "./analytics";
import { fmt, sum, rolling, weight, type Unit } from "./math";
import type { Lift } from "./storage";
import { today } from "./storage";
import type { Go } from "./stations";

export function useDates<T extends { date: string }>(input: T[]) {
  const [from, setFrom] = useState(""),
    [to, setTo] = useState("");
  const rows = input
    .filter((r) => (!from || r.date >= from) && (!to || r.date <= to))
    .sort((a, b) => a.date.localeCompare(b.date));
  const filters = (
    <>
      <label>
        From
        <input
          type="date"
          max={to || today()}
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
      </label>
      <label>
        Through
        <input
          type="date"
          min={from}
          max={today()}
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
      </label>
      {from && to && from > to && (
        <small role="alert">Choose a start date before the end.</small>
      )}
    </>
  );
  return { rows, filters };
}
export function Exercise({
  names,
  value,
  choose,
}: {
  names: string[];
  value: string;
  choose: (s: string) => void;
}) {
  return (
    <label>
      Exercise
      <select value={value} onChange={(e) => choose(e.target.value)}>
        {names.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
    </label>
  );
}
function Calendar({ rows }: { rows: Lift[] }) {
  const [cursor, set] = useState<string>(),
    [inspect, pick] = useState("");
  const months = [...new Set(rows.map((r) => r.date.slice(0, 7)))];
  const month = cursor && months.includes(cursor) ? cursor : months.at(-1)!;
  const first = day(month + "-01"),
    start = day(monday(month + "-01"));
  const counts = new Map(
    aggregate(
      rows,
      (r) => r.date,
      (r) => r.sets,
    ),
  );
  const max = Math.max(...counts.values(), 1);
  return (
    <section className="fit-card">
      <h3>Training days</h3>
      <label>
        Month
        <select
          value={month}
          onChange={(e) => {
            set(e.target.value);
            pick("");
          }}
        >
          {months.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <div className="fit-calendar">
        {[..."MTWTFSS"].map((d, i) => (
          <b key={i}>{d}</b>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const date = iso(start + i),
            n = counts.get(date) ?? 0;
          if (!date.startsWith(month))
            return start + i < first ? <i key={i} /> : null;
          return (
            <button
              key={date}
              style={{
                background: n
                  ? "color-mix(in srgb,#43dbc8 " +
                    (25 + (75 * n) / max) +
                    "%,white)"
                  : "#ede6f5",
              }}
              aria-label={date + " · " + n + " sets"}
              title={date + " · " + n + " sets"}
              onFocus={() => pick(date)}
              onClick={() => pick(date)}
            >
              {date.slice(-2)}
            </button>
          );
        })}
      </div>
      <small>
        {inspect && inspect.startsWith(month)
          ? inspect + " · " + (counts.get(inspect) ?? 0) + " sets"
          : "Deeper mint means more sets. Blank days have no matching log."}
      </small>
    </section>
  );
}
export function Trends({ lifts, u, go }: { lifts: Lift[]; u: Unit; go: Go }) {
  const { filters, rows } = useDates(lifts);
  const names = [...new Set(lifts.map((r) => r.exercise))];
  const [exercise, choose] = useState(names[0] ?? ""),
    [all, scope] = useState(true),
    [period, change] = useState("Week"),
    [window, set] = useState(3);
  const subset = rows.filter((r) => r.exercise === exercise),
    series = daily(subset, u);
  const filtered = all ? rows : subset;
  const data = (key: "load" | "estimate" | "relative" | "reps" | "sets") =>
    series
      .map((r) => ({ x: day(r.date), y: r[key], label: r.date }))
      .filter((p) => Number.isFinite(p.y));
  const periods = aggregate(
    filtered,
    (r) => (period === "Week" ? monday(r.date) : r.date.slice(0, 7)),
    (r) => volume(r, u),
  );
  const records = prs(filtered, u);
  const freq = aggregate(
    [...new Map(filtered.map((r) => [r.date + " " + r.exercise, r])).values()],
    (r) => r.exercise,
    () => 1,
  );
  if (!lifts.length)
    return (
      <Empty>
        Log strength sets to start a calendar and see your own history.
      </Empty>
    );
  return (
    <>
      <div className="fit-card fit-fields">
        <Exercise names={names} value={exercise} choose={choose} />
        {filters}
        <label>
          Rolling window
          <select value={window} onChange={(e) => set(+e.target.value)}>
            {[2, 3, 5, 7].map((x) => (
              <option key={x} value={x}>
                {x} training days
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="fit-card">
        <h2>{exercise}</h2>
        <p>
          Daily best load and Epley estimates for sets of 1–12 reps. Relative
          strength uses recorded same-set bodyweight. Pink tracks a trailing
          average over logged days.
        </p>
        <div className="fit-split">
          {(["load", "estimate", "relative", "reps"] as const).map((k, i) => {
            const pts = data(k);
            return (
              <Chart
                key={k}
                title={
                  [
                    "Peak load",
                    "Estimated 1RM",
                    "Load / bodyweight",
                    "Daily reps",
                  ][i]
                }
                points={pts}
                overlay={rolling(
                  pts.map((p) => p.y),
                  window,
                )}
                tag={window + "d mean"}
                unit={[u, u, "×", "reps"][i]}
                empty={
                  k === "relative"
                    ? "Include bodyweight on two dates to plot this ratio."
                    : undefined
                }
              />
            );
          })}
        </div>
      </div>
      <div className="fit-card">
        <h2>Workload & balance</h2>
        <div className="fit-tabs">
          <button aria-pressed={all} onClick={() => scope(true)}>
            All exercises
          </button>
          <button aria-pressed={!all} onClick={() => scope(false)}>
            {exercise} only
          </button>
        </div>
        <Metrics
          items={[
            ["Dates", new Set(filtered.map((r) => r.date)).size],
            ["Sets", sum(filtered.map((r) => r.sets))],
            ["Reps", sum(filtered.map((r) => r.reps * r.sets))],
            ["Volume", fmt(sum(filtered.map((r) => volume(r, u)))) + " " + u],
          ]}
        />
        <div className="fit-tabs">
          {["Week", "Month"].map((v) => (
            <button
              key={v}
              aria-pressed={period === v}
              onClick={() => change(v)}
            >
              {v}
            </button>
          ))}
        </div>
        <Chart
          mode="bars"
          title={period + "ly volume"}
          points={periods.map(([label, y], x) => ({ label, x, y }))}
          unit={u}
          empty="No sets in this period."
        />
        <small>
          Sets × reps × external load. Only logged periods appear. Weeks start
          on Monday.
        </small>
      </div>
      {filtered.length > 0 && (
        <div className="fit-split">
          <Calendar rows={filtered} />
          <div className="fit-card">
            <h3>Primary muscle · sets</h3>
            <Bars rows={distribution(filtered)} />
            <h3>Exercise frequency · days</h3>
            <Bars rows={freq} />
            <p>
              One primary group per set. Distribution describes your log, not
              training quality.
            </p>
          </div>
        </div>
      )}
      <section className="fit-card">
        <h3>Record timeline</h3>
        <p>
          First and improved loads for each exercise and rep count within this
          view.
        </p>
        <div className="fit-scroll">
          {records.map((r) => (
            <div className="fit-entry" key={r.id}>
              <small>{r.date}</small>
              {r.exercise}
              <b>
                {fmt(weight(r.load, r.unit, u))} {u} × {r.reps}
              </b>
            </div>
          ))}
        </div>
        <button
          className="fit-primary"
          onClick={() => go("research", exercise)}
        >
          Analyze this exercise
        </button>
      </section>
    </>
  );
}
