import { expect, test, vi } from "vitest";
import {
  defaults,
  random,
  episodeSeed,
  mean,
  sd,
  summarize,
  type Config,
} from "../app/portfolio/lab/protocol";
import { maze, board } from "../app/portfolio/lab/maze";
import { train, episode, evaluate } from "../app/portfolio/lab/training";
import { fresh, agent, backup, sample } from "../app/portfolio/lab/agent";
import { scheduler, type Update } from "../app/portfolio/lab/jobs";
import { checkpoint, savedConfig } from "../app/portfolio/lab/storage";

const c = defaults(1);
test("reset, collision, single-use stars, terminal pit and limit", () => {
  const m = maze({ ...c, limit: 1 });
  expect(m.reset(8)).toEqual([0, 0, 0]);
  expect(m.step(3)).toMatchObject({
    observation: [0, 0, 0],
    reward: c.move + c.wall,
    truncated: true,
    terminated: false,
  });
  const e = maze(c);
  e.reset(7);
  for (let i = 0; i < 4; i++) e.step(1);
  expect(e.step(1).parts.star).toBe(c.star);
  e.step(3);
  expect(e.step(1).parts.star).toBeUndefined();
  e.reset(0);
  e.step(1);
  e.step(1);
  expect(e.step(2).parts.wall).toBe(c.wall);
  e.reset(0);
  e.step(2);
  e.step(2);
  expect(e.step(1)).toMatchObject({
    reward: c.move + c.hazard,
    terminated: true,
    truncated: false,
    success: false,
  });
  const garden = maze({ ...c, size: 5, layout: "Garden" });
  garden.reset(1);
  const b = board({ ...c, size: 5, layout: "Garden" });
  expect(b.pits.every((i) => !b.walls.includes(i))).toBe(true);
  for (const layout of ["Garden", "Switchback", "Atrium"] as const)
    for (const size of [5, 7, 9] as const) {
      const ref = evaluate(
        fresh({ ...c, size, layout, algorithm: "Shortest path" }),
        1,
      );
      expect(ref.summary.successRate).toBe(1);
      expect(ref.summary.meanLength).toBe(2 * size - 2);
    }
});
test("TD update uses maximum vs sampled next action, terminal states do not bootstrap", () => {
  expect(backup(2, 1, false, 0.5, [8, 2])).toBe(3);
  expect(backup(2, 1, false, 0.5, [8, 2], 1)).toBe(0);
  expect(backup(2, 1, true, 0.5, [8, 2])).toBe(-1);
  for (const algorithm of ["Q-learning", "SARSA"] as const) {
    const env = maze({ ...c, limit: 1 }),
      model = fresh({ ...c, algorithm, alpha: 0.25, gamma: 0.5 });
    model.tables[0][1] = [2, 8, 5, 4];
    const policy = agent(env, model, random(0)),
      obs = env.reset(0);
    const transition = env.step(1);
    policy.learn(
      obs,
      { action: 1, values: [], explored: false, epsilon: 0 },
      transition,
      algorithm === "SARSA"
        ? { action: 0, values: [], explored: true, epsilon: 1 }
        : undefined,
    );
    expect(model.tables[0][0][1]).toBeCloseTo(
      0.25 * (-0.1 + (algorithm === "SARSA" ? 1 : 4)),
    );
  }
});
test("policy sampling, evaluation isolation, serialization and seed reproducibility", () => {
  expect(sample([0, 3], 0, random(5), false).action).toBe(1);
  expect(sample([3, 3], 0.4, random(2), true).probability).toBeCloseTo(0.5);
  expect(sample([3, 3], 0, random(9), false).probability).toBe(1);
  expect(sample([0, 3], 1, () => 0, false).action).toBe(0);
  const a = train(c),
    b = train(c);
  expect(a.metrics).toEqual(b.metrics);
  const copy = JSON.stringify(a.model);
  expect(evaluate(a.model)).toEqual(evaluate(checkpoint(JSON.parse(copy))));
  expect(copy).toBe(JSON.stringify(a.model));
  expect(() => checkpoint({ ...a.model, tables: [{ 1: [null] }] })).toThrow();
  expect(savedConfig(1, JSON.stringify(c))).toEqual(c);
  expect(savedConfig(1, "{}")).toBeUndefined();
  expect(mean([2, 4])).toBe(3);
  expect(sd([1, 2, 3])).toBe(1);
  expect(summarize(a.metrics).steps).toBe(
    a.metrics.reduce((s, m) => s + m.length, 0),
  );
  expect(episodeSeed(42, 0, false)).not.toBe(episodeSeed(42, 0, true));
  const play = episode(fresh(c), 0, false, 42);
  play.step(2);
  expect(play.trace[0].before).toEqual([0, 0, 0]);
});
test("matched-seed learning beats a random policy on the default maze", () => {
  const results = [42, 43, 44].map((seed) =>
    (["Q-learning", "SARSA", "Random", "Shortest path"] as const).map(
      (algorithm) => {
        const cfg: Config = { ...c, seed, algorithm };
        const model =
          algorithm === "Q-learning" || algorithm === "SARSA"
            ? train(cfg).model
            : fresh(cfg);
        return evaluate(model).summary.successRate;
      },
    ),
  );
  console.log("Maze success by seed [Q, SARSA, random, BFS]", results);
  for (const row of results) {
    expect(row[0]).toBeGreaterThan(row[2]);
    expect(row[1]).toBeGreaterThan(row[2]);
  }
});
test("worker schedule supports pause, single transition, resume and cancellation", () => {
  vi.useFakeTimers();
  try {
    const seen: Update[] = [];
    const command = scheduler((u) => seen.push(u));
    command({ type: "train", speed: 0, c });
    command({ type: "pause" });
    vi.advanceTimersByTime(5000);
    expect(seen.length).toBe(1);
    command({ type: "step" });
    expect(seen).toHaveLength(2);
    command({ type: "resume" });
    expect(seen).toHaveLength(3);
    command({ type: "cancel" });
    vi.runAllTimers();
    expect(seen).toHaveLength(3);
    command({ type: "train", speed: 3, c: { ...c, episodes: 2 } });
    vi.runAllTimers();
    expect(seen.at(-1)?.type).toBe("result");
  } finally {
    vi.useRealTimers();
  }
});
