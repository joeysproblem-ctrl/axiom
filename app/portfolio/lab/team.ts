import {
  result,
  random,
  type Config,
  type Environment,
  type Observation,
} from "./protocol";

export const directions = ["Left", "Stay", "Right"];
export const pairs = directions.flatMap((a) =>
  directions.map((b) => a + " / " + b),
);
export function local(o: Observation, i: number) {
  return (o[i] * 5 + o[i + 2]) * 3 + o[i + 4];
}
export function team(c: Config): Environment {
  let pos = [2, 2],
    target = [0, 4],
    k = 0,
    rng = random(0);
  function observation() {
    // Independent, noisy, one-bit switch sensors. 2 denotes an absent channel.
    const signal = (i: number) =>
      c.comms ? Number((pos[i] === target[i]) !== rng() < c.noise) : 2;
    return [...pos, ...target, signal(1), signal(0)];
  }
  const gap = (i: number) => Math.abs(pos[i] - target[i]);
  return {
    observationSpace: {
      kind: "discrete",
      names: ["mint", "pink", "mint pad", "pink pad", "to mint", "to pink"],
    },
    actions: pairs,
    // A centralized agent sees both positions and targets, regardless of radio.
    state: (o) => o.slice(0, 4).reduce((s, v) => s * 5 + v, 0),
    reset(seed) {
      rng = random(seed);
      k = 0;
      pos = [2, 2];
      target = [0, 1].map(() => [0, 1, 3, 4][Math.floor(rng() * 4)]);
      return observation();
    },
    step(a) {
      const progress = [0, 1].map((i) => {
        const before = gap(i),
          action = i ? a % 3 : Math.floor(a / 3);
        pos[i] = Math.max(0, Math.min(4, pos[i] + action - 1));
        return c.shaping * (before - gap(i));
      });
      const success = !gap(0) && !gap(1);
      const parts = {
        step: c.move,
        progress: (progress[0] + progress[1]) / 2,
        both: success ? c.goal : 0,
      };
      const t = result(observation(), parts, success, ++k >= c.limit, success);
      t.individual = progress.map((p) =>
        c.shared ? t.reward : c.move + p + parts.both,
      );
      return t;
    },
  };
}
