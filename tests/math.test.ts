import { it, expect } from "vitest";
import { binomial, fit, integral, step, world } from "../lib/math";
it("integrates, normalizes and recovers slope", () => {
  expect(integral(1000, 0.5)).toBeCloseTo(8 / 3, 5);
  expect(
    Array.from({ length: 21 }, (_, k) => binomial(20, 0.31, k)).reduce(
      (a, b) => a + b,
    ),
  ).toBeCloseTo(1);
  expect(
    fit([
      [0, 2],
      [1, 5],
      [2, 8],
      [3, 11],
      [4, 14],
      [5, 17],
    ])?.slope,
  ).toBe(3);
});
it("learns the optimal grid route with a fixed seed and does not bootstrap terminals", () => {
  let w = world();
  for (let i = 0; i < 6000; i++) w = step(w, 0.4, 0.9, 0.2, 1);
  expect(w.episodes).toBeGreaterThan(500);
  expect(Math.max(...w.q[0])).toBeCloseTo(
    0.9 ** 5 - (0.04 * (1 - 0.9 ** 5)) / 0.1,
    4,
  );
  w.q[15].fill(20);
  expect(step({ ...w, cell: 14 }, 1, 0.99, 0, 1).q[14][1]).toBe(1);
});
