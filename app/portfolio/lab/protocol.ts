import { z } from "zod";
export const chambers = [
  "Maze Runner",
  "The Balancing Act",
  "The Impossible Obstacle Course",
  "Two Minds",
  "The Reward Loophole",
  "Folded Intelligence",
];
export type Chamber = 1 | 2 | 3 | 4 | 5 | 6;
export const serial = "jil-lab-1";
const unit = z.number().min(0).max(1),
  weight = z.number().min(-50).max(50);
const schema = z.object({
  chamber: z
    .number()
    .int()
    .min(1)
    .max(6)
    .transform((x) => x as Chamber),
  algorithm: z.enum([
    "Q-learning",
    "SARSA",
    "Random",
    "Shortest path",
    "DQN",
    "Independent Q",
    "Joint Q",
  ]),
  seed: z.number().int().min(0).max(2147483647),
  episodes: z.number().int().min(1).max(10000),
  limit: z.number().int().min(1).max(500),
  lr: z.number().min(0.0001).max(0.01),
  alpha: unit,
  gamma: unit,
  epsilon: unit,
  decay: unit,
  goal: weight,
  move: weight,
  wall: weight,
  hazard: weight,
  star: weight,
  course: z.enum(["Lagoon", "Towers", "Causeway"]),
  shape: z.enum(["Cradle", "Stair", "Wing"]),
  shaping: weight,
  shared: z.boolean(),
  comms: z.boolean(),
  noise: unit,
  partner: z.enum(["Learner", "Random", "Navigator"]),
  gravity: z.number().min(1).max(30),
  mass: z.number().min(0.05).max(1),
  halfLength: z.number().min(0.2).max(1.2),
  force: z.number().min(1).max(30),
  renewable: z.boolean(),
  size: z.union([z.literal(5), z.literal(7), z.literal(9)]),
  layout: z.enum(["Atrium", "Switchback", "Garden"]),
});
export type Config = z.infer<typeof schema>;
export type Algorithm = Config["algorithm"];
export function defaults(chamber: Chamber): Config {
  const base: Config = {
    chamber,
    algorithm: "Q-learning",
    seed: 42,
    episodes: 600,
    limit: 90,
    lr: 0.002,
    alpha: 0.35,
    gamma: 0.97,
    epsilon: 0.9,
    decay: 0.992,
    goal: 10,
    move: -0.1,
    wall: -0.45,
    hazard: -6,
    star: 0.6,
    size: 7,
    layout: "Atrium",
    shape: "Cradle",
    course: "Lagoon",
    shaping: 1,
    shared: true,
    comms: true,
    noise: 0.05,
    partner: "Learner",
    gravity: 9.8,
    mass: 0.1,
    halfLength: 0.5,
    force: 10,
    renewable: false,
  };
  if (chamber === 2)
    return {
      ...base,
      episodes: 2100,
      alpha: 0.18,
      decay: 0.997,
      limit: 200,
      move: 1,
      hazard: -15,
      gamma: 0.99,
    };
  if (chamber === 3) return { ...base, limit: 32, episodes: 800 };
  if (chamber === 4)
    return {
      ...base,
      limit: 16,
      algorithm: "Independent Q",
      episodes: 2600,
      decay: 0.997,
      alpha: 0.22,
    };
  if (chamber === 6) return { ...base, limit: 14 };
  if (chamber === 5)
    return { ...base, size: 5, limit: 50, renewable: true, star: 3 };
  return base;
}
export function algorithms(id: Chamber): Algorithm[] {
  if (id === 4) return ["Independent Q", "Joint Q", "Random"];
  if (id === 2) return ["Q-learning", "SARSA", "DQN", "Random"];
  return id === 1
    ? ["Q-learning", "SARSA", "Random", "Shortest path"]
    : ["Q-learning", "SARSA", "Random"];
}
export function config(value: unknown) {
  const c = schema.parse(value);
  if (!algorithms(c.chamber).includes(c.algorithm))
    throw Error("Incompatible algorithm");
  return c;
}
export type Random = () => number;
export function random(seed: number): Random {
  let x = seed >>> 0;
  return () => {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Independent streams ensure that episode length cannot shift a later reset.
export function episodeSeed(seed: number, index: number, evaluation: boolean) {
  return (
    (seed + Math.imul(index, 0x9e3779b1) + (evaluation ? 0x40000000 : 0)) >>> 0
  );
}
export type Observation = number[];
export type ObservationSpace = {
  names: string[];
  kind: "continuous" | "discrete";
};
export type ActionSpace = readonly string[];
export type Transition = {
  individual?: number[];
  observation: Observation;
  reward: number;
  parts: Record<string, number>;
  terminated: boolean;
  truncated: boolean;
  success: boolean;
};
export type Environment = {
  observationSpace: ObservationSpace;
  actions: ActionSpace;
  reset(seed: number): Observation;
  step(action: number): Transition;
  state(obs: Observation): number;
  reference?(obs: Observation): number;
};
export function result(
  observation: Observation,
  parts: Transition["parts"],
  terminated: boolean,
  limit: boolean,
  success: boolean,
): Transition {
  return {
    observation,
    parts,
    reward: Object.values(parts).reduce((s, v) => s + v, 0),
    terminated,
    truncated: !terminated && limit,
    success,
  };
}
export type Table = Record<number, number[]>;
export type Checkpoint = {
  version: typeof serial;
  config: Config;
  episodes: number;
  tables: Table[];
  net?: import("./neural").Network;
};
export type Choice = {
  action: number;
  values: number[];
  probability?: number;
  explored: boolean;
  epsilon: number;
};
export type Policy = {
  choose(obs: Observation, epsilon: number, training: boolean): Choice;
};
export type Frame = Transition & {
  before: Observation;
  choice: Choice;
  td?: number;
  total: number;
  step: number;
  episode: number;
};
export type Metric = {
  episode: number;
  length: number;
  total: number;
  success: boolean;
  absoluteTD?: number;
  explorations: number;
  truncated: boolean;
};
export type Summary = {
  completionSteps?: number;
  meanReturn: number;
  meanLength: number;
  successRate: number;
  steps: number;
  sd: number;
};
export type Evaluation = {
  metrics: Metric[];
  summary: Summary;
  trace: Frame[];
  seeds: number[];
};
export type Comparison = {
  label: string;
  runs: { seed: number; summary: Summary }[];
};
export type Report = {
  model: Checkpoint;
  metrics: Metric[];
  first: Frame[];
  last: Frame[];
  evaluation?: Evaluation;
  elapsed: number;
};
export const mean = (xs: number[]) =>
  xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0;
export function sd(xs: number[]) {
  const m = mean(xs);
  return xs.length > 1
    ? Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1))
    : 0;
}
export function summarize(rows: Metric[]): Summary {
  const totals = rows.map((r) => r.total),
    steps = rows.reduce((s, r) => s + r.length, 0);
  const times = rows.filter((r) => r.success).map((r) => r.length);
  return {
    completionSteps: times.length ? mean(times) : undefined,
    meanReturn: mean(totals),
    meanLength: rows.length ? steps / rows.length : 0,
    successRate: mean(rows.map((r) => Number(r.success))),
    steps,
    sd: sd(totals),
  };
}
