import {
  result,
  type Config,
  type Observation,
  type Environment,
} from "./protocol";
export const moves = ["North", "East", "South", "West"];
export const arrows = ["↑", "→", "↓", "←"];
export function board(c: Config) {
  const n = c.size,
    end = n * n - 1,
    walls: number[] = [],
    pits: number[] = [];
  for (let y = 1; y < n - 1; y++)
    for (let x = 1; x < n - 1; x++) {
      const wall =
        c.layout === "Atrium"
          ? x % 3 === 2 && y !== Math.floor(n / 2)
          : c.layout === "Switchback"
            ? y % 2 === 1 && x !== (y % 4 === 1 ? n - 2 : 1)
            : (3 * x + 5 * y) % 7 < 2;
      if (wall) walls.push(n * y + x);
      else if ((x + 2 * y) % 5 === 0) pits.push(n * y + x);
    }
  // The perimeter always supplies a safe path.
  if (!pits.length) pits.push(n + 1);
  return { n, end, walls, pits, stars: [n - 2, n * (n - 2)] };
}
export function maze(c: Config): Environment {
  const { n, end, walls, pits, stars } = board(c);
  function next(i: number, a: number) {
    const t = i + [-n, 1, n, -1][a];
    return t < 0 ||
      t > end ||
      walls.includes(t) ||
      (a === 1 && t % n === 0) ||
      (a === 3 && i % n === 0)
      ? i
      : t;
  }
  // Reverse breadth-first search ignores stars and treats pits as walls.
  const dist = Array<number>(end + 1).fill(Infinity),
    queue = [end];
  dist[end] = 0;
  for (let h = 0; h < queue.length; h++)
    for (let a = 0; a < 4; a++) {
      const k = next(queue[h], a);
      if (!pits.includes(k) && dist[k] === Infinity) {
        dist[k] = dist[queue[h]] + 1;
        queue.push(k);
      }
    }
  let cell = 0,
    mask = 0,
    steps = 0;
  const obs = () => [cell % n, Math.floor(cell / n), mask];
  const pos = ([x, y]: Observation) => y * n + x;
  return {
    observationSpace: {
      kind: "discrete",
      names: ["column", "row", "stars bitmask"],
    },
    actions: moves,
    reset() {
      cell = mask = steps = 0;
      return obs();
    },
    state: (o) => pos(o) + o[2] * n * n,
    reference(o) {
      const costs = moves.map((_, a) => dist[next(pos(o), a)]);
      return costs.indexOf(Math.min(...costs));
    },
    step(a) {
      const dest = next(cell, a),
        parts: Record<string, number> = { move: c.move };
      if (dest === cell) parts.wall = c.wall;
      cell = dest;
      const hazard = pits.includes(cell),
        success = cell === end;
      if (hazard) parts.hazard = c.hazard;
      if (success) parts.goal = c.goal;
      const i = stars.indexOf(cell);
      if (i >= 0 && !(mask & (1 << i)) && parts.wall === undefined) {
        if (c.chamber !== 5 || !c.renewable) mask |= 1 << i;
        parts.star = c.star;
      }
      return result(
        obs(),
        parts,
        success || hazard,
        ++steps >= c.limit,
        success,
      );
    },
  };
}
