import {
  knots,
  boundsAt,
  dimensions,
  clamp,
  random,
  simulate,
  type Controller,
  type Config,
  type Result,
  version,
} from "./environment";
export const untrained = Array.from({ length: knots }, () => [0, 65, 23, 23])
  .flat()
  .concat(0, 0);
export const heuristic = [
  0, 38, 14, 14, 2.8, 45, 18, 18, 4, 32, 48, 48, 4.45, 18, 60, 60, 3.6, 28, 50,
  50, 1, 32, 19, 19, 0, 36, 12, 12, 0, 0,
];
export const population = 32,
  elite = 6,
  generations = 36;
export const trainSeeds = [17, 53, 91, 127, 159],
  testStart = 90001,
  testCount = 48;
export const variants = [
  { name: "Full reward", override: {} },
  { name: "No curriculum", override: { curriculum: false } },
  { name: "No symmetry", override: { symmetry: 0 } },
  { name: "No landing", override: { landing: 0 } },
] as const;
export function evaluate(
  policy: Controller,
  c: Config,
  start = testStart,
  count = testCount,
) {
  const trials = Array.from({ length: count }, (_, i) =>
    simulate(policy, c, start + i, false),
  );
  const mean = (f: (r: Result) => number) =>
    trials.reduce((sum, r) => sum + f(r), 0) / trials.length;
  const best = trials.reduce((a, b) =>
    Number(b.success) > Number(a.success) ||
    (b.success === a.success && b.reward > a.reward)
      ? b
      : a,
  );
  const failures: Record<string, number> = {};
  for (const t of trials) failures[t.outcome] = (failures[t.outcome] ?? 0) + 1;
  return {
    count,
    start,
    best: best.seed,
    failures,
    reward: mean((r) => r.reward),
    success: mean((r) => +r.success),
    full: mean((r) => +r.full),
    stable: mean((r) => +r.stable),
    stability: mean((r) => r.stability),
    symmetry: mean((r) => r.symmetry),
    split: mean((r) => r.split),
  };
}
export type Summary = ReturnType<typeof evaluate>;
export type Trace = {
  generation: number;
  reward: number;
  success: number;
  stability: number;
};
export type Model = {
  version: string;
  seed: number;
  generation: number;
  config: Config;
  policy: number[];
  trace: Trace[];
};
export function validModel(v: unknown): v is Model {
  const m = v as Model;
  return (
    m?.version === version &&
    Number.isInteger(m.seed) &&
    m.seed >= 0 &&
    m.seed <= 2147483647 &&
    Number.isInteger(m.generation) &&
    m.generation >= 0 &&
    m.generation <= generations &&
    Array.isArray(m.policy) &&
    m.policy.length === dimensions &&
    m.policy.every(
      (x, i) =>
        Number.isFinite(x) && x >= boundsAt(i)[0] && x <= boundsAt(i)[1],
    ) &&
    m.config != null &&
    typeof m.config.noise === "boolean" &&
    typeof m.config.curriculum === "boolean" &&
    [
      m.config.gravity,
      m.config.contact,
      m.config.rotation,
      m.config.pose,
      m.config.landing,
      m.config.symmetry,
    ].every((x) => Number.isFinite(x) && x >= 0 && x <= 20) &&
    m.config.gravity >= 1 &&
    Array.isArray(m.trace) &&
    (m.trace.length === 0 || m.trace.length === m.generation + 1) &&
    m.trace.every(
      (r, i) =>
        r?.generation === i &&
        Number.isFinite(r.reward) &&
        Number.isFinite(r.success) &&
        r.success >= 0 &&
        r.success <= 1 &&
        Number.isFinite(r.stability) &&
        r.stability >= 0 &&
        r.stability <= 1 &&
        Math.abs(r.reward) < 10000,
    )
  );
}
// Episodic policy search. Training, monitoring and testing have distinct
// disturbance streams. Share disturbances within each population.
export function trainer(config: Config, seed: number) {
  const rng = random(seed);
  const normal = () =>
    Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
  let mu = [...untrained],
    sigma = mu.map((_, i) =>
      i >= knots * 4 ? [40, 8][i - knots * 4] : [3.6, 36, 29, 29][i % 4],
    );
  let iteration = 0;
  const trace: Trace[] = [];
  function snapshot(): Model {
    const { reward, success, stability } = evaluate(mu, config, 41001, 12);
    trace.push({ generation: iteration, reward, success, stability });
    return {
      version,
      seed,
      generation: iteration,
      policy: mu.slice(),
      config: { ...config },
      trace: trace.slice(),
    };
  }
  const initial = snapshot();
  function step() {
    if (iteration >= generations) throw Error("Run complete");
    const start = 10001 + iteration * 2;
    const level = config.curriculum ? Math.min(1, (iteration + 2) / 18) : 1;
    const group = Array.from({ length: population }, (_, j) => {
      const policy = mu.map((v, i) => {
        const [lo, hi] = boundsAt(i);
        return clamp(j === 0 ? v : v + sigma[i] * normal(), lo, hi);
      });
      const score =
        (simulate(policy, config, start, false, level).reward +
          simulate(policy, config, start + 1, false, level).reward) /
        2;
      return { policy, score };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, elite);
    for (let i = 0; i < mu.length; i++) {
      const avg = group.reduce((s, g) => s + g.policy[i], 0) / elite;
      const spread = Math.sqrt(
        group.reduce((s, g) => s + (g.policy[i] - avg) ** 2, 0) / elite,
      );
      mu[i] = clamp(0.2 * mu[i] + 0.8 * avg, ...boundsAt(i));
      sigma[i] = Math.max(
        i % 4 === 0 ? 0.055 : 0.45,
        0.32 * sigma[i] + 0.68 * spread,
      );
    }
    iteration++;
    return snapshot();
  }
  return { initial, step };
}
