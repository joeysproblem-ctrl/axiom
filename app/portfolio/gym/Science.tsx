import { useState } from "react";
import { daily, day, iso } from "./analytics";
import {
  weight,
  fmt,
  regression,
  rolling,
  correlation,
  type Unit,
} from "./math";
import { Bars, Chart, Metrics, Empty } from "./Charts";
import type { Lift } from "./storage";
import { Exercise, useDates } from "./Trends";
import type { Go } from "./stations";

// Separate, illustrative arrays. These are never workout records.
const demo = [112, 116, 115, 121, 120, 108, 124, 125, 123, 129, 126, 131].map(
  (load, i) => ({
    x: i * 4,
    label: "Day " + i * 4,
    load,
    estimate: load * (1 + ((i % 3) + 3) / 30),
    volume: load * (3 + (i % 3)) * (2 + (i % 2)),
    reps: (3 + (i % 3)) * (2 + (i % 2)),
  }),
);
export function Science({
  lifts,
  u,
  go,
  initial,
}: {
  lifts?: Lift[];
  u: Unit;
  go: Go;
  initial?: string;
}) {
  const synthetic = lifts === undefined;
  const [advanced, toggle] = useState(false),
    [horizon, project] = useState(7);
  const [target, set] = useState<"estimate" | "load">("load");
  const [excluded, exclude] = useState<string[]>([]);
  const { rows, filters } = useDates(lifts ?? []);
  const names = [...new Set((lifts ?? []).map((r) => r.exercise))];
  const [exercise, choose] = useState(initial ?? names[0]);
  const dates = daily(
    rows.filter((r) => r.exercise === exercise),
    u,
  );
  const first = dates.length ? day(dates[0].date) : 0;
  const full = synthetic
    ? demo.map((r) => ({
        ...r,
        load: weight(r.load, "lb", u),
        estimate: weight(r.estimate, "lb", u),
        volume: weight(r.volume, "lb", u),
      }))
    : dates.map((r) => ({ ...r, x: day(r.date) - first, label: r.date }));
  const eligible = full.filter((r) => Number.isFinite(r[target]));
  const chosen = eligible.filter((r) => !excluded.includes(r.label));
  const points = chosen.map((r) => ({ x: r.x, label: r.label, y: r[target] }));
  const fit = regression(points),
    future = (points.at(-1)?.x ?? 0) + horizon,
    forecast = fit?.forecast(future);
  const columns = ["x", "load", "estimate", "volume", "reps"] as const;
  const labels = ["Day", "Load", "Max", "Vol.", "Reps"];
  const [pair, select] = useState([1, 3]);
  const complete = chosen.filter((r) => Number.isFinite(r.estimate));
  const corr = (i: number, j: number) =>
    correlation(
      complete.map((r) => r[columns[i]]),
      complete.map((r) => r[columns[j]]),
    );
  return (
    <>
      <div className="fit-banner">
        <div>
          <b>
            {synthetic ? "Synthetic teaching data" : "Private measurements"}
          </b>
          <p>
            {synthetic
              ? "Invented numbers for learning. Try dropping Day 20. These observations never count toward records."
              : "Daily maxima from your local training journal. Changing this view never changes your records."}
          </p>
        </div>
        <button onClick={() => go(synthetic ? "research" : "lab")}>
          {synthetic ? "Use my journal" : "Try teaching data"}
        </button>
      </div>
      <section className="fit-card">
        <div className="fit-tabs">
          <button aria-pressed={!advanced} onClick={() => toggle(false)}>
            Plain English
          </button>
          <button aria-pressed={advanced} onClick={() => toggle(true)}>
            Show the math
          </button>
        </div>
        <div className="fit-fields">
          {!synthetic && (
            <>
              <Exercise
                names={names}
                value={exercise ?? ""}
                choose={(s) => {
                  choose(s);
                  exclude([]);
                }}
              />
              {filters}
            </>
          )}
          <label>
            Response
            <select
              value={target}
              onChange={(e) => set(e.target.value as typeof target)}
            >
              <option value="load">Peak load</option>
              <option value="estimate">Epley max · 1–12 reps</option>
            </select>
          </label>
          <label>
            Forecast horizon
            <select value={horizon} onChange={(e) => project(+e.target.value)}>
              {[1, 3, 7, 14, 21, 28].map((d) => (
                <option key={d} value={d}>
                  {d} days
                </option>
              ))}
            </select>
          </label>
        </div>
        {eligible.length > 0 && (
          <>
            <p>
              Toggle dates to refit · {points.length} of {eligible.length}{" "}
              included
            </p>
            <div className="fit-tabs fit-scroll">
              {eligible.map((r) => (
                <button
                  key={r.label}
                  aria-pressed={!excluded.includes(r.label)}
                  onClick={() =>
                    exclude(
                      excluded.includes(r.label)
                        ? excluded.filter((v) => v !== r.label)
                        : [...excluded, r.label],
                    )
                  }
                >
                  {r.label} · {fmt(r[target])}
                </button>
              ))}
            </div>
            <button className="fit-link" onClick={() => exclude([])}>
              Restore all dates
            </button>
          </>
        )}
      </section>
      {fit ? (
        <>
          <section className="fit-card">
            <h2>
              {synthetic ? "Teaching model" : "My fit"} ·{" "}
              {target === "estimate" ? "estimated max" : "peak load"}
            </h2>
            <Metrics
              items={[
                ["Slope", fmt(fit.slope, 3) + " " + u + "/day"],
                ["Intercept", fmt(fit.intercept, 2) + " " + u],
                ["R²", fmt(fit.r2, 3)],
                ["Sample SD", fmt(fit.sd, 2) + " " + u],
              ]}
            />
            <p>
              {advanced
                ? "Least squares · ŷ = a + bx, where b = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)² and a = ȳ − bx̄. R² = 1 − SSE/SST. Constant responses have undefined R². Sample SD divides the sum of squared deviations by n−1 before taking the square root."
                : "The line changes by " +
                  fmt(fit.slope, 3) +
                  " " +
                  u +
                  " per day. The intercept is its estimate at day zero. R² measures how much of the observed variation the line explains. SD describes the spread of your observations."}
            </p>
            <small>
              Day zero · {synthetic ? "start of the example" : dates[0]?.date}.
              A dash means the statistic is undefined.
            </small>
            <div className="fit-split">
              <Chart
                title="Observed vs fitted"
                points={points}
                unit={u}
                mode="scatter"
                fit={fit.predict}
                tag="Fit"
              />
              <Chart
                title="Residuals by day"
                points={fit.residuals}
                unit={u}
                mode="scatter"
                zero
              />
            </div>
            <p>
              {advanced
                ? "Residual eᵢ = yᵢ − ŷᵢ. Residual standard error s = √(Σeᵢ²/(n−2)) = " +
                  fmt(fit.sigma, 3) +
                  " " +
                  u +
                  "."
                : "A residual is the difference between an observation and the line. A curved pattern or a widening fan suggests the line or its uncertainty estimates may be unreliable."}
            </p>
            <Chart
              title="Observed and trailing mean"
              points={points}
              unit={u}
              tag="3-point average"
              overlay={rolling(
                points.map((p) => p.y),
                3,
              )}
            />
          </section>
          <div className="fit-split">
            <section className="fit-card">
              <h3>{synthetic ? "Example forecast" : "Exploratory forecast"}</h3>
              {forecast ? (
                <>
                  <p>
                    {synthetic ? "Day " + future : iso(first + future)} ·{" "}
                    {horizon} days ahead
                  </p>
                  <strong className="fit-big">
                    {fmt(forecast.center)} {u}
                  </strong>
                  {forecast.confidence && forecast.prediction ? (
                    <>
                      <p>
                        95% confidence interval for the mean
                        <br />
                        <b>
                          {forecast.confidence.map((n) => fmt(n)).join(" – ")}{" "}
                          {u}
                        </b>
                      </p>
                      <p>
                        95% prediction interval for one observation
                        <br />
                        <b>
                          {forecast.prediction.map((n) => fmt(n)).join(" – ")}{" "}
                          {u}
                        </b>
                      </p>
                    </>
                  ) : (
                    <p>
                      Residual spread is too small to estimate useful intervals.
                    </p>
                  )}
                </>
              ) : (
                <Empty>
                  Forecasts require six dates over at least 14 days and a
                  positive estimate. Choose at most half the observed span,
                  capped at 28 days.
                </Empty>
              )}
              {advanced && (
                <p>
                  At x*, h = 1/n + (x*−x̄)²/Σ(x−x̄)². The two intervals use ŷ ±
                  t₀.₉₇₅,ₙ₋₂ s√h and ŷ ± t₀.₉₇₅,ₙ₋₂ s√(1+h).
                </p>
              )}
              <small>
                Conditional on a linear trend with independent, roughly normal
                errors and stable variance. Training cycles, changing rep counts
                and selective logging can violate these assumptions. No
                guarantee or lifting target.
              </small>
            </section>
            <section className="fit-card">
              <h3>Pearson correlations</h3>
              <div className="fit-matrix">
                <i />
                {labels.map((l) => (
                  <small key={l}>{l}</small>
                ))}
                {labels.map((l, i) => (
                  <div key={l}>
                    <small>{l}</small>
                    {labels.map((name, j) => {
                      const r = corr(i, j);
                      return (
                        <button
                          key={name}
                          aria-label={l + " and " + name + " " + fmt(r, 2)}
                          title={l + " vs " + name}
                          onClick={() => select([i, j])}
                          style={{
                            background: Number.isFinite(r)
                              ? "color-mix(in srgb," +
                                (r < 0 ? "#ff91bc" : "#69e4ce") +
                                " " +
                                Math.abs(r) * 100 +
                                "%,white)"
                              : "#efeafb",
                          }}
                        >
                          {fmt(r, 2)}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              <p>
                {labels[pair[0]]} × {labels[pair[1]]} · r ={" "}
                {fmt(corr(pair[0], pair[1]), 3)}
              </p>
              <small>
                {complete.length} complete dates. Max is the daily Epley
                estimate and volume is load × reps × sets, summed per day.
                Shared inputs can create correlations. A dash means fewer than
                three dates or no variation.
              </small>
              {advanced && <p>r = Σ(x−x̄)(y−ȳ) / ((n−1)sₓsᵧ)</p>}
            </section>
          </div>
        </>
      ) : (
        <Empty>
          Include at least three eligible dates for one exercise to fit a line.
          Six dates spanning two weeks are the minimum for a forecast.
        </Empty>
      )}
    </>
  );
}
