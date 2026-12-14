import { result, type Config, type Environment } from "./protocol";

export const gaps = {
  Lagoon: [2, 5, 8],
  Towers: [3, 5, 7, 9],
  Causeway: [1, 4, 6, 9],
};
export const courseActions = ["Left", "Right", "Jump"];
export function course(c: Config): Environment {
  let x = 0,
    y = 0,
    k = 0;
  return {
    observationSpace: {
      kind: "discrete",
      names: ["platform", "height", "next vertical Δ"],
    },
    actions: courseActions,
    reset() {
      x = y = k = 0;
      return [0, 0, 0];
    },
    state: ([p, h]) => p + 11 * h,
    step(a) {
      const parts: Record<string, number> = { step: c.move };
      const next = x + (a === 0 ? -1 : 1);
      if (next < 0 || next > 10 || (a === 2 && y === 1)) parts.invalid = c.wall;
      x = Math.min(10, Math.max(0, next));
      // Two fixed time steps per jump. Δy is +1 on takeoff, then −1.
      y = y ? 0 : +(a === 2);
      const success = !y && x === 10,
        fall = !y && gaps[c.course].includes(x);
      if (success) parts.finish = c.goal;
      if (fall) parts.fall = c.hazard;
      return result(
        [x, y, y ? -1 : 0],
        parts,
        fall || success,
        ++k >= c.limit,
        success,
      );
    },
  };
}
