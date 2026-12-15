import { describe, expect, test } from "vitest";
import { localKey, parseLog } from "../app/portfolio/journal";
import {
  awards,
  daily,
  privateAwards,
  singles,
  volume,
  prs,
  monday,
  aggregate,
  distribution,
} from "../app/portfolio/gym/analytics";
import {
  maxLoad,
  weight,
  ratio,
  length,
  pace,
  clock,
  sd,
  correlation,
  regression,
  rolling,
  student95,
} from "../app/portfolio/gym/math";
import { owner, publicProfile, joey } from "../app/portfolio/gym/profile";
import {
  persist,
  readJournal,
  encodeJournal,
  decodeJournal,
  merge,
  validate,
  enduranceKey,
  type Lift,
  type Swim,
  type Cardio,
} from "../app/portfolio/gym/storage";

const base = {
  id: "set-1",
  date: "2025-01-01",
  exercise: "Bench press",
  sets: 3,
  reps: 5,
  load: 225,
  unit: "lb" as const,
  note: "",
};
const set: Lift = { ...base, kind: "lift", body: 180 };
const swim: Swim = {
  kind: "swim",
  id: "swim-1",
  exercise: "Backstroke",
  date: base.date,
  note: "",
  distance: 1609.344,
  continuous: 1609.344,
  unit: "m",
  seconds: 2100,
  rest: 0,
};
const cardio: Cardio = {
  kind: "cardio",
  id: "stairs-1",
  exercise: "StairMaster",
  date: base.date,
  note: "",
  unit: "km",
  seconds: 1800,
  intensity: "7",
  floors: 0,
  bpm: 133,
};
function memory() {
  const data = new Map([
    [localKey, JSON.stringify([base])],
    ["unrelated", "progress"],
  ]);
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  };
}
describe("strength and endurance", () => {
  test("sums three measured singles, never rep predictions", () => {
    expect(singles(joey.lifts)).toEqual({
      bench: 335,
      squat: 485,
      deadlift: 505,
      total: 1325,
    });
    expect(
      singles(joey.lifts.map((l) => ({ ...l, reps: 5 }))).total,
    ).toBeUndefined();
    expect(awards(joey.lifts).filter((a) => a.earned)).toHaveLength(5);
    expect(privateAwards([]).filter((a) => a.earned)).toHaveLength(0);
  });
  test("visibility flags also hide derived values", () => {
    const p = publicProfile({
      ...owner,
      bodyweight: { value: 198, visible: false },
      lifts: owner.lifts.map((l) => ({ ...l, visible: l.name !== "Squat" })),
      goal: { ...owner.goal, visible: false },
    });
    expect(p.body).toBeUndefined();
    expect(p.goal).toBeUndefined();
    expect(singles(p.lifts).total).toBeUndefined();
    expect(
      awards(p.lifts)
        .filter((b) => b.earned)
        .map((b) => b.name),
    ).toEqual(["Three Plate Bench", "Five Plate Deadlift"]);
  });
  test("converts SI units, preserves measured singles and rejects extrapolation", () => {
    expect(weight(1, "lb", "kg")).toBe(0.45359237);
    expect(weight(0.45359237, "kg", "lb")).toBeCloseTo(1, 10);
    expect(maxLoad(225, 5)).toBeCloseTo(262.5);
    expect(maxLoad(225, 5, "Brzycki")).toBeCloseTo(253.125);
    for (const f of ["Epley", "Brzycki"] as const) {
      expect(maxLoad(335, 1, f)).toBe(335);
      for (const r of [0, 1.5, 13, 37]) expect(maxLoad(335, r, f)).toBeNaN();
    }
    expect(ratio(335, 198)).toBeCloseTo(1.69192);
    expect(ratio(335, 0)).toBeNaN();
    expect(ratio(335)).toBeNaN();
  });
  test("groups metric and imperial loads into training days, ISO weeks and rep PRs", () => {
    const second: Lift = {
      ...set,
      id: "2",
      unit: "kg",
      load: 100,
      sets: 2,
      reps: 2,
      body: 80,
    };
    const third = { ...set, id: "3", date: "2025-01-05", load: 230 };
    const rows = [third, second, set];
    expect(daily(rows, "lb")[0]).toMatchObject({
      date: set.date,
      sets: 5,
      reps: 19,
      load: 225,
      relative: 1.25,
    });
    expect(daily(rows, "lb")[0].estimate).toBeCloseTo(262.5);
    expect(volume(set, "kg")).toBeCloseTo(3375 * 0.45359237);
    expect(
      aggregate(
        rows,
        (r) => monday(r.date),
        (r) => volume(r, "kg"),
      ),
    ).toEqual([
      ["2024-12-30", expect.closeTo(400 + (3375 + 3450) * 0.45359237)],
    ]);
    expect(distribution(rows)).toEqual([["Chest", 8]]);
    expect(
      prs([...rows, { ...third, load: 227 }], "lb").map((r) => r.load),
    ).toEqual([225, 100, 230]);
  });
  test("uses a statute mile, with target splits at exactly 35 minutes", () => {
    expect(length(1760, "yd", "m")).toBeCloseTo(1609.344, 8);
    expect(length(1609.344, "m", "yd")).toBeCloseTo(1760, 8);
    expect([25, 50, 100].map((v) => clock(pace(2100, 1760, v)))).toEqual([
      "0:29.83",
      "0:59.66",
      "1:59.32",
    ]);
    expect(pace(2100, 0, 25)).toBeNaN();
  });
  test("swim badges require measured uninterrupted distance and strictly under 35 minutes", () => {
    const earned = (r: Swim) =>
      privateAwards([r])
        .filter((a) => a.earned)
        .map((a) => a.name);
    expect(earned({ ...swim, continuous: undefined })).toEqual([]);
    expect(earned({ ...swim, continuous: 1600, seconds: 1800 })).toEqual([]);
    expect(earned(swim)).toEqual(["Mile Swimmer"]);
    expect(earned({ ...swim, seconds: 2099.99 })).toEqual([
      "Mile Swimmer",
      "Sub-35 Club",
    ]);
  });
  test("local records use the right unit, date count and eligibility", () => {
    const lift = { ...set, load: 145, unit: "kg" as const };
    expect(privateAwards([lift])[0].earned).toBe(false);
    expect(privateAwards([{ ...lift, reps: 1 }])[0].earned).toBe(true);
    const dates = [1, 4, 6, 9, 12, 15].map((d) => ({
      ...set,
      date: "2025-01-" + String(d).padStart(2, "0"),
    }));
    expect(privateAwards(dates)[5].earned).toBe(true);
    expect(privateAwards([...dates.slice(1), dates[1]])[5].earned).toBe(false);
    expect(privateAwards(dates.map((v) => ({ ...v, load: 0 })))[5].earned).toBe(
      false,
    );
  });
});
const points = (ys: number[], gap = 4) =>
  ys.map((y, i) => ({ x: i * gap, y, label: String(i) }));
describe("sports science", () => {
  test("sample statistics and complete windows", () => {
    expect(sd([1, 2, 3])).toBe(1);
    expect(rolling([1, 2, 3, 4], 3)).toEqual([NaN, NaN, 2, 3]);
    expect(correlation([1, 2, 3], [8, 6, 4])).toBeCloseTo(-1);
    expect(correlation([1, 1, 1], [2, 3, 4])).toBeNaN();
  });
  test("OLS, residuals and R² with known values", () => {
    const fit = regression(points([1, 3, 2], 1))!;
    expect(fit.slope).toBeCloseTo(0.5);
    expect(fit.intercept).toBeCloseTo(1.5);
    expect(fit.r2).toBeCloseTo(0.25);
    expect(fit.residuals.map((r) => r.y)).toEqual([-0.5, 1, -0.5]);
    expect(fit.sigma).toBeCloseTo(Math.sqrt(1.5));
  });
  test("mean and new-observation bounds use Student t with n−2 degrees of freedom", () => {
    expect(student95(1)).toBeCloseTo(12.7062, 4);
    expect(student95(4)).toBeCloseTo(2.776445, 5);
    expect(student95(30)).toBeCloseTo(2.04227, 5);
    const fit = regression(points([101, 101, 104, 106, 107, 111]))!;
    const p = fit.forecast(24)!;
    expect(p.center).toBeCloseTo(112);
    const h = 1 / 6 + 14 ** 2 / 280;
    expect(p.confidence![1] - p.center).toBeCloseTo(2.776445 * Math.sqrt(h), 5);
    expect(p.prediction![0]).toBeCloseTo(
      p.center - 2.776445 * Math.sqrt(1 + h),
      5,
    );
  });
  test("insufficient samples, constant observations and remote forecasts", () => {
    expect(regression(points([10, 20]))).toBeUndefined();
    expect(regression(points([10, 20, 30], 0))).toBeUndefined();
    expect(regression(points([1, 1, 1]))!.r2).toBeNaN();
    expect(regression(points([1, 2, 3, 4, 5]))!.forecast(18)).toBeUndefined();
    expect(
      regression(points([1, 2, 3, 4, 5, 6], 1))!.forecast(6),
    ).toBeUndefined();
    const fit = regression(points([1, 2, 3, 4, 5, 6]))!;
    expect(fit.forecast(31)).toBeUndefined();
    expect(fit.forecast(25)?.prediction).toBeUndefined();
  });
});
describe("private journal", () => {
  test("old logs remain readable and private, and endurance data uses its own key", () => {
    const store = memory(),
      before = store.getItem(localKey);
    const log = readJournal(store);
    expect(log.rows).toEqual([{ ...base, kind: "lift" }]);
    const saved = persist(log, [swim, cardio, ...log.rows], store);
    expect(store.getItem(localKey)).toBe(before);
    expect(JSON.parse(store.getItem(enduranceKey)!)).toEqual([swim, cardio]);
    persist(saved, [set, swim, cardio], store);
    expect(parseLog(store.getItem(localKey)!)[0]).toMatchObject(base);
    expect(readJournal(store).rows).toEqual([set, swim, cardio]);
    expect(store.getItem("unrelated")).toBe("progress");
    expect(publicProfile().lifts).toHaveLength(6);
    expect(decodeJournal(before!, "json")).toEqual(log.rows);
  });
  test("conflicting tab writes and corrupt logs stay intact", () => {
    const store = memory(),
      old = readJournal(store);
    store.setItem(localKey, "{");
    expect(() => persist(old, [], store)).toThrow(/Another tab/);
    expect(() => readJournal(store)).toThrow();
    expect(store.getItem(localKey)).toBe("{");
  });
  test("a full store rolls back a two-key import", () => {
    const store = memory(),
      old = readJournal(store);
    expect(() =>
      persist(old, [set, swim], {
        ...store,
        setItem: (k, v) => {
          if (k === enduranceKey) throw Error("quota");
          store.setItem(k, v);
        },
      }),
    ).toThrow(/save/);
    expect(readJournal(store)).toEqual(old);
  });
  test.each(["csv", "json"] as const)(
    "%s roundtrip handles commas, quotes, line breaks and formula prefixes",
    (format) => {
      const rows = [
        { ...set, note: '=1,"hello"\r\nhi' },
        swim,
        { ...cardio, note: "'@literal" },
      ];
      const encoded = encodeJournal(rows, format);
      if (format === "csv") expect(encoded).toContain("'=1,");
      const decoded = decodeJournal(encoded, format);
      expect(decoded).toEqual(rows);
      expect(merge(rows, decoded)).toEqual(rows);
      expect(() => merge(rows, [{ ...swim, seconds: 2099 }])).toThrow(
        /conflict/,
      );
    },
  );
  test("invalid backups and inconsistent swims are rejected as a unit", () => {
    for (const item of [
      { ...swim, rest: 1 },
      { ...swim, continuous: 1900 },
      { ...swim, rest: 2200 },
      { ...set, date: "2023-02-29" },
      { ...set, reps: 0 },
      { ...set, unit: "m" },
      { ...cardio, bpm: -1 },
    ]) {
      expect(() =>
        decodeJournal(JSON.stringify({ version: 1, entries: [item] }), "json"),
      ).toThrow();
    }
    expect(() => decodeJournal('{"version":2,"entries":[]}', "json")).toThrow();
    expect(() =>
      decodeJournal(encodeJournal([set], "csv").slice(0, -1), "csv"),
    ).toThrow();
    expect(() => validate([set, set])).toThrow();
  });
});
