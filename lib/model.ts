import { z } from "zod";
import courses from "../content/courses.json";
import { lessons } from "../content/lessons";
export { courses, lessons };
export const topics = courses.flatMap((c) =>
  c.chapters.flatMap((ch) => ch.topics.map((t) => ({ ...t, course: c.id }))),
);
export const topic = (id: string) => topics.find((t) => t.id === id)!;
export const course = (id: string) =>
  courses.find((c) => c.id === id.split(".")[0])!;
export const get = (id: string) => lessons.find((l) => l.id === id);
export const href = (id: string) => "/learn/" + id.replace(".", "/");
export const labs = {
  derivative: "Derivatives & tangent lines",
  riemann: "Riemann sums",
  matrix: "Matrix transformations",
  eigen: "Eigenvectors",
  probability: "Probability distributions",
  regression: "Linear regression",
  gradient: "Gradient descent",
  gridworld: "Q-learning in Gridworld",
};
export type Lab = keyof typeof labs;
const id = z.string().refine((s) => !!get(s));
const time = z.number().int().nonnegative().max(8640000000000000);
export const schema = z.object({
  version: z.literal(1),
  name: z.string().max(40),
  night: z.boolean(),
  goal: z.number().int().min(1).max(600),
  weekly: z.number().min(1).max(4200),
  aim: z.string(),
  current: z.union([id, z.literal("")]),
  done: z.array(id),
  saved: z.array(id),
  seconds: z.record(z.iso.date(), time),
  attempts: z.array(
    z.object({
      id,
      test: z.boolean(),
      ok: z.boolean(),
      first: z.boolean(),
      hints: z.number().int().min(0).max(2),
      at: time,
      q: z.string(),
      solution: z.string(),
      answer: z.string(),
    }),
  ),
  notes: z.array(
    z.object({
      key: z.string(),
      title: z.string(),
      body: z.string(),
      link: z.union([id, z.literal("")]),
    }),
  ),
  cards: z.array(
    z.object({
      key: z.string(),
      link: z.union([id, z.literal("")]),
      front: z.string(),
      back: z.string(),
      due: time,
      interval: z.number().nonnegative().max(3650),
    }),
  ),
  reviews: z.array(
    z.object({
      key: z.string(),
      at: time,
      rating: z.number().int().min(0).max(3),
      delayed: z.boolean(),
    }),
  ),
  code: z.record(z.string(), z.string()),
  projects: z.array(z.string()),
});
export type State = z.infer<typeof schema>;
export const blank: State = {
  version: 1,
  name: "",
  night: false,
  goal: 30,
  weekly: 150,
  aim: "Independent AI research",
  current: "",
  done: [],
  saved: [],
  seconds: {},
  attempts: [],
  cards: [],
  reviews: [],
  notes: [],
  code: {},
  projects: [],
};
export function day(d = new Date(), offset = 0) {
  const date = new Date(d);
  date.setDate(date.getDate() + offset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function mastery(s: State, k: string) {
  const scores = [false, true].map((test) => {
    const a = s.attempts
      .filter((t) => t.id === k && t.test === test && t.first)
      .slice(-3);
    return (
      a.reduce((v, t) => v + (t.ok ? (t.hints ? 0.5 : 1) : 0), 0) /
      Math.max(1, a.length)
    );
  });
  const review = s.reviews.filter((r) => r.key === k && r.delayed).at(-1);
  return Math.round(
    35 * scores[0] + 45 * scores[1] + (review && review.rating >= 2 ? 20 : 0),
  );
}
export function recommendation(s: State) {
  const available = lessons.filter(
    (l) => !s.done.includes(l.id) && mastery(s, l.id) < 80,
  );
  const weak = s.attempts.filter((t) => !t.ok && mastery(s, t.id) < 50).at(-1);
  if (weak) return weak.id;
  const cur = s.current || "6.1";
  if (available.some((l) => l.id === cur)) return cur;
  const ready = available.filter((l) =>
    topic(l.id).requires.every(
      (r) => !get(r) || s.done.includes(r) || mastery(s, r) >= 80,
    ),
  );
  return (
    ready.find((l) => course(l.id) === course(cur)) ||
    ready[0] ||
    available[0] ||
    lessons.toSorted((a, b) => mastery(s, a.id) - mastery(s, b.id))[0]
  ).id;
}
export function schedule(old: number, rating: number) {
  return Math.min(
    3650,
    [
      0,
      Math.max(1, Math.ceil(old * 1.2)),
      old ? Math.round(old * 2.5) : 2,
      old ? Math.round(old * 3.5) : 4,
    ][rating],
  );
}
export function matches(raw: string, answer: number) {
  if (
    !/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?(?:\s*\/\s*[-+]?\d*\.?\d+)?$/.test(
      raw.trim(),
    )
  )
    return false;
  const [a, b = 1] = raw.split("/").map(Number);
  return Math.abs(a / b - answer) < 1e-5;
}
export function rng(seed: number) {
  let x = seed >>> 0;
  return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const reading: Record<string, [string, string]> = {
  1: [
    "OpenStax · Algebra and Trigonometry",
    "https://openstax.org/details/books/algebra-and-trigonometry-2e",
  ],
  3: [
    "OpenStax · Calculus Volume 1",
    "https://openstax.org/details/books/calculus-volume-1",
  ],
  6: [
    "MIT · Linear Algebra",
    "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
  ],
  7: ["Harvard · Statistics 110", "https://stat110.hsites.harvard.edu/"],
  8: [
    "OpenStax · Introductory Statistics",
    "https://openstax.org/details/books/introductory-statistics-2e",
  ],
  9: [
    "An Introduction to Statistical Learning",
    "https://www.statlearning.com/",
  ],
  11: [
    "An Introduction to Statistical Learning",
    "https://www.statlearning.com/",
  ],
  12: [
    "Deep Learning · Feedforward Networks",
    "https://www.deeplearningbook.org/contents/mlp.html",
  ],
  13: [
    "Sutton & Barto · Reinforcement Learning",
    "http://incompleteideas.net/book/the-book-2nd.html",
  ],
};
