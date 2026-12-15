// Legacy lift arrays stay at this key. Extra measurements and backup validation live in gym/storage.ts.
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
