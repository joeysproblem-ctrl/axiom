import { expect, test } from "vitest";
import { defaults } from "../app/portfolio/lab/protocol";
import { train, evaluate, episode } from "../app/portfolio/lab/training";
import { fresh } from "../app/portfolio/lab/agent";
import { cart } from "../app/portfolio/lab/cart";
import { maze } from "../app/portfolio/lab/maze";
import { checkpoint } from "../app/portfolio/lab/storage";
import { variants } from "../app/portfolio/lab/jobs";

test("fixed Euler step, seeded start, opposite forces and two endings", () => {
  const c = defaults(2),
    env = cart({ ...c, limit: 1 });
  const start = env.reset(20);
  const a = env.step(0);
  expect(env.reset(20)).toEqual(start);
  const b = env.step(1);
  expect(a.observation[0]).toBeCloseTo(start[0] + 0.02 * start[1]);
  expect(a.observation[1]).toBeLessThan(b.observation[1]);
  expect(a.observation[3]).toBeGreaterThan(b.observation[3]);
  expect(a).toMatchObject({
    terminated: false,
    truncated: true,
    success: true,
  });
  const run = episode(fresh(c), 0, false, 20);
  while (!run.done) run.step(0);
  expect(run.trace.at(-1)).toMatchObject({
    terminated: true,
    truncated: false,
    success: false,
    reward: c.move + c.hazard,
  });
});
test("DQN trains deterministically, updates its network, supports frozen inference", () => {
  const c = { ...defaults(2), algorithm: "DQN" as const, episodes: 100 };
  const { model } = train(c);
  expect(model.net).not.toEqual(fresh(c).net);
  expect(model.net).toEqual(train(c).model.net);
  const before = JSON.stringify(model);
  expect(evaluate(checkpoint(JSON.parse(before)))).toEqual(evaluate(model));
  expect(JSON.stringify(model)).toBe(before);
  expect(() =>
    checkpoint({ ...model, net: { ...model.net, weights: [] } }),
  ).toThrow();
});
test("a controlled DQN run improves over random on identical evaluation starts", () => {
  const c = { ...defaults(2), algorithm: "DQN" as const };
  const trained = evaluate(train(c).model);
  const baseline = evaluate(fresh({ ...c, algorithm: "Random" }));
  expect(trained.seeds).toEqual(baseline.seeds);
  expect(trained.summary.meanLength).toBeGreaterThan(
    baseline.summary.meanLength,
  );
}, 30000);
test("table control improves mean CartPole lifetime on fixed evaluation starts", () => {
  for (const seed of [42, 43, 44]) {
    const c = { ...defaults(2), seed };
    const random = evaluate(fresh({ ...c, algorithm: "Random" }));
    const run = evaluate(train(c).model);
    expect(run.seeds).toEqual(random.seeds);
    expect(run.summary.meanLength).toBeGreaterThan(
      random.summary.meanLength * 2,
    );
  }
}, 20000);
test("star farming emerges with renewable rewards and disappears with one-use payouts", () => {
  const m = maze(defaults(5));
  m.reset(0);
  m.step(1);
  m.step(1);
  m.step(1);
  expect(m.step(0).parts.star).toBeUndefined();
  m.step(3);
  expect(m.step(1).parts.star).toBe(3);
  for (const seed of [42, 43, 44]) {
    const [loophole, fixed] = variants({ ...defaults(5), seed }).map(
      ({ c }) => evaluate(train(c).model).summary,
    );
    expect(loophole.meanReturn).toBeGreaterThan(fixed.meanReturn);
    expect(loophole.successRate).toBe(0);
    expect(fixed.successRate).toBe(1);
  }
});
