import { useState } from "react";
import { Download, Play } from "lucide-react";
import {
  study,
  aggregate,
  download,
  labels,
  percent,
  type Mode,
  type Manifest,
} from "./data";
import { simulate, standard } from "./environment";
import { type Model } from "./learning";
import { Curves, Motion } from "./Plots";
export function Results({
  watch,
  best,
  data = study,
}: {
  watch: (model: Model, seed: number) => void;
  best: () => void;
  data?: Manifest | null;
}) {
  const [variant, change] = useState(0),
    [idx, pick] = useState(
      Math.max(
        0,
        data?.experiments[0]?.runs.findIndex(
          (r) => r.model.seed === data.featured,
        ) ?? 0,
      ),
    );
  if (!data)
    return (
      <div className="cw-card">
        <h2>Awaiting experiment data</h2>
        <p>Train in the sandbox to inspect a new run.</p>
      </div>
    );
  const base = data.experiments[0].runs;
  const studyRun = data.experiments[variant].runs[idx];
  const { model, metrics } = studyRun;
  const attempt = simulate(model.policy, standard, metrics.best);
  const success = aggregate(base, "success");
  return (
    <div className="cw-stack">
      <section className="cw-card">
        <div className="cw-between">
          <div>
            <span className="cw-over">
              Recorded experiments · {data.version}
            </span>
            <h2>Results wall</h2>
          </div>
          <button onClick={() => download("cartwheel-study", data)}>
            <Download />
            Study JSON
          </button>
        </div>
        <p>
          Each dot below represents one trained controller. Each controller
          faced the same {data.testCount} disturbances, seeds {data.testStart}–
          {data.testStart + data.testCount - 1}. All scores here use the
          standard reward, even when training omitted a term.
        </p>
        <div className="cw-stats">
          <div>
            <b>{percent(success.mean)}</b>Full task
          </div>
          <div>
            <b>{percent(aggregate(base, "full").mean)}</b>Full turn
          </div>
          <div>
            <b>{percent(aggregate(base, "stable").mean)}</b>Settled
          </div>
          <div>
            <b>{percent(aggregate(base, "stability").mean)}</b>Stability score
          </div>
        </div>
        <p>
          Default reward · {base.length} training seeds. Success varied by{" "}
          {(100 * success.sd).toFixed(1)} percentage points (sample SD).
          Disturbance trials share a controller.
        </p>
        <button onClick={best} className="cw-gold">
          <Play />
          Showcase replay
        </button>
      </section>
      <section className="cw-card">
        <h2>Ablations</h2>
        <p>
          Select a condition to inspect its individual runs. Dots show the
          successful fraction per training seed. Mint indicates passes and pink
          indicates misses. The table shows means across seeds.
        </p>
        <div className="cw-ablate">
          {data.experiments.map(({ name, runs }, i) => (
            <button
              key={name}
              aria-pressed={variant === i}
              onClick={() => {
                change(i);
                pick(0);
              }}
            >
              <b>{name}</b>
              <span>
                {runs.map((r) => (
                  <i
                    key={r.model.seed}
                    style={{
                      background:
                        "conic-gradient(#57e3cb " +
                        r.metrics.success * 360 +
                        "deg,#dbadcc 0)",
                    }}
                    title={
                      "Seed " +
                      r.model.seed +
                      " · " +
                      percent(r.metrics.success)
                    }
                  />
                ))}
              </span>
              <strong>{percent(aggregate(runs, "success").mean)}</strong>
            </button>
          ))}
        </div>
        <div className="cw-table">
          <table>
            <thead>
              <tr>
                <th>Objective</th>
                <th>Turn</th>
                <th>Settled</th>
                <th>Stability</th>
                <th>Symmetry</th>
                <th>Split</th>
                <th>Return</th>
              </tr>
            </thead>
            <tbody>
              {data.experiments.map(({ name, runs }) => (
                <tr key={name}>
                  <th>{name}</th>
                  {(["full", "stable", "stability", "symmetry"] as const).map(
                    (k) => (
                      <td key={k}>{percent(aggregate(runs, k).mean)}</td>
                    ),
                  )}
                  <td>{Math.round(aggregate(runs, "split").mean)}°</td>
                  <td>{aggregate(runs, "reward").mean.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="cw-card cw-stack">
        <h2>{data.experiments[variant].name} · training traces</h2>
        <div className="cw-line">
          {data.experiments[variant].runs.map((r, i) => (
            <button key={i} aria-pressed={idx === i} onClick={() => pick(i)}>
              Seed {r.model.seed}
            </button>
          ))}
        </div>
        <small>
          Monitoring only · 12 fixed disturbances per generation, scored under
          the training objective. Reward scales differ between conditions.
        </small>
        <Curves trace={model.trace} />
        <div className="cw-between">
          <h3>Test outcomes · {metrics.count} trials</h3>
          <button onClick={() => download("orbit-" + model.seed, model)}>
            <Download />
            Checkpoint
          </button>
        </div>
        {Object.entries(metrics.failures).map(([failure, count]) => (
          <div className="cw-outcome" key={failure}>
            <span>
              {failure} · {count}
            </span>
            <progress value={count} max={metrics.count} />
            <button
              onClick={() => {
                const seed = Array.from(
                  { length: metrics.count },
                  (_, i) => metrics.start + i,
                ).find(
                  (n) =>
                    simulate(model.policy, standard, n, false).outcome ===
                    failure,
                );
                if (seed !== undefined) watch(model, seed);
              }}
            >
              <Play />
              Replay
            </button>
          </div>
        ))}
        <h3>
          Highest ranked trial · {metrics.best} · {attempt.outcome}
        </h3>
        <Motion run={attempt} />
      </section>
      <section className="cw-card">
        <h2>Reference controllers</h2>
        <p>
          The early policy comes from generation one of the featured run (seed{" "}
          {data.featured}).
        </p>
        <div className="cw-table">
          <table>
            <thead>
              <tr>
                <th>Controller</th>
                <th>Success</th>
                <th>Rotation</th>
                <th>Stability</th>
                <th>Return</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.baselines).map(([k, v]) => (
                <tr key={k}>
                  <th>{labels[k as Mode]}</th>
                  <td>{percent(v.success)}</td>
                  <td>{percent(v.full)}</td>
                  <td>{percent(v.stability)}</td>
                  <td>{v.reward.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
