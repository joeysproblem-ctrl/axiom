// Only owner-approved facts belong here. Remove any secrets from a static build,
// even when a public display flag is off.
export const groups = [
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
  "Other",
] as const;
export type Group = (typeof groups)[number];
export type RecordLift = {
  name: string;
  load: number;
  reps: number;
  group: Group;
  visible: boolean;
  each?: boolean;
};
const lifts: RecordLift[] = [
  { name: "Bench press", load: 335, reps: 1, group: "Chest", visible: true },
  {
    name: "Incline bench press",
    load: 225,
    reps: 5,
    group: "Chest",
    visible: true,
  },
  { name: "Squat", load: 485, reps: 1, group: "Legs", visible: true },
  { name: "Deadlift", load: 505, reps: 1, group: "Back", visible: true },
  {
    name: "Overhead press",
    load: 185,
    reps: 8,
    group: "Shoulders",
    visible: true,
  },
  {
    name: "Dumbbell curls",
    load: 40,
    reps: 12,
    group: "Arms",
    visible: true,
    each: true,
  },
];
export const owner = {
  bodyweight: { value: 198, visible: true },
  experience: { value: 10, visible: true },
  frequency: { value: 6, visible: true },
  split: {
    value: ["Push", "Pull", "Legs", "Push", "Pull", "Legs", "Rest"],
    visible: true,
  },
  goal: { yards: 1760, seconds: 35 * 60, visible: true },
  stairs: { level: 7, minutes: 30, visible: true },
  lifts,
};
export function publicProfile(p = owner) {
  return {
    body: p.bodyweight.visible ? p.bodyweight.value : undefined,
    years: p.experience.visible ? p.experience.value : undefined,
    days: p.frequency.visible ? p.frequency.value : undefined,
    week: p.split.visible ? p.split.value : undefined,
    goal: p.goal.visible ? p.goal : undefined,
    stairs: p.stairs.visible ? p.stairs : undefined,
    lifts: p.lifts.filter((l) => l.visible),
  };
}
export const joey = publicProfile();
export function groupFor(name: string): Group {
  return (
    lifts.find((l) => l.name.toLowerCase() === name.toLowerCase())?.group ??
    "Other"
  );
}
export const posters = [
  "The Science of Winning.",
  "Progressive Overconfidence.",
  "World Domination Requires Adequate Recovery.",
  "Rest Day: A Necessary Inconvenience.",
  "Linear Algebra Builds Character.",
  "Operation: Defeat Alex.",
  "Second Place Is Technically Still a Podium.",
  "The Only Thing Stronger Than Joey Is His Confidence.",
];
