export type Point = [number, number];
export function fit(points: Point[]) {
  const n = points.length,
    mx = points.reduce((s, p) => s + p[0], 0) / n,
    my = points.reduce((s, p) => s + p[1], 0) / n;
  const xx = points.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  if (xx < 1e-9 || n !== 6) return null;
  const slope = points.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / xx;
  const predict = (x: number) => my + slope * (x - mx);
  const sse = points.reduce((s, [x, y]) => s + (y - predict(x)) ** 2, 0);
  const total = points.reduce((s, [, y]) => s + (y - my) ** 2, 0);
  return {
    slope,
    intercept: predict(0),
    predict,
    sse,
    r2: total ? 1 - sse / total : null,
    margin: (x: number) =>
      2.776445 * Math.sqrt((sse / 4) * (1 / n + (x - mx) ** 2 / xx)),
  };
}
export const square = (x: number) => x * x;
export function integral(n: number, offset: number) {
  return Array.from(
    { length: n },
    (_, i) => (square(((i + offset) * 2) / n) * 2) / n,
  ).reduce((a, b) => a + b, 0);
}
export function binomial(n: number, p: number, k: number) {
  let choose = 1;
  for (let i = 1; i <= k; i++) choose *= (n + 1 - i) / i;
  return choose * p ** k * (1 - p) ** (n - k);
}
export function world() {
  return {
    q: Array.from({ length: 16 }, () => [0, 0, 0, 0]),
    cell: 0,
    steps: 0,
    reward: 0,
    returns: [] as number[],
    seed: 42,
    episodes: 0,
    log: "Start at the upper left.",
  };
}
export function step(
  w: ReturnType<typeof world>,
  alpha: number,
  gamma: number,
  epsilon: number,
  prize: number,
) {
  const q = w.q.slice(),
    i = w.cell,
    row = q[i].slice();
  q[i] = row;
  let seed = w.seed;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const a =
    rand() < epsilon ? Math.floor(rand() * 4) : row.indexOf(Math.max(...row));
  let j = i + [-4, 1, 4, -1][a];
  if (
    j < 0 ||
    j > 15 ||
    (a === 1 && i % 4 === 3) ||
    (a === 3 && i % 4 === 0) ||
    j === 5
  )
    j = i;
  const terminal = j === 15 || j === 10,
    r = j === 15 ? prize : j === 10 ? -1 : -0.04;
  const target = r + (terminal ? 0 : gamma * Math.max(...q[j]));
  row[a] += alpha * (target - row[a]);
  const reward = w.reward + r,
    reset = terminal || w.steps >= 99;
  return {
    cell: reset ? 0 : j,
    q,
    steps: reset ? 0 : w.steps + 1,
    reward: reset ? 0 : reward,
    returns: reset ? [...w.returns.slice(-69), reward] : w.returns,
    episodes: w.episodes + Number(reset),
    seed,
    log: `State ${i} · ${"↑→↓←"[a]} · reward ${r} · target ${target.toFixed(3)} · new Q ${row[a].toFixed(3)}${reset ? " · episode reset" : ""}`,
  };
}
