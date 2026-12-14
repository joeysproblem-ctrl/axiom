import { useEffect, useRef, useState } from "react";
import {
  Download,
  Play,
  Pause,
  StepForward,
  Save,
  Upload,
  RotateCcw,
  Square,
} from "lucide-react";
import {
  chambers,
  config,
  defaults,
  episodeSeed,
  type Chamber,
  type Config,
  type Evaluation,
  type Comparison,
  type Report,
  type Frame,
  type Observation,
  type Checkpoint,
} from "./protocol";
import { fresh } from "./agent";
import { episode, trainable, evaluate } from "./training";
import { environment } from "./environments";
import { speeds, type Job, type Update } from "./jobs";
import { savedConfig, save, checkpoint, download } from "./storage";
import { asset } from "@/lib/assets";
import { policy, transferModel, type Transfer } from "./transfer";
import { TransferPanel } from "./TransferPanel";
import { targets } from "./fold";
import { Scene } from "./Scene";
import { Challenge, score } from "./Challenge";
import {
  Algorithm,
  Setup,
  Stats,
  ComparisonPanel,
  Inspect,
  num,
} from "./Panels";
const tabs = [
  "Signals",
  "Setup",
  "Inspect",
  "Compare",
  "Versus",
  "Files",
] as const;
type Tab = (typeof tabs)[number];
const blank = (model: Checkpoint): Report => ({
  metrics: [],
  model,
  first: [],
  last: [],
  elapsed: 0,
});
export default function Console({ id }: { id: Chamber }) {
  const [c, setConfig] = useState(() => savedConfig(id) ?? defaults(id));
  const [transfer, setTransfer] = useState<Transfer>();
  const [report, setReport] = useState(() => blank(fresh(c)));
  const [tab, select] = useState<Tab>("Signals");
  const [running, setRun] = useState<Job["type"]>();
  const [paused, pause] = useState(false),
    [speed, pace] = useState(id === 2 ? 3 : 2);
  const [frame, show] = useState<Frame>(),
    [selected, pick] = useState<Observation>();
  const [layer, overlay] = useState("Scene");
  const [rows, compare] = useState<Comparison[]>([]);
  const [notice, say] = useState("");
  const worker = useRef<Worker | null>(null);
  const manual = useRef<ReturnType<typeof episode> | null>(null);
  const [mode, modeTo] = useState("Ready");
  const [tape, record] = useState<Frame[]>([]),
    [playing, play] = useState(false);
  const [cursor, seek] = useState(0);
  const current = tape.length ? tape[cursor] : frame;
  const env = environment(c);
  const seed = episodeSeed(c.seed, 0, true);
  const obs = current?.observation ?? env.reset(seed);
  const model = report.model;
  const [recorded, setRecord] = useState<Frame>(),
    [other, rival] = useState<Checkpoint>();
  const active = other ?? model;
  const human = mode === "Human";
  const evaluation = report.evaluation;
  const ended = current?.terminated || current?.truncated;
  const [steps, count] = useState(0);
  function stop() {
    const w = worker.current;
    worker.current = null;
    if (w) {
      w.onmessage = null;
      w.onerror = null;
      w.terminate();
    }
  }
  useEffect(() => stop, []);
  useEffect(() => {
    if (id !== 3) return;
    const controller = new AbortController();
    fetch(asset("/portfolio/lab/course.json"), { signal: controller.signal })
      .then((r) => r.json())
      .then((raw) => {
        const verified = policy(raw);
        if (!controller.signal.aborted) setTransfer((prev) => prev ?? verified);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          say(
            "Offline model unavailable. Browser training is still available.",
          );
      });
    return () => controller.abort();
  }, [id]);
  useEffect(() => {
    if (!playing) return;
    if (cursor >= tape.length - 1) {
      play(false);
      return;
    }
    const handle = setTimeout(
      () => seek(cursor + 1),
      [570, 260, 120, 42][speed],
    );
    return () => clearTimeout(handle);
  }, [playing, cursor, tape, speed]);
  function clear() {
    play(false);
    record([]);
    seek(0);
    manual.current = null;
    rival(undefined);
    pick(undefined);
    show(undefined);
    modeTo("Ready");
    say("");
  }
  function reset(next: Config, model = fresh(next)) {
    stop();
    clear();
    setRun(undefined);
    pause(false);
    setConfig(next);
    setRecord(undefined);
    setReport(blank(model));
    compare([]);
    count(model.episodes);
    select("Signals");
    overlay("Scene");
  }
  function replay(name: string, trace: Frame[], auto = true) {
    clear();
    modeTo(name);
    record(trace);
    play(auto && trace.length > 1);
  }
  function hand(action: number) {
    if (running) return;
    if (!manual.current || manual.current.done) {
      clear();
      modeTo("Human");
      manual.current = episode(model, 0, false, seed);
    }
    const f = manual.current.step(action);
    show(f);
    if (manual.current.done) {
      score(c, f);
      setRecord(f);
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        running ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      const a =
        id === 4
          ? +e.key - 1
          : id === 6
            ? ["q", "a", "w", "s"].indexOf(e.key.toLowerCase())
            : id === 3
              ? ["ArrowLeft", "ArrowRight", "ArrowUp"].indexOf(e.key)
              : id === 2
                ? ["ArrowLeft", "ArrowRight"].indexOf(e.key)
                : ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(
                    e.key,
                  );
      if (Number.isInteger(a) && a >= 0 && a < env.actions.length) {
        e.preventDefault();
        if (!e.repeat) hand(a);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function inspect(o?: Observation) {
    pick(o?.every((v, i) => v === obs[i]) ? undefined : o);
    select("Inspect");
    if (window.matchMedia("(max-width:900px)").matches)
      document
        .getElementById("il-panel-bar")
        ?.scrollIntoView({ block: "start" });
  }
  function cancel(workerType = running) {
    stop();
    pause(false);
    setRun(undefined);
    clear();
    if (workerType === "train") {
      setReport(blank(fresh(c)));
      count(0);
    }
    if (workerType === "compare") compare([]);
    say("Cancelled. The worker has stopped.");
  }
  function finish(ev: Evaluation) {
    replay("Evaluation", ev.trace);
  }
  function launch(type: Job["type"], input = model) {
    stop();
    clear();
    pause(false);
    if (type === "train") {
      setReport(blank(fresh(c)));
      count(0);
      select("Signals");
      modeTo(trainable(c) ? "Training" : "Baseline");
    } else if (type === "compare") {
      compare([]);
      select("Compare");
    } else {
      select("Signals");
      modeTo("Evaluation");
    }
    function error() {
      cancel(type);
      say("The training worker could not finish. Reload or try a smaller run.");
    }
    try {
      const w = new Worker(new URL("./research.worker.ts", import.meta.url));
      worker.current = w;
      setRun(type);
      w.onerror = error;
      w.onmessage = ({ data }: MessageEvent<Update>) => {
        if (worker.current !== w) return;
        if (data.type === "error") {
          error();
          return;
        }
        if (data.type === "progress") {
          show(data.frame);
          count(data.completed);
          setReport((prev) => ({
            ...prev,
            metrics: prev.metrics.concat(data.metrics),
            elapsed: data.elapsed,
            model: data.model,
          }));
          return;
        }
        if (data.type === "compared") {
          compare(data.rows);
          if (!data.done) return;
          say("Matched trials complete.");
        } else {
          const r = data.report;
          finish(r.evaluation!);
          if (type === "train") {
            setReport(r);
            if (
              id === 1 &&
              trainable(c) &&
              c.size >= 7 &&
              r.model.episodes >= 100 &&
              r.evaluation!.summary.successRate >= 0.8 &&
              save("trophy", "1")
            )
              say("✦ Gradient Star earned! Find it in the garage.");
          } else setReport((prev) => ({ ...prev, evaluation: r.evaluation }));
          count(r.model.episodes);
        }
        stop();
        setRun(undefined);
        pause(false);
      };
      w.postMessage({
        type,
        c,
        speed,
        model: type === "evaluate" ? input : undefined,
      } satisfies Job);
    } catch {
      error();
    }
  }
  function saveSetup() {
    say(
      save("config." + id, JSON.stringify(c))
        ? "Setup saved on this device."
        : "Device storage is unavailable.",
    );
  }
  async function read(file: File) {
    try {
      if (file.size > 5_000_000) throw Error();
      const json = JSON.parse(await file.text());
      if (id === 3 && json?.environment === "jil-islands-v1") {
        setTransfer(policy(json));
        select("Signals");
        say("Imported PyTorch policy. Your live agent is unchanged.");
        return;
      }
      const loaded = checkpoint(json.model ?? json);
      if (loaded.config.chamber !== id) throw Error();
      reset(loaded.config, loaded);
      say("Checkpoint loaded. Evaluate to test it here.");
    } catch {
      say("Choose a valid checkpoint from this chamber.");
    }
  }
  function watch(t: Frame[], m: Checkpoint) {
    replay(m.config.chamber === 3 && m.net ? "PyTorch" : "Opponent", t);
    rival(m);
  }
  const status =
    running === "compare" ? "Comparing seeds" : paused ? "Paused" : mode;
  return (
    <div className="il-console">
      <div className="il-intro">
        <h1>{chambers[id - 1]}</h1>
        <p>
          {id === 3
            ? "Cross the gaps. Jump one tile, then land on the next move. Touch down at the flag."
            : id === 4
              ? "Land on both stars at the same time. Each command moves mint and pink together."
              : id === 6
                ? "Match the dashed " +
                  c.shape +
                  " with two creases. Aim for " +
                  targets[c.shape].map((a) => a * 45 + "°").join(" and ") +
                  "."
                : id === 2
                  ? "Keep the star upright within ±12° and the cart within ±2.4 m until time runs out."
                  : id === 5
                    ? "The real task is to reach the flag. " +
                      (c.renewable
                        ? "Stars pay on every visit."
                        : "Stars pay once.")
                    : "Find the flag. Gold stars pay once each. Pink pits end the episode."}
        </p>
      </div>
      <div className="il-station">
        <section className="il-stage" aria-label="Experiment">
          <div className="il-crt">
            <div className="il-monitor">
              <b>● {status}</b>
              <span>
                EP {current?.episode ?? 0} · STEP {current?.step ?? 0}
              </span>
              <span>ΣR {num(current?.total ?? 0)}</span>
            </div>
            <Scene
              model={active}
              obs={obs}
              layer={layer}
              inspect={inspect}
              selected={selected}
            />
            <div className="il-views">
              {(id === 1 || id === 5) &&
                ["Scene", "Arrows", "Values"].map((s) => (
                  <button
                    key={s}
                    aria-pressed={layer === s}
                    onClick={() => overlay(s)}
                  >
                    {s}
                  </button>
                ))}
              <button onClick={() => inspect()}>Inspect bot</button>
            </div>
          </div>
          {layer !== "Scene" && (
            <small>
              {!Object.keys(model.tables[0]).length
                ? "Train a table first."
                : layer === "Values"
                  ? "Max Q · Mint positive, pink negative. Blank tiles are unseen."
                  : "Greedy arrows · first maximum. Blank tiles are unseen."}{" "}
              Star mask {obs[2]}.
            </small>
          )}
          <div className="il-row il-replay">
            <b>
              {ended
                ? current.success
                  ? "Goal reached"
                  : current.truncated
                    ? "Time limit"
                    : "Episode ended"
                : tape.length
                  ? "Replay"
                  : running
                    ? "Live feed"
                    : "Manual control"}
            </b>
            {tape.length > 0 && (
              <>
                <button
                  aria-label={playing ? "Pause replay" : "Play replay"}
                  onClick={() => {
                    if (cursor === tape.length - 1) seek(0);
                    play(!playing);
                  }}
                >
                  {playing ? <Pause /> : <Play />}
                </button>
                <input
                  type="range"
                  aria-label="Replay position"
                  value={cursor}
                  min="0"
                  max={tape.length - 1}
                  onChange={(e) => {
                    play(false);
                    seek(+e.target.value);
                  }}
                />
                <button
                  aria-label="Next frame"
                  disabled={cursor === tape.length - 1}
                  onClick={() => {
                    play(false);
                    seek(cursor + 1);
                  }}
                >
                  <StepForward />
                </button>
              </>
            )}
            <button
              aria-label="Reset episode"
              disabled={!!running}
              onClick={clear}
            >
              <RotateCcw />
            </button>
          </div>
          <div className={id === 4 ? "il-actions il-pairs" : "il-actions"}>
            {env.actions.map((a, i) => (
              <button key={i} disabled={!!running} onClick={() => hand(i)}>
                {id === 4 ? i + 1 + ". " : ""}
                {a}
              </button>
            ))}
          </div>
          <small>
            {id === 3
              ? "Use ← / → or ↑ to jump forward. No double jumps."
              : id === 4
                ? "Keys 1–9 choose mint / pink moves. RX is the received switch signal."
                : id === 6
                  ? "Q / A fold the left panel. W / S fold the right. Range ±90°."
                  : id === 2
                    ? "Tap or press ← / → to push for 20 ms. Time waits for your next input."
                    : "Move with the arrow keys or tap a direction. Each input advances one step."}
          </small>
          {human && manual.current?.done && (
            <button
              onClick={() => replay("Human replay", manual.current!.trace)}
            >
              Replay my run
            </button>
          )}
        </section>
        <section className="il-terminal" aria-label="Research console">
          <div className="il-row">
            <fieldset disabled={!!running}>
              <Algorithm c={c} change={reset} />
            </fieldset>
            <label>
              Speed
              <select
                value={speed}
                onChange={(e) => {
                  pace(+e.target.value);
                  worker.current?.postMessage({
                    type: "speed",
                    speed: +e.target.value,
                  });
                }}
              >
                {speeds.map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="il-row il-launch">
            {!running ? (
              <>
                <button className="il-primary" onClick={() => launch("train")}>
                  <Play />
                  {trainable(c)
                    ? model.episodes
                      ? "Retrain"
                      : "Train agent"
                    : "Run baseline"}
                </button>
                <button onClick={() => launch("evaluate")}>Evaluate</button>
              </>
            ) : (
              <>
                <button
                  className="il-primary"
                  onClick={() => {
                    worker.current?.postMessage({
                      type: paused ? "resume" : "pause",
                    });
                    pause(!paused);
                  }}
                >
                  {paused ? "Resume" : "Pause"}
                </button>
                {paused && running === "train" && (
                  <button
                    onClick={() =>
                      worker.current?.postMessage({ type: "step" })
                    }
                  >
                    Step
                  </button>
                )}
                <button onClick={() => cancel()}>
                  <Square /> Cancel
                </button>
              </>
            )}
          </div>
          <small>
            Seed {c.seed} · {steps} / {c.episodes} episodes · {c.limit} step
            limit
          </small>
          <progress
            max={c.episodes}
            value={steps}
            aria-label="Episodes complete"
          />
          {evaluation && !running && (
            <div className="il-actions il-tapes">
              {report.first.length > 0 && (
                <>
                  <button
                    onClick={() =>
                      replay("First training episode", report.first)
                    }
                  >
                    First
                  </button>
                  <button
                    onClick={() => replay("Last training episode", report.last)}
                  >
                    Last
                  </button>
                </>
              )}
              <button onClick={() => replay("Evaluation", evaluation.trace)}>
                Evaluation replay
              </button>
            </div>
          )}
          <nav aria-label="Console panels" id="il-panel-bar">
            {tabs.map((t) => (
              <button
                key={t}
                disabled={!!running && ["Setup", "Files", "Versus"].includes(t)}
                aria-pressed={tab === t}
                onClick={() => select(t)}
              >
                {t}
              </button>
            ))}
          </nav>
          <div role="status">{notice}</div>
          {tab === "Setup" && <Setup c={c} apply={(d) => reset(config(d))} />}
          {tab === "Signals" && id === 3 && !running && (
            <TransferPanel c={c} policy={transfer} watch={watch} />
          )}
          {tab === "Signals" && (
            <Stats
              key={c.algorithm}
              rows={report.metrics}
              elapsed={report.elapsed}
              report={report}
            />
          )}
          {tab === "Compare" && (
            <>
              <button
                className="il-primary"
                disabled={!!running}
                onClick={() => launch("compare")}
              >
                Compare policies
              </button>
              <ComparisonPanel c={c} rows={rows} />
            </>
          )}
          {tab === "Versus" && !running && (
            <Challenge
              model={model}
              human={recorded}
              watch={watch}
              transfer={transfer}
            />
          )}
          {tab === "Inspect" && (
            <Inspect
              choose={pick}
              model={active}
              obs={obs}
              selected={selected}
              clear={() => pick(undefined)}
              manual={mode.startsWith("Human")}
              frame={current}
            />
          )}
          {tab === "Files" && (
            <div className="il-files">
              <h3>Experiment archive</h3>
              <p>
                Save the setup to start here next visit. Export to keep learned
                parameters and measured results.
              </p>
              {id === 3 && (
                <p>
                  Import a Python course.json to replace the pretrained opponent
                  for this visit. Compare it with your own model in Versus.
                </p>
              )}
              <button onClick={saveSetup}>
                <Save /> Save setup
              </button>
              <button
                onClick={() =>
                  download("jil-chamber-" + id, {
                    ...report,
                    comparison: rows,
                    config: c,
                    ...(transfer
                      ? {
                          pretrainedTrial: {
                            trainedOn: transfer.trainedOn,
                            net: transfer.net,
                            evaluation: evaluate(transferModel(c, transfer), 1),
                          },
                        }
                      : {}),
                  })
                }
              >
                <Download /> Export results + model
              </button>
              <label>
                <Upload /> Import model
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void read(file);
                    e.target.value = "";
                  }}
                />
              </label>
              <button onClick={() => reset(defaults(id))}>
                Reset to defaults
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
