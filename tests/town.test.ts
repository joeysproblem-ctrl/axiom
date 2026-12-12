import { expect, test } from "vitest";
import {
  spawn,
  move,
  near,
  stops,
  hearts,
  bounds,
} from "../app/portfolio/places";
import { parseLog } from "../app/portfolio/journal";
import { readyRace, stroke, advance } from "../app/portfolio/race";
import { isLit } from "../app/portfolio/hanukkah";
import { entrance, routeTo, follow } from "../app/portfolio/drive/navigation";

test("The shamash stays lit as each night adds a light from right to left", () => {
  const positions = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const sequence = [8, 7, 6, 5, 3, 2, 1, 0];
  for (let night = 0; night <= 8; night++) {
    const lit = positions.filter((i) => isLit(i, night));
    expect(lit).toEqual([4, ...sequence.slice(0, night)].sort());
  }
});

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

test("Automatic entry zones leave the boulevard, spawn and hearts clear", () => {
  for (let z = -42; z <= 42; z += 0.25)
    expect(entrance({ x: 0, z })).toBeUndefined();
  for (const [x, z] of hearts) expect(entrance({ x, z })).toBeUndefined();
  for (const s of stops) {
    expect(entrance({ x: s.park[0], z: s.park[1] })).toBe(s.id);
    expect(entrance({ x: s.x, z: s.z })).toBe(s.id);
  }
});
test("A tap reaches every stop and heart without crossing a storefront", () => {
  const starts = [
    spawn,
    ...hearts.map(([x, z]) => ({ x, z })),
    ...stops.map(({ park: [x, z] }) => ({ x, z })),
  ];
  for (const start of starts) {
    for (const target of starts) {
      const car = { ...start, angle: 0, steer: 0, speed: 0 };
      const route = routeTo(car, target);
      expect(route.steps.length).toBeGreaterThan(0);
      const keys = new Set<string>();
      for (let i = 0; i < 1200 && route.steps.length; i++) {
        follow(car, route, 1 / 60);
        const probe = { ...car };
        move(probe, keys, 0);
        if (Math.hypot(probe.x - car.x, probe.z - car.z) > 1e-5)
          throw Error("Path crosses storefront");
      }
      expect(route.steps).toEqual([]);
      expect([car.x, car.z, car.speed]).toEqual([target.x, target.z, 0]);
    }
  }
});

import { solves, readLetters } from "../app/portfolio/room";
test("The inbox accepts equivalent answers and ignores corrupt or duplicate local progress", () => {
  expect(solves(0, " Infinite   Loop! ")).toBe(true);
  expect(solves(1, "Paper Crane")).toBe(true);
  expect(solves(2, "gravity")).toBe(true);
  expect(solves(1, "gravity")).toBe(false);
  expect(solves(3, "")).toBe(false);
  expect(readLetters("not json")).toEqual([]);
  expect(readLetters('["bed","desk","desk",null]')).toEqual([0, 2]);
});
