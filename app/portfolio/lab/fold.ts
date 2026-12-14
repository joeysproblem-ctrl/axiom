import {
  result,
  type Config,
  type Environment,
  type Observation,
} from "./protocol";

// Three rigid unit panels with parallel hinges. The middle panel is fixed.
// Coordinates are (x, height) of the four panel boundaries, extruded a unit in depth.
export const targets = { Cradle: [2, 2], Stair: [1, -1], Wing: [-1, 2] };
export function vertices([a, b]: Observation) {
  const u = (a * Math.PI) / 4,
    v = (b * Math.PI) / 4;
  return [
    [-0.5 - Math.cos(u), Math.sin(u)],
    [-0.5, 0],
    [0.5, 0],
    [0.5 + Math.cos(v), Math.sin(v)],
  ];
}
export function distance(o: Observation, target: Observation) {
  const points = vertices(target);
  return Math.sqrt(
    vertices(o).reduce(
      (s, [x, z], i) => s + (x - points[i][0]) ** 2 + (z - points[i][1]) ** 2,
      0,
    ) / 4,
  );
}
export function fold(c: Config): Environment {
  let sheet = [0, 0],
    k = 0;
  const target = targets[c.shape];
  return {
    observationSpace: {
      kind: "discrete",
      names: ["left × 45°", "right × 45°"],
    },
    actions: ["L +45°", "L −45°", "R +45°", "R −45°"],
    reset() {
      sheet = [0, 0];
      k = 0;
      return sheet.slice();
    },
    state: ([a, b]) => 5 * (a + 2) + b + 2,
    step(a) {
      const i = Math.floor(a / 2),
        angle = sheet[i] + (a % 2 ? -1 : 1);
      const old = distance(sheet, target),
        parts: Record<string, number> = { step: c.move };
      if (Math.abs(angle) > 2) parts.limit = c.wall;
      else sheet[i] = angle;
      const loss = distance(sheet, target),
        success = loss < 1e-9;
      parts.improvement = (old - loss) * c.shaping;
      if (success) parts.match = c.goal;
      return result(sheet.slice(), parts, success, ++k >= c.limit, success);
    },
  };
}
