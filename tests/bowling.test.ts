import { expect, test } from "vitest";
import {
  applyRoll,
  startGame,
  hannah,
  deliver,
  rack,
  opening,
  total,
  scores,
  marks,
  frameDone,
  isSplit,
  pathX,
} from "../app/portfolio/bowling";
import {
  standings,
  cries,
  swimResult,
  record,
  history,
  type Result,
} from "../app/portfolio/rivalry";

test("300, 150, open frames and unearned bonuses", () => {
  expect(total([...Array(9).fill([10]), [10, 10, 10]])).toBe(300);
  expect(total([...Array(9).fill([5, 5]), [5, 5, 5]])).toBe(150);
  expect(total(Array(10).fill([9, 0]))).toBe(90);
  expect(scores([[10], [10], [6]])).toEqual([26, null, null]);
  expect(scores([[10], [4, 6], [7, 0]])).toEqual([20, 37, 44]);
  expect(scores([[1, 9]])).toEqual([null]);
  expect(marks([10, 0, 10])).toEqual(["X", "–", "/"]);
  expect(marks([0, 10, 10])).toEqual(["–", "/", "X"]);
});
test("Tenth frame racks and bonus rolls, solo and alternating", () => {
  const roll = (g: ReturnType<typeof startGame>, n: number) =>
    applyRoll(g, { n, left: g.standing.slice(n) });
  let g = startGame("standard", "a");
  g = roll(g, 10);
  expect(g.player).toBe(1);
  g = roll(g, 4);
  expect(g.player).toBe(1);
  expect(g.standing).toHaveLength(6);
  g = roll(g, 6);
  expect([g.frame, g.player]).toEqual([1, 0]);
  const t = { ...startGame("practice", "t"), frame: 9 };
  const bonus = roll(roll(t, 10), 7);
  expect(bonus.standing).toHaveLength(3);
  expect(bonus.done).toBe(false);
  expect(roll(bonus, 3).done).toBe(true);
  expect(roll(roll(t, 10), 10).standing).toHaveLength(10);
  expect(roll(roll(t, 8), 2).standing).toHaveLength(10);
  expect(frameDone([6, 3], 9)).toBe(true);
  expect(frameDone([7, 3], 9)).toBe(false);
});
test("Gutters, splits, hook and pocket hits", () => {
  expect(deliver(rack, { ...opening, aim: 100 }).n).toBe(0);
  expect(deliver(rack, { ...opening, aim: 8 }).n).toBe(10);
  expect(deliver([6, 9], opening).n).toBe(0);
  expect(isSplit([6, 9])).toBe(true);
  expect(isSplit([0, 6, 9])).toBe(false);
  expect(pathX({ ...opening, hook: 50 }, 1)).toBeGreaterThan(0);
});
test("Seeded games keep Hannah tough and Expert ahead", () => {
  let seed = 42;
  const rng = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const average = (expert: boolean) => {
    let sum = 0;
    for (let j = 0; j < 60; j++) {
      let g = startGame("practice", "cpu");
      while (!g.done) g = applyRoll(g, hannah(g.standing, expert, rng));
      sum += total(g.cards[0]);
    }
    return sum / 60;
  };
  const standard = average(false);
  expect(standard).toBeGreaterThanOrEqual(165);
  expect(standard).toBeLessThanOrEqual(185);
  expect(average(true)).toBeGreaterThan(standard + 15);
}, 15000);
test("Club counts each result once, keeps a losing PB, unlocks trophies and Alex’s tears", () => {
  const h: Result = {
    id: "h",
    rival: "hannah",
    mode: "expert",
    outcome: "win",
    score: 211,
    at: 1,
  };
  const a = swimResult("a", true, 7.9);
  expect(cries(a)).toBe(true);
  expect(cries(h)).toBe(false);
  expect(cries(swimResult("b", false, 10.8))).toBe(false);
  expect(standings([h, h]).grand).toBe(false);
  const data = standings([
    a,
    h,
    h,
    { ...h, id: "i", at: 2 },
    { ...h, id: "j", at: 3, outcome: "loss", score: 219 },
  ]);
  expect(data.grand).toBe(true);
  expect(data.stats[0]).toMatchObject({
    wins: 2,
    played: 3,
    best: 219,
    streak: 0,
    longest: 2,
    losses: 1,
    championships: 2,
    prize: { trophy: "Hannah’s Nightmare" },
  });
  expect(data.stats[1]).toMatchObject({ best: 7.9, championships: 1 });
  expect(record(h)).toBe(true);
  expect(record(h)).toBe(false);
  expect(history().filter((r) => r.id === "h")).toHaveLength(1);
});
