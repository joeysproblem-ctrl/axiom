import { groupFor, type RecordLift } from "./profile";
import { length, maxLoad, ratio, sum, weight, type Unit } from "./math";
import type { Lift, Swim, Entry } from "./storage";
export const day = (s: string) => Date.parse(s + "T00:00:00Z") / 86400000;
export const iso = (d: number) =>
  new Date(d * 86400000).toISOString().slice(0, 10);
export const monday = (s: string) =>
  iso(day(s) - ((((day(s) + 3) % 7) + 7) % 7));
export function aggregate<T>(
  rows: T[],
  key: (r: T) => string,
  value: (r: T) => number,
) {
  const totals = new Map<string, number>();
  for (const r of rows) {
    const k = key(r);
    totals.set(k, (totals.get(k) ?? 0) + value(r));
  }
  return [...totals].sort(([a], [b]) => a.localeCompare(b));
}
export const volume = (r: Lift, u: Unit) =>
  weight(r.load, r.unit, u) * r.reps * r.sets;
export function daily(rows: Lift[], u: Unit) {
  const sessions = new Map<string, Lift[]>();
  for (const r of rows) {
    if (!sessions.has(r.date)) sessions.set(r.date, []);
    sessions.get(r.date)!.push(r);
  }
  return [...sessions]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, sets]) => {
      const amounts = sets.map((r) => weight(r.load, r.unit, u)),
        estimates = sets.map((r, i) => maxLoad(amounts[i], r.reps));
      const best = (xs: number[]) =>
        xs.some(Number.isFinite)
          ? Math.max(...xs.filter(Number.isFinite))
          : NaN;
      return {
        date,
        load: best(amounts),
        estimate: best(estimates),
        relative: best(
          sets.map((r, i) =>
            ratio(amounts[i], r.body && weight(r.body, r.unit, u)),
          ),
        ),
        volume: sum(sets.map((r) => volume(r, u))),
        sets: sum(sets.map((r) => r.sets)),
        reps: sum(sets.map((r) => r.sets * r.reps)),
      };
    });
}
export function distribution(rows: Lift[]) {
  return aggregate(
    rows,
    (r) => r.group ?? groupFor(r.exercise),
    (r) => r.sets,
  );
}
export function prs(rows: Lift[], u: Unit) {
  const peak = new Map<string, number>();
  return [...rows]
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        weight(b.load, b.unit, u) - weight(a.load, a.unit, u),
    )
    .filter((r) => {
      const k = r.exercise.toLowerCase() + "#" + r.reps,
        w = weight(r.load, r.unit, u);
      if (w <= (peak.get(k) ?? 0) + 1e-8) return false;
      peak.set(k, w);
      return true;
    });
}
export function singles(records: Pick<RecordLift, "name" | "reps" | "load">[]) {
  const best = (name: string) =>
    Math.max(
      0,
      ...records
        .filter((r) => r.name.toLowerCase() === name && r.reps === 1)
        .map((r) => r.load),
    );
  const bench = best("bench press"),
    squat = best("squat"),
    deadlift = best("deadlift");
  return {
    bench,
    squat,
    deadlift,
    total: bench && squat && deadlift ? bench + squat + deadlift : undefined,
  };
}
export const uninterrupted = (r: Swim) => r.continuous ?? 0;
export function awards(
  records: Parameters<typeof singles>[0],
  swims: Swim[] = [],
  statistician = false,
) {
  const { bench, squat, deadlift, total } = singles(records);
  const mile = swims.filter(
    (r) => length(uninterrupted(r), r.unit, "yd") >= 1760 - 1e-8,
  );
  return [
    {
      name: "Three Plate Bench",
      rule: "315 lb bench single",
      earned: bench >= 315 - 1e-8,
    },
    {
      name: "Four Plate Squat",
      rule: "405 lb squat single",
      earned: squat >= 405 - 1e-8,
    },
    {
      name: "Five Plate Deadlift",
      rule: "495 lb deadlift single",
      earned: deadlift >= 495 - 1e-8,
    },
    {
      name: "Thousand Pound Club",
      rule: "1,000 lb across the three singles",
      earned: (total ?? 0) >= 1000 - 1e-8,
    },
    {
      name: "1,300 Pound Club",
      rule: "1,300 lb across the three singles",
      earned: (total ?? 0) >= 1300 - 1e-8,
    },
    {
      name: "The Statistician",
      rule: "Log eligible sets on six dates for one lift over at least 14 days",
      earned: statistician,
    },
    {
      name: "Mile Swimmer",
      rule: "Record 1,760 yd without stopping",
      earned: mile.length > 0,
    },
    {
      name: "Sub-35 Club",
      rule: "Record a continuous mile within a session under 35 minutes",
      earned: mile.some((r) => r.seconds < 2100),
    },
  ];
}
export function privateAwards(entries: Entry[]) {
  const lifts = entries.filter((r) => r.kind === "lift");
  const series = new Map<string, Set<string>>();
  for (const r of lifts)
    if (Number.isFinite(maxLoad(r.load, r.reps))) {
      const k = r.exercise.toLowerCase();
      if (!series.has(k)) series.set(k, new Set());
      series.get(k)!.add(r.date);
    }
  const stats = [...series.values()].some((dates) => {
    const xs = [...dates].map(day);
    return xs.length >= 6 && Math.max(...xs) - Math.min(...xs) >= 14;
  });
  return awards(
    lifts.map((r) => ({
      name: r.exercise,
      reps: r.reps,
      load: weight(r.load, r.unit, "lb"),
    })),
    entries.filter((r) => r.kind === "swim"),
    stats,
  );
}
