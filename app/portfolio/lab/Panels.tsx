import { board } from "./maze";
import { directions, local } from "./team";
import { features, forward } from "./neural";
import { useState } from "react";
import { environment } from "./environments";
import {
  algorithms,
  mean,
  sd,
  summarize,
  type Comparison,
  type Config,
  type Observation,
  type Frame,
  type Report,
  type Metric,
  type Checkpoint,
} from "./protocol";
import { greedy, values } from "./agent";
import { trainable } from "./training";

export const num = (n: number) => Number(n.toFixed(3)).toString();
export const pct = (n: number) => num(n * 100) + "%";
type Numeric = {
  [K in keyof Config]: Config[K] extends number ? K : never;
}[keyof Config];
type Setting = [Numeric, string, number, number, number];
function settings(c: Config): Setting[] {
  const agent: Setting[] = [
    ["seed", "Seed", 0, 2147483647, 1],
    ["episodes", "Episodes", 1, 10000, 1],
    ["limit", "Step limit", 1, 500, 1],
  ];
  if (trainable(c))
    agent.push(
      c.algorithm === "DQN"
        ? ["lr", "Adam rate", 0.0001, 0.01, 0.0001]
        : ["alpha", "Learning rate α", 0, 1, 0.01],
      ["gamma", "Discount γ", 0, 1, 0.01],
      ["epsilon", "Exploration ε", 0, 1, 0.01],
      ["decay", "ε multiplier", 0, 1, 0.001],
    );
  if (c.chamber === 2)
    return agent.concat([
      ["gravity", "Gravity (m/s²)", 1, 30, 0.1],
      ["mass", "Pole mass (kg)", 0.05, 1, 0.01],
      ["halfLength", "Half length (m)", 0.2, 1.2, 0.01],
      ["force", "Force (N)", 1, 30, 0.1],
      ["move", "Per step", -50, 50, 0.01],
      ["hazard", "Fall", -50, 50, 0.01],
    ]);
  if (c.chamber === 4 && c.algorithm === "Independent Q")
    agent.push(["noise", "Bit flip probability", 0, 1, 0.01]);
  if ([3, 4, 6].includes(c.chamber)) {
    agent.push(
      ["goal", "Success", -50, 50, 0.01],
      ["move", "Each step", -50, 50, 0.01],
    );
    if (c.chamber !== 3)
      agent.push(["shaping", "Progress weight", -50, 50, 0.01]);
    if (c.chamber !== 4) agent.push(["wall", "Invalid action", -50, 50, 0.01]);
    if (c.chamber === 3) agent.push(["hazard", "Fall", -50, 50, 0.01]);
    return agent;
  }
  const reward: Setting[] = [
    ["goal", "Goal", -50, 50, 0.1],
    ["move", "Each step", -50, 50, 0.01],
    ["star", "Star", -50, 50, 0.1],
    ["wall", "Collision", -50, 50, 0.01],
    ["hazard", "Hazard", -50, 50, 0.1],
  ];
  return agent.concat(reward);
}
export function Algorithm({
  c,
  change,
}: {
  c: Config;
  change: (c: Config) => void;
}) {
  return (
    <label>
      Algorithm
      <select
        value={c.algorithm}
        onChange={(e) =>
          change({ ...c, algorithm: e.target.value as Config["algorithm"] })
        }
      >
        {algorithms(c.chamber).map((a) => (
          <option key={a}>{a}</option>
        ))}
      </select>
    </label>
  );
}
export function Setup({
  c,
  apply,
}: {
  c: Config;
  apply: (next: Config) => void;
}) {
  const [draft, set] = useState(c);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(draft);
      }}
    >
      <p>
        Apply a new setup to clear this run. Export first to keep the current
        model.
      </p>
      <div className="il-fields">
        <Algorithm c={draft} change={set} />
        {draft.chamber === 3 && (
          <label>
            Course
            <select
              value={draft.course}
              onChange={(e) =>
                set({ ...draft, course: e.target.value as Config["course"] })
              }
            >
              {["Lagoon", "Towers", "Causeway"].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
        )}
        {draft.chamber === 4 && draft.algorithm === "Independent Q" && (
          <>
            <label>
              Partner
              <select
                value={draft.partner}
                onChange={(e) =>
                  set({
                    ...draft,
                    partner: e.target.value as Config["partner"],
                  })
                }
              >
                <option>Learner</option>
                <option>Random</option>
                <option>Navigator</option>
              </select>
            </label>
            <label>
              Payout
              <select
                value={+draft.shared}
                onChange={(e) => set({ ...draft, shared: !!+e.target.value })}
              >
                <option value="1">Shared</option>
                <option value="0">Individual progress</option>
              </select>
            </label>
            <label>
              Switch radio
              <select
                value={+draft.comms}
                onChange={(e) => set({ ...draft, comms: !!+e.target.value })}
              >
                <option value="1">On</option>
                <option value="0">Off</option>
              </select>
            </label>
          </>
        )}
        {draft.chamber === 6 && (
          <label>
            Target
            <select
              value={draft.shape}
              onChange={(e) =>
                set({ ...draft, shape: e.target.value as Config["shape"] })
              }
            >
              {["Cradle", "Stair", "Wing"].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
        )}
        {draft.chamber === 5 && (
          <label>
            Star payout
            <select
              value={+draft.renewable}
              onChange={(e) => set({ ...draft, renewable: !!+e.target.value })}
            >
              <option value="1">Renewing</option>
              <option value="0">Once per star</option>
            </select>
          </label>
        )}
        {(draft.chamber === 1 || draft.chamber === 5) && (
          <>
            <label>
              Grid size
              <select
                value={draft.size}
                onChange={(e) =>
                  set({ ...draft, size: +e.target.value as Config["size"] })
                }
              >
                {[5, 7, 9].map((n) => (
                  <option value={n} key={n}>
                    {n} × {n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Layout
              <select
                value={draft.layout}
                onChange={(e) =>
                  set({ ...draft, layout: e.target.value as Config["layout"] })
                }
              >
                {["Atrium", "Switchback", "Garden"].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </>
        )}
        {settings(draft).map(([k, title, min, max, step]) => (
          <label key={k}>
            {title}
            <input
              required
              type="number"
              key={draft.algorithm}
              min={min}
              max={max}
              step={step}
              defaultValue={draft[k]}
              onChange={(e) => set({ ...draft, [k]: e.target.valueAsNumber })}
            />
          </label>
        ))}
      </div>
      <p>ε is multiplied by decay after each episode. Rewards add together.</p>
      <button className="il-primary">Apply setup</button>
    </form>
  );
}
export function Stats({
  rows,
  elapsed,
  report,
}: {
  rows: Metric[];
  elapsed: number;
  report?: Report;
}) {
  const [key, select] = useState<
    "total" | "length" | "absoluteTD" | "explorations"
  >("total");
  const last = rows.slice(-25),
    summary = summarize(last);
  const totals = rows.map((r) => r[key] ?? 0),
    ma = totals.map((_, i) => mean(totals.slice(Math.max(0, i - 24), i + 1)));
  const lo = Math.min(0, ...totals),
    hi = Math.max(0.01, ...totals);
  function path(values: number[]) {
    return values
      .flatMap((v, i) =>
        i % Math.ceil(values.length / 350) === 0 || i === values.length - 1
          ? [
              [
                8 + (i * 284) / Math.max(1, values.length - 1),
                89 - (80 * (v - lo)) / (hi - lo),
              ],
            ]
          : [],
      )
      .join(" ");
  }
  const ev = report?.evaluation?.summary;
  return (
    <>
      {report?.model.config.chamber === 2 && (
        <p>
          One push advances the equations by 0.02 s.{" "}
          {report.model.net
            ? "DQN uses the four scaled measurements directly. Replay minibatches and a frozen target help stabilize training."
            : "The table groups continuous measurements into 2,500 bins. Two different velocities can look identical to the robot, so small errors can accumulate."}
        </p>
      )}
      {report?.model.config.chamber === 5 && (
        <p>
          Try training, then compare both payouts. A robot can earn more by
          circling a star than by finishing. This is specification gaming.
          Change the star reward or switch to one-use stars in Setup and
          retrain.
        </p>
      )}
      {report?.model.config.chamber === 4 && (
        <p>
          Success measures cooperation. Independent robots see their lane and an
          optional noisy bit from the other switch. The radio is a fixed sensor.
          Navigator is a scripted partner. Joint Q sees both lanes and learns a
          single team policy.
        </p>
      )}
      {report?.model.config.chamber === 6 && (
        <p>
          Three rigid panels, two ideal hinges. Progress is the decrease in root
          mean squared distance to the target vertices. The model omits
          thickness, stress and contact mechanics.
        </p>
      )}
      <h3>
        {report && !trainable(report.model.config)
          ? "Baseline signal"
          : "Training signal"}
      </h3>
      {rows.length ? (
        <>
          <label className="il-row">
            Curve
            <select
              value={key}
              onChange={(e) => select(e.target.value as typeof key)}
            >
              <option value="total">Episode return</option>
              <option value="length">Steps</option>
              <option value="explorations">Exploratory steps</option>
              {rows[0].absoluteTD != null && (
                <option value="absoluteTD">Mean |TD error|</option>
              )}
            </select>
          </label>
          <div className="il-chart">
            <svg
              viewBox="0 0 300 98"
              role="img"
              aria-label={
                "Measured " +
                key +
                " by episode, range " +
                num(lo) +
                " to " +
                num(hi)
              }
            >
              <polyline
                fill="none"
                stroke="#ecbfff"
                strokeWidth="1.5"
                points={path(totals)}
              />
              <polyline
                fill="none"
                stroke="#7affdc"
                strokeWidth="2.3"
                points={path(ma)}
              />
              <circle
                cx="292"
                cy={89 - (80 * (ma.at(-1)! - lo)) / (hi - lo)}
                r="3"
                fill="#7affdc"
              />
            </svg>
            <small>
              1 → {rows.length} episodes · {num(lo)} to {num(hi)}
              <br />
              Lilac raw · Mint trailing 25
            </small>
          </div>
          <p>
            Last {last.length} episodes · {pct(summary.successRate)} success ·{" "}
            {num(summary.meanReturn)} mean return · {num(summary.meanLength)}{" "}
            steps on average.
          </p>
          <p>
            {summarize(rows).steps.toLocaleString()}{" "}
            {report && !trainable(report.model.config)
              ? "baseline"
              : "training"}{" "}
            steps ·{" "}
            {elapsed
              ? Math.round(
                  (summarize(rows).steps * 1000) / elapsed,
                ).toLocaleString()
              : "—"}{" "}
            steps/s of simulation time
          </p>
        </>
      ) : (
        <p>
          {report && !trainable(report.model.config)
            ? "Run the fixed policy to measure its performance. No parameters are learned."
            : "Train a policy to draw its learning curve here. Only completed episodes count."}
        </p>
      )}
      {ev && (
        <div className="il-eval">
          <h3>Evaluation · {report!.evaluation!.metrics.length} runs</h3>
          <strong>{pct(ev.successRate)} success</strong>
          {report?.model.config.chamber === 4 && (
            <p>
              Cooperation · {pct(ev.successRate)} ·{" "}
              {ev.completionSteps
                ? num(ev.completionSteps) + " steps per completion"
                : "No completions"}
            </p>
          )}
          <p>
            Mean return {num(ev.meanReturn)} ± {num(ev.sd)} SD ·{" "}
            {num(ev.meanLength)} mean steps
          </p>
          <small>
            Separate seeds, frozen policy. A fixed world can produce identical
            runs.
          </small>
        </div>
      )}
    </>
  );
}
export function Inspect({
  model,
  obs,
  frame,
  selected,
  clear,
  manual,
  choose,
}: {
  choose: (o?: Observation) => void;
  model: Checkpoint;
  obs: Observation;
  frame?: Frame;
  selected?: Observation;
  clear: () => void;
  manual: boolean;
}) {
  const c = model.config,
    e = environment(c),
    o = selected ?? obs;
  const network = model.net ? forward(model.net, features(c, o)) : undefined;
  const row =
    network?.q ?? values(model.tables[0], e.state(o), e.actions.length);
  const seen = !!network || !!model.tables[0][e.state(o)];
  const policy = trainable(c);
  return (
    <>
      <h3>{selected ? "Selected state" : "Agent memory"}</h3>
      <p>
        {e.observationSpace.names
          .map((name, i) => name + " " + num(o[i]))
          .join(" · ")}
      </p>
      {(c.chamber === 1 || c.chamber === 5) && (
        <label className="il-robot-focus">
          Maze tile · column, row
          <select
            value={selected ? o[1] * c.size + o[0] : -1}
            onChange={(event) => {
              const pos = +event.target.value;
              choose(
                pos < 0
                  ? undefined
                  : [pos % c.size, Math.floor(pos / c.size), obs[2]],
              );
            }}
          >
            <option value={-1}>Follow robot</option>
            {Array.from({ length: c.size ** 2 }, (_, i) => i)
              .filter((i) => !board(c).walls.includes(i))
              .map((i) => (
                <option value={i} key={i}>
                  {i % c.size}, {Math.floor(i / c.size)}
                </option>
              ))}
          </select>
        </label>
      )}
      {selected && <button onClick={clear}>Follow robot</button>}
      <small>
        Policy ·{" "}
        {manual
          ? "Human"
          : network && c.chamber === 3
            ? "Offline fitted Q"
            : c.algorithm}
      </small>
      {c.algorithm === "Independent Q" && (
        <>
          <p>
            0 = off, 1 = on, 2 = no radio. A noisy signal may be wrong. Team
            return averages the two payouts.
          </p>
          {[0, 1].map((i) => (
            <div className="il-eval" key={i}>
              <strong>{i ? "Pink · " + c.partner : "Mint · Learner"}</strong>
              {(!i || c.partner === "Learner") && (
                <p>
                  Local Q ·{" "}
                  {values(model.tables[i], local(o, i), 3)
                    .map((q, j) => directions[j] + " " + num(q))
                    .join(" · ")}
                </p>
              )}
            </div>
          ))}
        </>
      )}
      {policy && c.algorithm !== "Independent Q" && (
        <>
          {network && model.net && (
            <>
              <p>
                Raw network output · Q estimates in reward units. These are not
                probabilities.
              </p>
              <svg
                viewBox="0 0 300 104"
                role="img"
                aria-label="Network activations"
              >
                {[features(c, o), network.z, row].map((values, i) => (
                  <g key={i}>
                    <text
                      x={50 + 100 * i}
                      y="97"
                      fontSize="12"
                      textAnchor="middle"
                    >
                      {values.length} {["inputs", "ReLU", "Q"][i]}
                    </text>
                    {values.map((v, j) => (
                      <circle
                        key={j}
                        cx={
                          50 +
                          100 * i +
                          ((j % 6) - (Math.min(values.length, 6) - 1) / 2) * 13
                        }
                        cy={13 + Math.floor(j / 6) * 18}
                        r={5}
                        stroke="#594876"
                        fill={v < 0 ? "#ed4588" : "#169c94"}
                        fillOpacity={Math.min(1, Math.abs(v))}
                      />
                    ))}
                  </g>
                ))}
              </svg>
              <small>
                Activation magnitude · saturated at 1. Pink negative, teal
                positive.
              </small>
            </>
          )}
          <small>
            {seen
              ? "Current model Q(s,a) · greedy pick marked"
              : "Unvisited state · values initialized to zero"}
          </small>
          {e.actions.map((a, i) => (
            <div key={i} className="il-q">
              <span>
                {a} {i === greedy(row) && seen ? "★" : ""}
              </span>
              <b
                style={{
                  width:
                    (Math.abs(row[i]) / Math.max(0.001, ...row.map(Math.abs))) *
                      41 +
                    "%",
                  background: row[i] < 0 ? "#f37fa8" : "#57d8c5",
                }}
              />
              <code>{num(row[i])}</code>
            </div>
          ))}
          <p>
            V(s) ≈ max Q(s,a). These estimates are in reward units. Greedy
            evaluation takes the first tied maximum.
          </p>
        </>
      )}
      {frame && (
        <>
          <h3>Last decision · {frame.step}</h3>
          {frame.individual && (
            <p>Mint / pink rewards · {frame.individual.map(num).join(" / ")}</p>
          )}
          <p>
            From [{frame.before.map(num).join(", ")}] ·{" "}
            {e.actions[frame.choice.action]} ·{" "}
            {manual
              ? "human"
              : frame.choice.explored
                ? "sampled randomly"
                : policy
                  ? "greedy"
                  : "reference"}
          </p>
          <p>
            {!manual && "ε " + num(frame.choice.epsilon) + " · "}Reward{" "}
            {num(frame.reward)} · Return {num(frame.total)}
          </p>
          {!manual && frame.choice.probability != null && (
            <p>Probability of this action · {pct(frame.choice.probability)}</p>
          )}
          <div aria-label="Reward components" role="group">
            {Object.entries(frame.parts).map(([k, v]) => (
              <div className="il-parts" key={k}>
                <span>{k}</span>
                <b
                  style={{
                    width:
                      (Math.abs(v) /
                        Math.max(
                          0.001,
                          ...Object.values(frame.parts).map(Math.abs),
                        )) *
                        45 +
                      "%",
                    background: v < 0 ? "#f37fa8" : "#39bda4",
                  }}
                />
                <code>{num(v)}</code>
              </div>
            ))}
          </div>
          {!manual && !!frame.choice.values.length && (
            <p>Decision Q [{frame.choice.values.map(num).join(", ")}]</p>
          )}
          {frame.td !== undefined && (
            <p>
              {c.algorithm === "Independent Q"
                ? "Mean |δ| = "
                : "TD error δ = "}
              {num(frame.td)}
            </p>
          )}
        </>
      )}
      <details>
        <summary>Math notes</summary>
        <p>
          Q estimates future discounted reward for a choice. ε is the chance of
          exploring. A random choice can still pick the best move. The bars show
          the loaded model. Decision Q is recorded just before the move.
        </p>
        <p>
          {model.net && c.chamber === 3
            ? "PyTorch fits squared TD targets on all reachable transitions with targets frozen within a sweep. The browser runs a forward pass only."
            : model.net
              ? "The network learns from target Q minus predicted Q. Adam minimizes Huber loss on batches of 16 every four steps after a 128-step warmup. Target weights refresh every 200 updates."
              : c.algorithm === "Shortest path"
                ? "Breadth-first search minimizes the number of safe moves, ignoring star bonuses."
                : c.algorithm === "Random"
                  ? "Each action has equal probability. There are no learned values."
                  : "Q ← Q + αδ. The error δ is the observed reward plus γ times the next estimate, minus the previous Q."}
        </p>
        {policy && !(model.net && c.chamber === 3) && (
          <p>
            {c.algorithm === "DQN"
              ? "DQN backs up the maximum frozen next output."
              : c.algorithm === "SARSA"
                ? "SARSA backs up the next sampled action, then takes that same action."
                : "Q-learning backs up the maximum next Q."}{" "}
            A terminal state contributes zero continuation. At a time limit the
            estimate still bootstraps. Training breaks greedy ties uniformly.
          </p>
        )}
        <p>
          Return is the undiscounted sum of rewards. Only the learning target is
          discounted.
        </p>
      </details>
    </>
  );
}
export function ComparisonPanel({
  rows,
  c,
}: {
  rows: Comparison[];
  c: Config;
}) {
  return (
    <>
      <h3>Matched trials</h3>
      {c.chamber === 4 && (
        <p>
          Independent Q uses the selected partner and radio. Joint Q controls
          both using full state and team reward. Random samples both moves.
        </p>
      )}
      {c.chamber === 2 && (
        <p>
          Select DQN in the algorithm menu to include it. All learners use the
          same episode budget and exploration schedule.
        </p>
      )}
      {c.chamber === 5 && (
        <p>
          Hold the reward weights fixed. Change only whether stars pay out
          again. Compare success against total return.
        </p>
      )}
      <p>
        Three training seeds starting at {c.seed}. Each frozen policy gets the
        same 20 evaluation resets per seed. Baselines skip training.
      </p>
      {rows.map((row) => {
        const successes = row.runs.map((r) => r.summary.successRate);
        return (
          <div className="il-eval" key={row.label}>
            <strong>
              {row.label} · {row.runs.length}/3
            </strong>
            <p>
              {pct(mean(successes))} success · SD {pct(sd(successes))}
            </p>
            <p>
              Mean return {num(mean(row.runs.map((r) => r.summary.meanReturn)))}{" "}
              · {num(mean(row.runs.map((r) => r.summary.meanLength)))} steps
            </p>
            <details>
              <summary>By seed</summary>
              {row.runs.map((r) => (
                <div key={r.seed}>
                  {r.seed} · {pct(r.summary.successRate)} ·{" "}
                  {num(r.summary.meanReturn)} return
                </div>
              ))}
            </details>
          </div>
        );
      })}
      <p>
        SD is the sample standard deviation across seeds. Three seeds are a
        starting point for exploring variability.
      </p>
    </>
  );
}
