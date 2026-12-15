import { writeFileSync } from "node:fs";
import { simulate, standard, version } from "./environment";
import {
  trainer,
  evaluate,
  generations,
  trainSeeds,
  variants,
  heuristic,
  untrained,
  testStart,
  testCount,
} from "./learning";

// All conditions use the same evaluation dynamics and scoring rule.
// No training candidates or checkpoints are selected on the test episodes.
const experiments = variants.map(({ name, override }) => {
  const runs = trainSeeds.map((seed) => {
    const run = trainer({ ...standard, ...override }, seed);
    let model = run.initial;
    const early = run.step();
    for (let g = 2; g <= generations; g++) model = run.step();
    const metrics = evaluate(model.policy, standard);
    console.log(
      name,
      seed,
      metrics.failures,
      "split",
      metrics.split.toFixed(1),
      "reward",
      metrics.reward.toFixed(2),
    );
    return { model, early: early.policy, metrics };
  });
  return { name, runs };
});
const monitor = (r: (typeof experiments)[number]["runs"][number]) =>
  r.model.trace.at(-1)!.reward;
const checks = experiments[0].runs.reduce((a, b) =>
  monitor(a) > monitor(b) ? a : b,
);
const baselines = {
  early: evaluate(checks.early, standard),
  untrained: evaluate(untrained, standard),
  baseline: evaluate(heuristic, standard),
  random: evaluate("random", standard),
};
const manifest = {
  version,
  featured: checks.model.seed,
  testStart,
  testCount,
  experiments,
  baselines,
};
console.log(
  "Showcase",
  checks.model.seed,
  baselines.early.failures,
  checks.metrics.best,
  simulate(checks.model.policy, standard, checks.metrics.best).outcome,
);
if (process.argv.includes("--write"))
  writeFileSync(
    "app/portfolio/cartwheel/experiments.json",
    JSON.stringify(manifest) + "\n",
  );
