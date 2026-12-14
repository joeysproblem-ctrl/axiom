import { trainer, evaluate, trainable } from "./training";
import {
  algorithms,
  type Config,
  type Comparison,
  type Frame,
  type Report,
  type Checkpoint,
} from "./protocol";
import { fresh } from "./agent";

export const speeds = ["Observe", "Cruise", "Fast", "Turbo"];
export type Job = {
  type: "train" | "compare" | "evaluate";
  c: Config;
  speed: number;
  model?: Checkpoint;
};
export type Command =
  | Job
  | { type: "pause" | "resume" | "step" | "cancel" }
  | { type: "speed"; speed: number };
export type Update =
  | {
      type: "progress";
      frame: Frame;
      model: Checkpoint;
      metrics: Report["metrics"];
      completed: number;
      elapsed: number;
    }
  | { type: "result"; report: Report }
  | { type: "compared"; rows: Comparison[]; done: boolean }
  | { type: "error"; message: string };
export function variants(c: Config): { label: string; c: Config }[] {
  if (c.chamber === 5) {
    const algorithm = c.algorithm === "Random" ? "Q-learning" : c.algorithm;
    return [true, false].map((renewable) => ({
      label: (renewable ? "Renewing" : "One-use") + " · " + algorithm,
      c: { ...c, renewable, algorithm },
    }));
  }
  return algorithms(c.chamber)
    .filter((a) => a !== "DQN" || c.algorithm === "DQN")
    .map((algorithm) => ({ label: algorithm, c: { ...c, algorithm } }));
}
// One worker owns one job. Yield after a small number of transitions even at turbo speed.
export function scheduler(send: (u: Update) => void) {
  let timer: ReturnType<typeof setTimeout> | undefined,
    paused = false,
    cancelled = false;
  let job: Job | undefined, run: ReturnType<typeof trainer> | undefined;
  let rows: Comparison[] = [],
    grid: ReturnType<typeof variants> = [],
    index = 0,
    trial = 0,
    sent = 0,
    lastUpdate = 0;
  let pending: Frame | undefined;
  function flush() {
    if (!run || !pending) return;
    const report = run.report;
    lastUpdate = performance.now();
    send({
      type: "progress",
      model: report.model,
      frame: pending,
      completed: report.model.episodes,
      elapsed: report.elapsed,
      metrics: report.metrics.slice(sent),
    });
    sent = report.metrics.length;
    pending = undefined;
  }
  function stop() {
    pending = undefined;
    clearTimeout(timer);
    cancelled = true;
    job = undefined;
    run = undefined;
  }
  function tick(once = false) {
    if (!job || cancelled || (paused && !once)) return;
    const { c, speed, type } = job;
    if (type === "evaluate") {
      const model = job.model ?? fresh(c);
      send({
        type: "result",
        report: {
          model,
          metrics: [],
          elapsed: 0,
          first: [],
          last: [],
          evaluation: evaluate(model),
        },
      });
      stop();
      return;
    }
    const comparison = type === "compare";
    const variant = comparison ? grid[index] : { label: c.algorithm, c };
    const setting = { ...variant.c, seed: (c.seed + trial) % 2147483648 };
    run ??= trainer(setting);
    const budget = once ? 1 : comparison ? 3000 : [1, 16, 1200, 4800][speed];
    const started = performance.now();
    let frame: Frame | undefined;
    for (let i = 0; i < budget && !run.done; i++) {
      if (comparison && !trainable(setting)) break;
      frame = run.step();
      if (i % 32 === 31 && performance.now() - started > 14) break;
    }
    const report = run.report;
    report.elapsed += performance.now() - started;
    if (comparison) {
      if (run.done || !trainable(setting)) {
        const summary = evaluate(report.model).summary;
        rows[index] ??= { label: variant.label, runs: [] };
        rows[index].runs.push({ seed: setting.seed, summary });
        run = undefined;
        if (++trial === 3) {
          trial = 0;
          index++;
        }
        const done = index === grid.length;
        send({ type: "compared", rows: structuredClone(rows), done });
        if (done) {
          stop();
          return;
        }
      }
    } else if (run.done) {
      report.evaluation = evaluate(report.model);
      send({ type: "result", report });
      stop();
      return;
    } else {
      pending = frame;
      if (once || speed < 2 || !sent || performance.now() - lastUpdate >= 55)
        flush();
    }
    if (!paused)
      timer = setTimeout(tick, comparison ? 0 : [210, 50, 18, 0][speed]);
  }
  return (msg: Command) => {
    switch (msg.type) {
      case "cancel":
        stop();
        break;
      case "speed":
        if (job) job.speed = msg.speed;
        break;
      case "pause":
        clearTimeout(timer);
        paused = true;
        flush();
        break;
      case "resume":
        if (paused) {
          paused = false;
          tick();
        }
        break;
      case "step":
        if (paused) tick(true);
        break;
      default:
        stop();
        job = msg;
        paused = cancelled = false;
        sent = trial = index = 0;
        rows = [];
        grid = variants(msg.c);
        tick();
    }
  };
}
