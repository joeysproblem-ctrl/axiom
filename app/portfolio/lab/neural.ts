import {
  random,
  type Checkpoint,
  type Config,
  type Observation,
  type Transition,
} from "./protocol";

// Sequential linear → ReLU → linear, row-major weights followed by biases per layer.
// The network maps each observation to one action-value estimate per action.
export type Network = {
  inputs: number;
  hidden: number;
  outputs: number;
  weights: number[];
};
export function initialize(c: Config): Network {
  const inputs = 4,
    hidden = 24,
    outputs = 2,
    rng = random(c.seed ^ 0x6458a62);
  const layer = (i: number, o: number) => [
    ...Array.from(
      { length: i * o },
      () => Math.sqrt(6 / (i + o)) * (2 * rng() - 1),
    ),
    ...Array(o).fill(0),
  ];
  return {
    inputs,
    hidden,
    outputs,
    weights: [...layer(inputs, hidden), ...layer(hidden, outputs)],
  };
}
export function validateNet(
  net: Network | undefined,
  n: number,
  h: number,
  k: number,
) {
  if (
    !net ||
    net.inputs !== n ||
    net.hidden !== h ||
    net.outputs !== k ||
    !Array.isArray(net.weights) ||
    net.weights.length !== (n + 1) * h + (h + 1) * k ||
    net.weights.some((w) => !Number.isFinite(w) || Math.abs(w) > 1e6)
  )
    throw Error("Incompatible network");
  return net;
}
export function features(c: Config, o: Observation) {
  if (c.chamber === 3)
    return Array.from({ length: 22 }, (_, i) => Number(i === o[0] + 11 * o[1]));
  return [o[0] / 2.4, o[1] / 2, (o[2] * 15) / Math.PI, o[3] / 3];
}
export function forward(net: Network, x: number[]) {
  const { weights: w, inputs: n, hidden: h, outputs: k } = net;
  const offset = (n + 1) * h;
  const z = Array<number>(h),
    q = Array<number>(k);
  for (let j = 0; j < h; j++) {
    let a = w[n * h + j];
    for (let i = 0; i < n; i++) a += w[j * n + i] * x[i];
    z[j] = Math.max(0, a);
  }
  for (let a = 0; a < k; a++) {
    let v = w[offset + h * k + a];
    for (let j = 0; j < h; j++) v += z[j] * w[offset + a * h + j];
    q[a] = v;
  }
  return { z, q };
}
type Experience = {
  x: number[];
  action: number;
  r: number;
  end: boolean;
  next: number[];
};
function optimizer(model: Checkpoint) {
  const online = model.net!,
    target = { ...online, weights: online.weights.slice() };
  const rand = random(model.config.seed ^ 0x3da0842),
    memory: Experience[] = [];
  const { weights: w, hidden: h, inputs: n, outputs: k } = online,
    off = (n + 1) * h;
  const g = new Float64Array(w.length),
    m = g.slice(),
    v = g.slice();
  let steps = 0,
    updates = 0;
  const goal = (e: Experience) =>
    e.r +
    (e.end ? 0 : model.config.gamma * Math.max(...forward(target, e.next).q));
  // Huber loss with delta 1. Gradients stop at the frozen target.
  return (e: Experience) => {
    const td = goal(e) - forward(online, e.x).q[e.action];
    memory[steps++ % 8192] = e;
    if (steps < 128 || steps % 4) return td;
    g.fill(0);
    const batch = 16;
    for (let b = 0; b < batch; b++) {
      const item = memory[Math.floor(rand() * memory.length)],
        a = item.action;
      const { z, q } = forward(online, item.x);
      const d = Math.min(1, Math.max(-1, q[a] - goal(item))) / batch;
      g[off + h * k + a] += d;
      for (let j = 0; j < h; j++)
        if (z[j] > 0) {
          const index = off + a * h + j,
            back = d * w[index];
          g[index] += d * z[j];
          g[n * h + j] += back;
          for (let i = 0; i < n; i++) g[j * n + i] += back * item.x[i];
        }
    }
    updates++;
    const mScale = 1 - 0.9 ** updates,
      vScale = 1 - 0.999 ** updates;
    for (let i = 0; i < w.length; i++) {
      m[i] = 0.9 * m[i] + 0.1 * g[i];
      v[i] = 0.999 * v[i] + 0.001 * g[i] * g[i];
      w[i] -=
        (model.config.lr * (m[i] / mScale)) / (Math.sqrt(v[i] / vScale) + 1e-8);
    }
    if (updates % 200 === 0) target.weights = w.slice();
    return td;
  };
}
// Replay and Adam state belong to the live worker, never to inference checkpoints.
const state = new WeakMap<Checkpoint, ReturnType<typeof optimizer>>();
export function optimize(
  model: Checkpoint,
  o: Observation,
  action: number,
  t: Transition,
) {
  let step = state.get(model);
  if (!step) {
    step = optimizer(model);
    state.set(model, step);
  }
  return step({
    x: features(model.config, o),
    action,
    r: t.reward,
    end: t.terminated,
    next: features(model.config, t.observation),
  });
}
