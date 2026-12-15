import { useState } from "react";
import { Waves, Timer } from "lucide-react";
import { history } from "../rivalry";
import { joey } from "./profile";
import { clock, fmt, pace, length, type Length } from "./math";
import { day, uninterrupted } from "./analytics";
import { Chart, Metrics, NumberField, Empty } from "./Charts";
import type { Go } from "./stations";
import type { Swim, Cardio } from "./storage";
import { useDates } from "./Trends";

function Pacer({ u }: { u: Length }) {
  const [meters, set] = useState(
    joey.goal ? length(joey.goal.yards, "yd", "m") : 1000,
  );
  const [time, change] = useState(joey.goal ? joey.goal.seconds / 60 : 20),
    [pool, setPool] = useState(25);
  const distance = length(meters, "m", u),
    count = distance / pool;
  return (
    <section className="fit-card">
      <h3>Pool pace calculator</h3>
      <div className="fit-fields">
        <NumberField
          label={"Distance (" + u + ")"}
          min={0.1}
          max={1000000}
          value={distance}
          change={(n) => set(length(n, u, "m"))}
        />
        <NumberField
          label="Target minutes"
          min={0.01}
          max={1440}
          value={time}
          change={change}
        />
        <NumberField
          label={"Pool length (" + u + ")"}
          min={1}
          max={500}
          value={pool}
          change={setPool}
        />
        <label>
          Standard pool
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) setPool(+e.target.value);
            }}
          >
            <option value="">Choose a length</option>
            {[25, 33.33, 50].map((n) => (
              <option key={n} value={n}>
                {n} {u}
              </option>
            ))}
          </select>
        </label>
      </div>
      {distance >= 0.1 &&
      distance <= 1e6 &&
      pool >= 1 &&
      pool <= 500 &&
      time >= 0.01 &&
      time <= 1440 ? (
        <>
          <Metrics
            items={[
              ["Lengths", fmt(count, 3)],
              ["Per length", clock(pace(time * 60, distance, pool))],
              ["Per 100 " + u, clock(pace(time * 60, distance, 100))],
            ]}
          />
          <small>
            One length is a single crossing. {Math.ceil(count)} whole lengths
            cover at least this distance. Changing units keeps total distance
            and uses a pool in the selected unit.
          </small>
        </>
      ) : (
        <p>Enter a positive distance, duration and pool length within range.</p>
      )}
    </section>
  );
}
export function Swimming({
  go,
  swims,
  race,
}: {
  go: Go;
  swims?: Swim[];
  race?: () => void;
}) {
  const [unit, choose] = useState<Length>("yd"),
    [type, filter] = useState("All strokes");
  const goal = joey.goal;
  const [fiction] = useState(() => history().filter((m) => m.rival === "alex"));
  const { rows, filters } = useDates(swims?.slice().reverse() ?? []);
  const data = rows.filter(
    (r) => type === "All strokes" || r.exercise === type,
  );
  const dist = (r: Swim) => length(r.distance, r.unit, unit);
  const longest = (r: Swim) => length(uninterrupted(r), r.unit, unit);
  const lap = (r: Swim) => pace(r.seconds, dist(r), 100);
  const current = data.at(-1);
  const best = Math.max(0, ...data.map(longest));
  return (
    <>
      <div className="fit-banner">
        <div>
          <b>{swims ? "My private swim log" : "Mission 01 · classified"}</b>
          <p>
            {swims
              ? "Only real sessions you’ve logged count."
              : "Alex knows where the deep end is. I have a spreadsheet."}
          </p>
        </div>
        <div className="fit-tabs">
          {(["yd", "m"] as const).map((v) => (
            <button key={v} aria-pressed={v === unit} onClick={() => choose(v)}>
              {v === "yd" ? "Yards" : "Meters"}
            </button>
          ))}
        </div>
      </div>
      {!swims && (
        <div className="fit-split">
          <section className="fit-card fit-ocean">
            <Waves size={48} />
            <h2>Operation: Defeat Alex</h2>
            {goal && (
              <>
                <p>
                  Swim one mile in under {goal.seconds / 60} minutes ·{" "}
                  {fmt(length(goal.yards, "yd", unit), 3)} {unit}
                </p>
                <Metrics
                  items={[25, 50, 100].map((d) => [
                    "Per " + d + " " + unit,
                    clock(
                      pace(goal.seconds, length(goal.yards, "yd", unit), d),
                    ),
                  ])}
                />
                <small>
                  Even splits at the time limit, rounded to hundredths. Swim
                  faster to finish under it. A statute mile is 1,760 yd or
                  1,609.344 m.
                </small>
              </>
            )}
            <p>No public swim time reported yet.</p>
            <button className="fit-primary" onClick={() => go("training")}>
              My private swim board
            </button>
          </section>
          <Pacer u={unit} />
        </div>
      )}
      {swims ? (
        <>
          <section className="fit-card">
            <div className="fit-fields">
              {filters}
              <label>
                Stroke
                <select value={type} onChange={(e) => filter(e.target.value)}>
                  {[
                    "All strokes",
                    ...new Set(swims.map((r) => r.exercise)),
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
            {current ? (
              <>
                <h3>Latest · {current.date}</h3>
                <Metrics
                  items={[
                    ["Total", fmt(dist(current)) + " " + unit],
                    ["Elapsed", clock(current.seconds)],
                    ["Per 100 " + unit, clock(lap(current))],
                    ["Best nonstop", best ? fmt(best) + " " + unit : "Unknown"],
                  ]}
                />
                <p>Mission checkpoints · continuous distance</p>
                {[440, 880, 1320, 1760].map((n) => (
                  <div key={n} className="fit-progress">
                    <span>
                      {fmt(length(n, "yd", unit), 2)} {unit}
                    </span>
                    <progress
                      aria-label={n + " yd"}
                      value={best}
                      max={length(n, "yd", unit)}
                    />
                    <b>{best + 1e-8 >= length(n, "yd", unit) ? "✓" : "○"}</b>
                  </div>
                ))}
                <p>
                  {data.some(
                    (r) =>
                      length(uninterrupted(r), r.unit, "yd") >= 1760 - 1e-8 &&
                      r.seconds < 2100,
                  )
                    ? "Sub-35 Club unlocked. Somebody tell Alex."
                    : "Sub-35 Club · awaiting a continuous mile in under 35 minutes."}
                </p>
              </>
            ) : (
              <Empty>
                No swims in this view. Log a session to start your mission
                board.
              </Empty>
            )}
            <button
              className="fit-primary"
              onClick={() => go("journal", "swim")}
            >
              Record swim
            </button>
          </section>
          <div className="fit-split">
            {[dist, lap, longest].map((fn, i) => (
              <Chart
                key={i}
                title={
                  [
                    "Distance",
                    "Pace · elapsed seconds per 100",
                    "Longest continuous swim",
                  ][i]
                }
                points={data
                  .filter((r) => i !== 2 || r.continuous)
                  .map((r) => ({ x: day(r.date), y: fn(r), label: r.date }))}
                unit={i === 1 ? "s / 100 " + unit : unit}
              />
            ))}
            <Pacer u={unit} />
          </div>
          <section className="fit-card">
            <h3>Swimming history</h3>
            <p>
              Elapsed pace includes all rest. Only the longest confirmed nonstop
              segment counts toward distance milestones.
            </p>
            {data
              .slice()
              .reverse()
              .map((r) => (
                <div className="fit-entry" key={r.id}>
                  <small>{r.date}</small>
                  <b>
                    {r.exercise} · {fmt(dist(r))} {unit}
                  </b>
                  <span>
                    {clock(r.seconds)} · rest {r.rest} s
                  </span>
                </div>
              ))}
          </section>
        </>
      ) : (
        <section className="fit-card">
          <h3>Alex’s fictional rivalry · arcade results</h3>
          <p>
            {fiction.length
              ? fiction.filter((m) => m.outcome === "win").length +
                " wins in " +
                fiction.length +
                " races on this browser."
              : "No games on this browser yet."}{" "}
            Game times never enter the training log.
          </p>
          {race && (
            <button className="fit-link" onClick={race}>
              Race Alex at JIL Pool →
            </button>
          )}
        </section>
      )}
    </>
  );
}
export function CardioBoard({ cardio, go }: { cardio?: Cardio[]; go: Go }) {
  const { rows, filters } = useDates(cardio?.slice().reverse() ?? []);
  const names = [...new Set(cardio?.map((r) => r.exercise))];
  const [type, select] = useState(names[0]),
    [metric, units] = useState("km");
  const list = rows.filter((r) => r.exercise === type);
  if (!cardio)
    return (
      <div className="fit-split">
        <section className="fit-card fit-highlight">
          <Timer size={38} />
          <h2>StairMaster</h2>
          {joey.stairs && (
            <>
              <strong className="fit-big">Level {joey.stairs.level}</strong>
              <h3>{joey.stairs.minutes} minutes</h3>
            </>
          )}
          <p>
            Joey’s reported baseline. Floors and heart rate haven’t been
            reported.
          </p>
        </section>
        <section className="fit-card">
          <h2>Progressive Overconfidence.</h2>
          <p>
            Start a private cardio log to track duration, distance, floors,
            intensity and optional heart rate over time.
          </p>
          <button className="fit-primary" onClick={() => go("aerobic")}>
            My cardio board
          </button>
        </section>
      </div>
    );
  return (
    <>
      <section className="fit-card">
        <div className="fit-fields">
          {filters}
          <label>
            Cardio type
            <select value={type ?? ""} onChange={(e) => select(e.target.value)}>
              {names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Distance
            <select value={metric} onChange={(e) => units(e.target.value)}>
              <option>km</option>
              <option>mi</option>
            </select>
          </label>
        </div>
        <button className="fit-primary" onClick={() => go("journal", "cardio")}>
          Record cardio
        </button>
      </section>
      <div className="fit-split">
        {["Duration", "Distance", "Floors climbed", "Heart rate"].map(
          (title, i) => (
            <Chart
              key={title}
              title={title}
              unit={["min", metric, "floors", "bpm"][i]}
              points={list.map((r) => ({
                label: r.date,
                x: day(r.date),
                y:
                  [
                    r.seconds / 60,
                    r.distance === undefined
                      ? NaN
                      : r.distance *
                        (r.unit === metric
                          ? 1
                          : metric === "km"
                            ? 1.609344
                            : 1 / 1.609344),
                    r.floors,
                    r.bpm,
                  ][i] ?? NaN,
              }))}
            />
          ),
        )}
      </div>
      <section className="fit-card">
        <h3>Cardio history</h3>
        {list
          .slice()
          .reverse()
          .map((r) => (
            <div className="fit-entry" key={r.id}>
              <small>{r.date}</small>
              <b>
                {r.exercise} · {r.intensity}
              </b>
              {clock(r.seconds)} {r.bpm && " · " + r.bpm + " bpm"}
            </div>
          ))}
      </section>
    </>
  );
}
