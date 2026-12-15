export const stations = [
  { id: "trophy", label: "Trophy case", x: -9, y: 4.06, z: -2.3 },
  { id: "squat", label: "Squat rack", x: -5.7, y: 4.0, z: -1.7 },
  { id: "stair", label: "StairMaster", x: 2.85, y: 3.38, z: -1.64 },
  { id: "swim", label: "Defeat Alex", x: 6.34, y: 5.45, z: -4.6 },
  { id: "locker", label: "Locker", x: 9.1, y: 4.04, z: -2.1 },
  { id: "bench", label: "Bench press", x: -4.65, y: 2.26, z: 2.4 },
  { id: "curl", label: "Dumbbells", x: -0.96, y: 1.79, z: 1.78 },
  { id: "science", label: "Science lab", x: 5.1, y: 2.55, z: 2.44 },
  { id: "journal", label: "Notebook", x: 1.61, y: 0.86, z: 3.7 },
] as const;
export type Station = (typeof stations)[number]["id"];
export const sections = {
  floor: "Gym floor",
  strength: "Joey’s wall",
  calculator: "1RM calculator",
  lab: "Science lab",
  swim: "Defeat Alex",
  cardio: "Cardio",
  trophy: "Trophy case",
  locker: "Locker",
  journal: "Device log",
  analytics: "My trends",
  research: "My analysis",
  training: "My swims",
  aerobic: "My cardio",
  earned: "My awards",
  closet: "My sweaters",
};
export type Section = keyof typeof sections;
export type Go = (id: Section, exercise?: string) => void;
export const privateSections: Section[] = [
  "journal",
  "analytics",
  "research",
  "training",
  "aerobic",
  "earned",
  "closet",
];
// Same projection as the 2:1 camera in room.ts, including the still-image fallback.
export function anchor({ x, y, z }: (typeof stations)[number]) {
  const a = Math.atan2(4.25, 16),
    d = (16 - z) * Math.cos(a) - (y - 6.8) * Math.sin(a);
  const scale = 50 / (d * Math.tan(Math.PI / 10));
  return {
    left: 50 + (x * scale) / 2 + "%",
    top: 50 - ((y - 6.8) * Math.cos(a) + (16 - z) * Math.sin(a)) * scale + "%",
  };
}
