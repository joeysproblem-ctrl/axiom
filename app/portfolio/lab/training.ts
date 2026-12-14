import { agent, fresh } from "./agent";
import { environment } from "./environments";
import {
  random,
  episodeSeed,
  summarize,
  type Config,
  type Checkpoint,
  type Frame,
  type Report,
  type Evaluation,
  type Choice,
  type Metric,
} from "./protocol";
export const trainable = (c: Config) =>
  !["Random", "Shortest path"].includes(c.algorithm);

// The renderer never advances the world. One call is one transition.
export function episode(
  model: Checkpoint,
  index: number,
  training: boolean,
  seed: number,
) {
  const c = model.config,
    env = environment(c);
  const policy = agent(env, model, random(seed ^ 0x85ebca6b));
  const epsilon = training ? c.epsilon * c.decay ** index : 0;
  let obs = env.reset(seed),
    carried: Choice | undefined,
    done = false,
    total = 0,
    error = 0,
    explorations = 0;
  const trace: Frame[] = [];
  function step(manual?: number): Frame {
    if (done) throw Error("Episode has ended");
    const before = obs,
      choice = carried ?? policy.choose(obs, epsilon, training);
    if (manual !== undefined) {
      if (training || !Number.isInteger(manual) || !env.actions[manual])
        throw Error("Invalid manual action");
      choice.action = manual;
      choice.probability = undefined;
      choice.values = [];
      choice.explored = false;
      choice.epsilon = 0;
    }
    const t = env.step(choice.action);
    done = t.terminated || t.truncated;
    let td: number | undefined;
    if (training && trainable(c)) {
      // Bootstrap through truncations. SARSA must carry the exact sampled action.
      carried =
        c.algorithm === "SARSA" && !t.terminated
          ? policy.choose(t.observation, epsilon, true)
          : undefined;
      td = policy.learn(obs, choice, t, carried);
      error += Math.abs(td);
    }
    obs = t.observation;
    total += t.reward;
    if (choice.explored) explorations++;
    const frame = {
      ...t,
      before,
      choice,
      td,
      total,
      episode: index + 1,
      step: trace.length + 1,
    };
    trace.push(frame);
    return frame;
  }
  function metric(): Metric {
    const last = trace.at(-1)!;
    return {
      episode: index + 1,
      total,
      length: trace.length,
      success: last.success,
      truncated: last.truncated,
      explorations,
      absoluteTD: last.td === undefined ? undefined : error / trace.length,
    };
  }
  return {
    initial: obs,
    step,
    trace,
    get done() {
      return done;
    },
    metric,
  };
}
export function trainer(c: Config) {
  const model = fresh(c);
  const report: Report = {
    model,
    metrics: [],
    first: [],
    last: [],
    elapsed: 0,
  };
  function begin() {
    return episode(
      model,
      model.episodes,
      true,
      episodeSeed(c.seed, model.episodes, false),
    );
  }
  let live = begin();
  function step() {
    if (model.episodes >= c.episodes) throw Error("Training complete");
    const f = live.step();
    if (live.done) {
      report.metrics.push(live.metric());
      model.episodes++;
      report.last = live.trace;
      if (model.episodes === 1) report.first = live.trace;
      if (model.episodes < c.episodes) live = begin();
    }
    return f;
  }
  return {
    report,
    step,
    get done() {
      return model.episodes >= c.episodes;
    },
  };
}
export function train(c: Config) {
  const run = trainer(c);
  while (!run.done) run.step();
  return run.report;
}
export function evaluate(model: Checkpoint, count = 20): Evaluation {
  const metrics: Metric[] = [],
    seeds: number[] = [];
  let trace: Frame[] = [];
  for (let i = 0; i < count; i++) {
    const seed = episodeSeed(model.config.seed, i, true);
    const play = episode(model, i, false, seed);
    while (!play.done) play.step();
    if (!i) trace = play.trace;
    metrics.push(play.metric());
    seeds.push(seed);
  }
  return { metrics, trace, seeds, summary: summarize(metrics) };
}
