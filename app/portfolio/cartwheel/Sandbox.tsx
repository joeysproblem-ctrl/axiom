import { useState, useEffect, useRef, useMemo } from "react";
import { Play, Download, RotateCcw, Pause, Square } from "lucide-react";
import { type Config, standard, simulate } from "./environment";
import {
  trainer,
  evaluate,
  generations,
  validModel,
  type Model,
  type Summary,
} from "./learning";
import {
  controller,
  modes,
  labels,
  percent,
  download,
  type Mode,
} from "./data";
import { Arena } from "./Arena";
import { Curves } from "./Plots";

type Props = {
  config: Config;
  change: (v: Config) => void;
  seed: number;
  setSeed: (n: number) => void;
  mode: Mode;
  choose: (v: Mode) => void;
  model?: Model;
  recorded?: Model;
  load: (m: Model) => void;
  show: () => void;
  reset: () => void;
};
export function Sandbox({
  config,
  change,
  seed,
  setSeed,
  mode,
  choose,
  model,
  recorded,
  load,
  show,
  reset,
}: Props) {
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const job = useRef<ReturnType<typeof trainer> | null>(null);
  const [state, mark] = useState<
    "ready" | "running" | "paused" | "stopped" | "complete"
  >("ready");
  const [trainingSeed, init] = useState(159),
    [ms, rate] = useState(65),
    [notice, note] = useState("");
  const [score, report] = useState<Summary>(),
    [frame, seek] = useState(22);
  const busy = state === "running" || state === "paused";
  const policy = controller(mode, model, recorded)!;
  const run = useMemo(
    () => simulate(policy, config, seed),
    [policy, config, seed],
  );
  const refresh = () => {
    report(undefined);
    note("");
  };
  function configure(c: Config) {
    refresh();
    change(c);
  }
  function start() {
    refresh();
    job.current = trainer(config, trainingSeed);
    load(job.current.initial);
    mark("running");
  }
  // One bounded population per browser task. Unmount, pause and speed changes
  // invalidate the pending timer. The UI only holds finished generations.
  useEffect(() => {
    if (state !== "running") return;
    let timer = 0,
      dead = false;
    function next() {
      if (dead || !job.current) return;
      const result = job.current.step();
      load(result);
      if (result.generation >= generations) {
        job.current = null;
        mark("complete");
      } else timer = window.setTimeout(next, ms);
    }
    timer = window.setTimeout(next, ms);
    return () => {
      dead = true;
      clearTimeout(timer);
    };
  }, [state, ms, load]);
  function stop() {
    job.current = null;
    mark("stopped");
  }
  function clear() {
    stop();
    mark("ready");
    refresh();
    init(159);
    seek(22);
    rate(65);
    reset();
  }
  const weights = [
    ["rotation", "Rotation"],
    ["contact", "Contact order"],
    ["pose", "Split"],
    ["symmetry", "Symmetry"],
    ["landing", "Landing"],
  ] as const;
  const [reading, setReading] = useState(false);
  async function open(file: File) {
    refresh();
    setReading(true);
    try {
      if (file.size > 250000) throw Error();
      const m = JSON.parse(await file.text());
      if (!alive.current) return;
      if (!validModel(m)) throw Error();
      load(m);
      change(m.config);
      init(m.seed);
      mark("ready");
      note("Checkpoint loaded. Evaluate to measure its performance here.");
    } catch {
      note("Invalid checkpoint. Your current controller is unchanged.");
    } finally {
      setReading(false);
    }
  }
  return (
    <div className="cw-stack">
      <div className="cw-two cw-builder">
        <section className="cw-card cw-stack">
          <span className="cw-over">Sandbox / private session</span>
          <h2>Build a better landing</h2>
          <fieldset disabled={busy || reading}>
            <legend>Trial settings</legend>
            <label>
              Controller
              <select
                value={mode}
                onChange={(e) => {
                  refresh();
                  choose(e.target.value as Mode);
                }}
              >
                {modes
                  .filter((m) => controller(m, model, recorded))
                  .map((v) => (
                    <option key={v} value={v}>
                      {labels[v]}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Trial seed
              <input
                type="number"
                min="0"
                max="2147483647"
                value={seed}
                onChange={(e) => setSeed(safeSeed(+e.target.value))}
              />
            </label>
            <label>
              Gravity · {config.gravity} m/s²
              <input
                type="range"
                value={config.gravity}
                min="1"
                max="20"
                step=".01"
                onChange={(e) =>
                  configure({ ...config, gravity: +e.target.value })
                }
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={config.noise}
                onChange={(e) =>
                  configure({ ...config, noise: e.target.checked })
                }
              />
              Motor noise
            </label>
          </fieldset>
          <fieldset disabled={busy || reading}>
            <legend>Reward weights</legend>
            {weights.map(([key, label]) => (
              <label key={key}>
                <span>
                  {label} · {config[key]}
                </span>
                <input
                  type="range"
                  aria-label={label + " weight"}
                  min={0}
                  max="10"
                  step=".5"
                  value={config[key]}
                  onChange={(e) =>
                    configure({ ...config, [key]: +e.target.value })
                  }
                />
              </label>
            ))}
            {(["symmetry", "landing"] as const).map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={!!config[k]}
                  onChange={(e) =>
                    configure({
                      ...config,
                      [k]: e.target.checked ? standard[k] : 0,
                    })
                  }
                />
                {k === "symmetry" ? "Symmetry reward" : "Landing reward"}
              </label>
            ))}
          </fieldset>
          <p>
            Changing gravity or noise changes the motion. Changing the reward
            rescores the same motion. Train again to change what the policy
            learns.
          </p>
          <button onClick={clear} disabled={reading}>
            <RotateCcw />
            Reset defaults
          </button>
        </section>
        <section className="cw-card cw-stack">
          <div className="cw-between">
            <h2>
              {labels[mode]} · {run.outcome}
            </h2>
            <b className="cw-chip">R {run.reward.toFixed(2)}</b>
          </div>
          <Arena run={run} index={frame} insight angled={false} />
          <input
            aria-label="Preview frame"
            type="range"
            min="0"
            max={run.frames.length - 1}
            value={Math.min(frame, run.frames.length - 1)}
            onChange={(e) => seek(+e.target.value)}
          />
          <button className="cw-mint" onClick={show} disabled={busy || reading}>
            <Play />
            Play in arena
          </button>
          <fieldset disabled={busy || reading}>
            <legend>New run · cross-entropy method</legend>
            <label>
              Training seed
              <input
                type="number"
                min="0"
                max="2147483647"
                value={trainingSeed}
                onChange={(e) => init(safeSeed(+e.target.value))}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={config.curriculum}
                onChange={(e) =>
                  configure({ ...config, curriculum: e.target.checked })
                }
              />
              Noise curriculum
            </label>
          </fieldset>
          <label>
            Training speed
            <select value={ms} onChange={(e) => rate(+e.target.value)}>
              <option value="350">Observe</option>
              <option value="65">Normal</option>
              <option value="0">Fast</option>
            </select>
          </label>
          <div className="cw-line">
            {busy ? (
              <>
                <button
                  onClick={() =>
                    mark(state === "paused" ? "running" : "paused")
                  }
                >
                  {state === "paused" ? (
                    <>
                      <Play />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause />
                      Pause training
                    </>
                  )}
                </button>
                <button onClick={stop}>
                  <Square />
                  Stop
                </button>
              </>
            ) : (
              <button className="cw-gold" disabled={reading} onClick={start}>
                Train from scratch
              </button>
            )}
            <button
              disabled={busy || reading}
              onClick={() => report(evaluate(policy, config))}
            >
              Evaluate
            </button>
          </div>
          <div role="status">
            {state !== "ready" && "Training " + state + " · "}
            {model
              ? "Generation " + model.generation + " / " + generations
              : "36 generations · 32 candidates per round"}
          </div>
          <progress
            max={generations}
            value={model?.generation ?? 0}
            aria-label="Training progress"
          />
          <small>
            Runs stay in this session. Leaving the sandbox stops training and
            keeps the latest checkpoint until you close the lab. Export to keep
            it.
          </small>
          {score && (
            <div className="cw-note">
              <b>Evaluation · {score.count} trials</b>
              <p>
                Seeds {score.start}–{score.start + score.count - 1} ·{" "}
                {percent(score.success)} success · {percent(score.stability)}{" "}
                stability · mean return {score.reward.toFixed(2)}
              </p>
              {!config.noise && mode !== "random" && (
                <p>
                  Noise is off. This deterministic controller repeats the same
                  attempt.
                </p>
              )}
              <button
                onClick={() => {
                  setSeed(score.best);
                  show();
                }}
              >
                Watch top trial
              </button>
            </div>
          )}
        </section>
      </div>
      {model && (
        <section className="cw-card cw-stack">
          <h2>My agent · seed {model.seed}</h2>
          <small>
            Mean over 12 monitoring trials per generation, using the objective
            at training time. Imported traces are supplied by the file.
          </small>
          <Curves trace={model.trace} />
          <button onClick={() => download("orbit-g" + model.generation, model)}>
            <Download />
            Export checkpoint
          </button>
        </section>
      )}
      <div className="cw-card cw-stack">
        <label>
          Import checkpoint · JSON
          <input
            type="file"
            accept=".json"
            disabled={busy || reading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void open(file);
              e.target.value = "";
            }}
          />
        </label>
        <small>
          Only versioned Orbit parameter files are supported. Everything runs
          locally.
        </small>
        <div role="status">{notice}</div>
      </div>
    </div>
  );
}
function safeSeed(n: number) {
  return Math.floor(Math.max(0, Math.min(2147483647, n || 0)));
}
