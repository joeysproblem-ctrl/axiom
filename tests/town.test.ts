import { expect, test } from "vitest";
import { move, near, stops, hearts, bounds } from "../app/portfolio/places";
import { parseLog } from "../app/portfolio/journal";
test("Accelerating, braking and reversing on the main boulevard", () => {
  const v = { x: 0, z: 19, angle: 0, steer: 0, speed: 0 };
  for (const key of ["gas", "brake", "reverse"]) {
    for (let i = 0; i < 120; i++) move(v, new Set([key]), 1 / 120);
    if (key === "gas") expect(v.z).toBeLessThan(14);
    if (key === "brake") expect(v.speed).toBe(0);
    if (key === "reverse") expect(v.speed).toBeLessThan(0);
  }
  for (let i = 0; i < 1600; i++) move(v, new Set(["reverse"]), 1 / 120);
  expect(v.z).toBe(bounds.z);
});
test("Every landing spot can open its venue, and all heart positions are reachable", () => {
  for (const s of stops) expect(near(s.park[0], s.park[1])).toBe(s.id);
  for (const [x, z] of hearts) {
    const v = { x, z, angle: 0, steer: 0, speed: 0 };
    move(v, new Set(), 1 / 120);
    expect(v.x).toBe(x);
    expect(v.z).toBe(z);
  }
});
test("Invalid personal logs fail closed instead of being replaced with demo data", () => {
  expect(parseLog("[]")).toEqual([]);
  expect(() => parseLog('[{"exercise":"push ups"}]')).toThrow();
});
import { readyRace, stroke, advance } from "../app/portfolio/race";
test("A steady swimmer beats the boss and a slow swimmer loses", () => {
  const start = { ...readyRace(), phase: "count" as const };
  expect(stroke(start, 1300).strokes).toBe(0);
  let fast = advance(start, 3000);
  for (let i = 0; i < 20; i++) fast = stroke(fast, 3080 + i * 500);
  expect(fast.phase).toBe("finished");
  expect(fast.joey).toBe(1);
  expect(fast.alex).toBeLessThan(1);
  const late = stroke(start, 13810);
  expect(late.phase).toBe("finished");
  expect(late.alex).toBe(1);
  expect(late.joey).toBe(0);
});
