// Only these hand-picked highlights go into the build. No local log is read here.
export const highlights = {
  sample: true,
  currentGoal: "Build consistency and beat my own best sets.",
  split: ["Push", "Pull", "Legs", "Rest"],
  sessions: [3, 3, 2, 4, 3, 4, 3, 4],
  lifts: [
    {
      name: "Bench press",
      change: [115, 115, 125, 135, 135, 145, 145, 155],
      unit: "lb",
    },
    {
      name: "Squat",
      change: [145, 165, 165, 175, 185, 185, 195, 205],
      unit: "lb",
    },
    { name: "Pull-ups", change: [4, 5, 5, 6, 7, 7, 9, 10], unit: "reps" },
  ],
};
export const localKey = "jil.private-lifts.1";
export type Lift = {
  date: string;
  id: string;
  exercise: string;
  sets: number;
  reps: number;
  load: number;
  unit: "lb" | "kg";
  note: string;
};
export function parseLog(json: string): Lift[] {
  const values: unknown = JSON.parse(json);
  if (
    !Array.isArray(values) ||
    !values.every(
      (v) =>
        v &&
        typeof v.id === "string" &&
        typeof v.exercise === "string" &&
        typeof v.note === "string" &&
        typeof v.date === "string" &&
        Number.isFinite(v.load) &&
        Number.isInteger(v.sets) &&
        Number.isInteger(v.reps) &&
        ["lb", "kg"].includes(v.unit),
    )
  )
    throw new Error("Unreadable training log");
  return values;
}
