import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Results } from "../app/portfolio/cartwheel/Results";
import { test, expect } from "vitest";
import {
  stops,
  byId,
  hearts,
  move,
  spawn,
  near,
} from "../app/portfolio/places";
import { entrance, routeTo } from "../app/portfolio/drive/navigation";
import {
  controller,
  study,
  reference,
  readStudy,
  initialSeed,
  aggregate,
} from "../app/portfolio/cartwheel/data";
import {
  simulate,
  standard,
  endpoints,
  globalPoint,
  ticks,
  version,
  components,
} from "../app/portfolio/cartwheel/environment";
import {
  trainer,
  evaluate,
  generations,
  validModel,
  untrained,
  heuristic,
  testCount,
  testStart,
} from "../app/portfolio/cartwheel/learning";

test("The new pier has a drivable, distinct parking spot and solid facade", () => {
  const pier = byId("cartwheel"),
    [x, z] = pier.park;
  expect(stops.map((s) => s.id)).toEqual([
    "gym",
    "arcade",
    "axiom",
    "battle",
    "joey",
    "pool",
    "bowling",
    "intelligence",
    "cartwheel",
  ]);
  expect(routeTo(spawn, pier, pier.id)).toMatchObject({
    id: "cartwheel",
    end: { x, z },
  });
  expect(near(x, z)).toBe(pier.id);
  expect(entrance({ x, z })).toBe(pier.id);
  const v = { x: 32, z, angle: 0, speed: 0, steer: 0 };
  move(v, new Set(), 0);
  expect(v.x).toBeCloseTo(pier.x - 6.2);
  for (const [x, z] of hearts) expect(entrance({ x, z })).toBeUndefined();
});
test("Matched trials are deterministic and changes to reward alone cannot move a limb", () => {
  const run = simulate("random", standard, 555);
  expect(simulate("random", standard, 555)).toEqual(run);
  expect(simulate("random", standard, 556).frames).not.toEqual(run.frames);
  const cfg = { ...standard, landing: 0, symmetry: 0 },
    m = reference!.model.policy;
  const normal = simulate(m, standard, initialSeed),
    removed = simulate(m, cfg, initialSeed);
  expect(removed.frames).toEqual(normal.frames);
  expect(normal.reward - removed.reward).toBeCloseTo(
    normal.terms.landing + normal.terms.symmetry,
  );
  expect(components.reduce((s, k) => s + normal.terms[k], 0)).toBeCloseTo(
    normal.reward,
  );
  expect(
    simulate(m, { ...standard, gravity: 3 }, initialSeed).frames,
  ).not.toEqual(normal.frames);
  expect(simulate(m, { ...standard, noise: false }, 412).frames).toEqual(
    simulate(m, { ...standard, noise: false }, 47).frames,
  );
});
test("A measured landing needs rotation, sequential support, inverted split and settling", () => {
  const run = simulate(reference!.model.policy, standard, initialSeed);
  expect(run.success).toBe(true);
  expect(run.sequence).toBe(3);
  expect(run.split).toBeGreaterThanOrEqual(85);
  expect(run.frames).toHaveLength(ticks + 1);
  expect(run.rotation).toBeGreaterThanOrEqual(350);
  expect(
    run.frames
      .slice(-3)
      .every((f) => Math.abs(f.angle - 360) <= 13 && Math.abs(f.speed) < 0.88),
  ).toBe(true);
  let sequence = 0;
  for (const f of run.frames) {
    const y = endpoints(f.arm, f.left, f.right).map((p) => globalPoint(f, p).y);
    expect(Math.min(...y)).toBeCloseTo(0.1, 8);
    expect(f.contacts & (1 << f.support)).toBeTruthy();
    if (sequence < 3 && f.support === sequence && f.angle > 60) sequence++;
  }
  expect(sequence).toBe(3);
  expect(simulate(untrained, standard, initialSeed).success).toBe(false);
  const short = simulate("random", standard, testStart);
  expect(short.frames.length).toBeLessThanOrEqual(ticks + 1);
});
test("Missing studies never substitute a fabricated trained policy", () => {
  for (const v of [
    null,
    {},
    { version, experiments: [] },
    { ...study, version: "unknown" },
    { ...study, baselines: {} },
  ])
    expect(readStudy(v)).toBeUndefined();
  expect(controller("custom")).toBeUndefined();
  expect(controller("recorded")).toBeUndefined();
  expect(controller("random")).toBe("random");
  expect(controller("baseline")).toEqual(heuristic);
  expect(controller("early")).toEqual(reference!.early);
  expect(controller("trained")).toEqual(reference!.model.policy);
});
test("Checkpoints survive JSON with strict action bounds, dimensions, seed and trace validation", () => {
  const model = reference!.model;
  const saved = JSON.parse(JSON.stringify(model));
  expect(validModel(saved)).toBe(true);
  expect(controller("custom", saved)).toEqual(model.policy);
  for (const patch of [
    { version: "v2" },
    { seed: -1 },
    { policy: [1] },
    { policy: model.policy.map(() => 999) },
    { trace: [{}] },
    { config: {} },
  ])
    expect(validModel({ ...model, ...patch })).toBe(false);
});
test("The training recipe reproduces the shipped checkpoint and outperforms its initialization", () => {
  const ref = reference!,
    run = trainer(standard, ref.model.seed);
  expect(run.initial.policy).toEqual(untrained);
  const first = run.step();
  expect(first.policy).toEqual(ref.early);
  expect(first.trace).toHaveLength(2);
  let final = first;
  for (let g = 1; g < generations; g++) final = run.step();
  expect(final.policy).toEqual(ref.model.policy);
  expect(final.trace).toEqual(ref.model.trace);
  expect(() => run.step()).toThrow();
  expect(evaluate(first.policy, standard).success).toBeLessThan(
    evaluate(final.policy, standard).success,
  );
});
test("Every shipped ablation and baseline score is recomputable from parameters", () => {
  const report = study!;
  expect(report.testStart).toBe(testStart);
  expect(report.testCount).toBe(testCount);
  for (const condition of report.experiments)
    for (const r of condition.runs) {
      expect(evaluate(r.model.policy, standard)).toEqual(r.metrics);
      expect(Object.values(r.metrics.failures).reduce((x, y) => x + y, 0)).toBe(
        testCount,
      );
    }
  const avg = aggregate(report.experiments[0].runs, "success");
  expect(avg.mean).toBeGreaterThan(report.baselines.random.success);
  expect(avg.sd).toBeGreaterThan(0);
  for (const k of ["baseline", "random", "untrained", "early"] as const)
    expect(evaluate(controller(k)!, standard)).toEqual(report.baselines[k]);
});

test("An empty results wall renders an honest fallback with no chart values", () => {
  const html = renderToStaticMarkup(
    createElement(Results, { watch: () => {}, best: () => {}, data: null }),
  );
  expect(html).toContain("Awaiting experiment data");
  expect(html).not.toContain("<svg");
});
