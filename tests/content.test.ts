import { it, expect } from "vitest";
import {
  courses,
  topics,
  topic,
  lessons,
  blank,
  schema,
  mastery,
  schedule,
  matches,
  labs,
} from "../lib/model";
import katex from "katex";
it("checks the full DAG", () => {
  expect(courses.length).toBe(18);
  const done = new Set<string>();
  function visit(id: string, path: string[]) {
    if (done.has(id)) return;
    expect(path).not.toContain(id);
    topic(id).requires.forEach((r) => visit(r, [...path, id]));
    done.add(id);
  }
  topics.forEach((n) => visit(n.id, []));
  expect(done.size).toBe(412);
});
it("validates lessons and all 576 variants against independent targets", () => {
  expect(new Set(lessons.map((l) => l.id)).size).toBe(36);
  for (let n = 2; n <= 9; n++) {
    const a = [
      -4 * n,
      n + 3,
      n,
      2,
      n,
      n,
      (2 * n) ** 2,
      1 + n * 3,
      2 * n,
      3 * n,
      n + n,
      (n + 1) ** 2 - n * n,
      -2 * n,
      8 * n + 4,
      3 * n,
      n * n * 0.5,
      Math.hypot(3 * n, 4 * n),
      n ** 2 + (2 * n) ** 2,
      n * 3 - 2,
      -n * 2,
      2 * n + 3,
      3 * n,
      n,
      n ** 2,
      (10 - n) / 10,
      (n + 4) / 20,
      n * 0.1,
      n * 0.1,
      n * 0.1,
      n * 0.1,
      n * 0.5,
      (n - 6) / 4,
      n + 1,
      n + 1,
      n,
      n * 0.5,
      n ** 2 + 2,
      n,
      20 + n * 2,
      n * 4,
      n * 2 + 3,
      n,
      n,
      n - 6,
      n - 10,
      2 * n ** 2,
      (10 - n) / 10,
      (10 - n) * 2,
      n * 0.05,
      n ** 2 * 0.5,
      200 - 10 * n,
      300 - n * 20,
      n / 10 - 0.1,
      n + 2,
      n * 0.1,
      n * 0.05,
      n * 3 - 1,
      6 - n * 2,
      0,
      n,
      (2 * n - 1) * 3,
      n * 3 + 3,
      n * 2,
      -n,
      (10 - n) / 10,
      n * 0.05,
      1 + n * 0.5,
      n * 0.25,
      n * 0.5 - 1,
      n * 2,
      n * 0.5,
      1 + n * 0.5,
    ];
    for (const l of lessons) {
      expect(topic(l.id)).toBeTruthy();
      expect(!l.lab || l.lab in labs).toBe(true);
      katex.renderToString(l.equation);
      expect(l.intuition.length + l.reasoning.length).toBeGreaterThan(200);
      for (const [q, value, h, s] of [l.practice(n), l.test(n)]) {
        expect(value).toBeCloseTo(a.shift()!);
        expect(q && h && s).toBeTruthy();
      }
    }
    expect(a.length).toBe(0);
  }
});
it("checks import, grading and progress boundaries", () => {
  expect(schema.safeParse(blank).success).toBe(true);
  expect(schema.safeParse({ ...blank, current: "999" }).success).toBe(false);
  expect(mastery({ ...blank, done: ["6.1"] }, "6.1")).toBe(0);
  expect(schedule(2, 2)).toBe(5);
  expect(matches("3/6", 0.5)).toBe(true);
  expect(matches("", 0) || matches("1/0", 1)).toBe(false);
});
import { equivalent } from "../lib/polynomial";
it("checks polynomial identities without executing input", () => {
  for (let i = 2; i <= 9; i++)
    expect(equivalent(`2*${i}*(${i}x+1)`, [2 * i, 2 * i * i])).toBe(true);
  expect(equivalent("(x+1)^2-x^2", [1, 2])).toBe(true);
  for (const text of ["x^999999", "alert(1)", "1/x", "x+1", "()", "NaN", ""])
    expect(equivalent(text, [0])).toBe(false);
});
import { papers } from "../content/reading";
import { projects } from "../content/projects";
import { challenges } from "../content/challenges";
import { recommendation } from "../lib/model";
it("validates supplemental material and publishes no orphan resources", () => {
  expect(papers.length).toBe(8);
  for (const p of papers) {
    expect(new URL(p.url).protocol).toBe("https:");
    expect(topic(p.requires)).toBeDefined();
    expect(Object.values(p).every((x) => x.length > 0)).toBe(true);
  }
  for (const p of projects) {
    expect(topic(p.id)).toBeDefined();
    expect(p.tests).toContain("assert");
    expect(p.steps.length).toBeGreaterThan(1);
  }
  for (let n = 2; n <= 9; n++)
    for (const c of challenges(n)) {
      expect(topic(c.id)).toBeDefined();
      expect(c.hints).toHaveLength(2);
      if (c.fields && c.values)
        expect(c.fields.length).toEqual(c.values.length);
      if (c.coefficients)
        expect(equivalent(`2*${n}*(${n}x+1)`, c.coefficients)).toBe(true);
    }
});
it("separates mastery from completion and adds delayed recall credit", () => {
  const id = "6.1";
  const user = {
    ...blank,
    attempts: [false, true].map((test) => ({
      id,
      first: true,
      test,
      hints: 0,
      ok: true,
      at: 0,
      q: "q",
      answer: "a",
      solution: "s",
    })),
  };
  expect(mastery(user, id)).toBe(80);
  expect(recommendation(user)).not.toBe(id);
  expect(
    mastery(
      { ...user, reviews: [{ key: id, rating: 2, at: 1, delayed: true }] },
      id,
    ),
  ).toBe(100);
});
