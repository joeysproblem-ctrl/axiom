import { readFileSync } from "node:fs";
import { test, expect } from "vitest";
import { defaults } from "../app/portfolio/lab/protocol";
import { team, local } from "../app/portfolio/lab/team";
import { fold, vertices, distance, targets } from "../app/portfolio/lab/fold";
import { course } from "../app/portfolio/lab/course";
import { policy, transferModel } from "../app/portfolio/lab/transfer";
import { fresh } from "../app/portfolio/lab/agent";
import { checkpoint } from "../app/portfolio/lab/storage";
import { train, evaluate } from "../app/portfolio/lab/training";

test("PyTorch parity across 22 input states, reachable transitions and end-to-end greedy rollout", () => {
  const doc = JSON.parse(
    readFileSync("public/portfolio/lab/course.json", "utf8"),
  );
  const p = policy(doc),
    c = p.trainedOn;
  expect(p.error).toBeLessThan(0.00001);
  console.log("Max absolute difference from PyTorch", p.error);
  const agent = transferModel(c, p),
    run = evaluate(agent, 1);
  expect(run.trace.map((f) => f.choice.action)).toEqual(doc.evaluation.actions);
  expect(run.summary.meanReturn).toBeCloseTo(doc.evaluation.total);
  expect(run.summary.successRate).toBe(1);
  const paths = new Map<number, number[]>([[0, []]]);
  for (const [s, a, r, next, live] of doc.transitions) {
    const env = course(c);
    env.reset(0);
    const path = paths.get(s)!;
    for (const step of path) env.step(step);
    const t = env.step(a);
    expect(t.reward).toBeCloseTo(r);
    expect(t.terminated).toBe(!live);
    expect(env.state(t.observation)).toBe(next);
    if (live && !paths.has(next)) paths.set(next, [...path, a]);
  }
  expect(doc.transitions.length).toBe(paths.size * 3);
  expect(() =>
    policy({ ...doc, actions: ["Jump", "Right", "Left"] }),
  ).toThrow();
  doc.parity[0][0] += 1;
  expect(() => policy(doc)).toThrow();
});
test("a frozen Lagoon policy and a new table face identical changed courses", () => {
  const p = policy(
    JSON.parse(readFileSync("public/portfolio/lab/course.json", "utf8")),
  );
  for (const course of ["Towers", "Causeway"] as const) {
    const task = { ...defaults(3), course };
    const frozen = evaluate(transferModel(task, p), 1);
    const learned = evaluate(train(task).model, 1);
    expect(frozen.seeds).toEqual(learned.seeds);
    expect(frozen.trace[0].before).toEqual(learned.trace[0].before);
    expect(learned.summary.successRate).toBeGreaterThan(
      frozen.summary.successRate,
    );
  }
});
test("course takeoff, landing, invalid double jump, fall and reset", () => {
  const e = course(defaults(3));
  e.reset(1);
  e.step(1);
  expect(e.step(1)).toMatchObject({ success: false, terminated: true });
  e.reset(0);
  e.step(1);
  expect(e.step(2).observation).toEqual([2, 1, -1]);
  const landed = e.step(2);
  expect(landed.observation).toEqual([3, 0, 0]);
  expect(landed.parts.invalid).toBeLessThan(0);
});
test("rigid unit panels, crease bounds, distance feedback and successful target", () => {
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const v = vertices([i, j]);
      for (let k = 0; k < 3; k++)
        expect(
          Math.hypot(v[k][0] - v[k + 1][0], v[k][1] - v[k + 1][1]),
        ).toBeCloseTo(1);
    }
  const e = fold(defaults(6));
  e.reset(1);
  expect(distance([0, 0], targets.Cradle)).toBeCloseTo(1);
  expect(e.step(0).parts.improvement).toBeGreaterThan(0);
  e.step(0);
  expect(e.step(0).parts.limit).toBeLessThan(0);
  e.step(2);
  expect(e.step(2)).toMatchObject({
    terminated: true,
    success: true,
    observation: [2, 2],
  });
});
test("both switches required, radio corruption, individual credit, separate tables", () => {
  const c = { ...defaults(4), noise: 0, shared: false };
  const env = team(c),
    start = env.reset(31);
  expect(start.slice(4)).toEqual([0, 0]);
  expect(
    team({ ...c, noise: 1 })
      .reset(31)
      .slice(4),
  ).toEqual([1, 1]);
  expect(
    team({ ...c, comms: false })
      .reset(31)
      .slice(4),
  ).toEqual([2, 2]);
  const go = (i: number, o: number[]) => 1 + Math.sign(o[i + 2] - o[i]);
  let f = env.step(go(0, start) * 3 + 1);
  expect(f.individual![0]).toBeGreaterThan(f.individual![1]);
  expect(f.success).toBe(false);
  f = env.step(go(0, f.observation) * 3 + 1);
  expect(f.success).toBe(false);
  expect(f.observation[5]).toBe(1);
  for (let i = 0; i < 2 && !f.success; i++)
    f = env.step(3 + go(1, f.observation));
  expect(f.success).toBe(true);
  const model = train(c).model;
  expect(model.tables[0][local(start, 0)]).toHaveLength(3);
  expect(model.tables[1][local(start, 1)]).toHaveLength(3);
  expect(evaluate(checkpoint(JSON.parse(JSON.stringify(model))))).toEqual(
    evaluate(model),
  );
});
test("course, origami and independent and joint learners beat random on the default tasks", () => {
  for (const seed of [42, 43, 44])
    for (const cfg of [
      defaults(3),
      defaults(4),
      { ...defaults(4), algorithm: "Joint Q" as const },
      defaults(6),
    ]) {
      const c = { ...cfg, seed };
      const ev = evaluate(train(c).model).summary;
      expect(ev.successRate).toBeGreaterThan(
        evaluate(fresh({ ...c, algorithm: "Random" })).summary.successRate,
      );
      expect(ev.completionSteps).toBeGreaterThan(0);
    }
}, 20000);
