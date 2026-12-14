import { random, result, type Config, type Environment } from "./protocol";
export const trackLimit = 2.4,
  tiltLimit = Math.PI / 15;
const edges = [
  [-1.2, -0.4, 0.4, 1.2],
  [-1, -0.35, 0.35, 1],
  [-0.16, -0.09, -0.045, -0.015, 0, 0.015, 0.045, 0.09, 0.16],
  [-1.5, -0.8, -0.35, -0.12, 0, 0.12, 0.35, 0.8, 1.5],
];
// Uniform rod of full length 2l hinged on a frictionless 1 kg cart.
// Explicit Euler integration with a fixed 20 ms step.
export function cart(c: Config): Environment {
  const { gravity: g, mass: m, halfLength: l } = c,
    total = 1 + m,
    dt = 0.02;
  let x = 0,
    v = 0,
    t = 0,
    w = 0,
    k = 0;
  return {
    observationSpace: {
      kind: "continuous",
      names: ["x (m)", "v (m/s)", "θ (rad)", "ω (rad/s)"],
    },
    actions: ["Push left", "Push right"],
    state: (o) =>
      o.reduce(
        (key, n, i) =>
          key * (edges[i].length + 1) + edges[i].filter((a) => a <= n).length,
        0,
      ),
    reset(seed) {
      const rng = random(seed);
      k = 0;
      [x, v, t, w] = Array.from({ length: 4 }, () => 0.1 * rng() - 0.05);
      return [x, v, t, w];
    },
    step(action) {
      const s = Math.sin(t),
        b = Math.cos(t);
      const f = ((action ? 1 : -1) * c.force + m * l * w * w * s) / total;
      const angular = (g * s - b * f) / (l * (4 / 3 - (m * b * b) / total));
      const acceleration = f - (m * l * angular * b) / total;
      x += dt * v;
      t += dt * w;
      v += dt * acceleration;
      w += dt * angular;
      const fall = Math.abs(x) > trackLimit || Math.abs(t) > tiltLimit;
      const limit = ++k >= c.limit;
      return result(
        [x, v, t, w],
        fall ? { step: c.move, fall: c.hazard } : { step: c.move },
        fall,
        limit,
        limit && !fall,
      );
    },
  };
}
