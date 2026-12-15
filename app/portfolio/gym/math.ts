export type Unit = "lb" | "kg";
export type Length = "yd" | "m";
export type Formula = "Epley" | "Brzycki";
export const weight = (v: number, from: Unit, to: Unit) =>
  from === to ? v : from === "lb" ? v * 0.45359237 : v / 0.45359237;
export const length = (v: number, from: Length, to: Length) =>
  from === to ? v : from === "yd" ? v * 0.9144 : v / 0.9144;
export const fmt = (x: number, n = 1) =>
  Number.isFinite(x)
    ? x.toLocaleString("en-US", { maximumFractionDigits: n })
    : "—";
export function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const cs = Math.round(seconds * 100);
  return (
    Math.floor(cs / 6000) +
    ":" +
    String(Math.floor(cs / 100) % 60).padStart(2, "0") +
    "." +
    String(cs % 100).padStart(2, "0")
  );
}
export const pace = (seconds: number, distance: number, split: number) =>
  distance > 0 && seconds > 0 && split > 0 ? (seconds * split) / distance : NaN;
export const ratio = (load: number, body?: number) =>
  body && body > 0 ? load / body : NaN;
export function multiplier(reps: number, formula: Formula) {
  if (!Number.isInteger(reps) || reps < 1 || reps > 12) return NaN;
  return reps === 1
    ? 1
    : formula === "Epley"
      ? 1 + reps / 30
      : 36 / (37 - reps);
}
export const maxLoad = (
  load: number,
  reps: number,
  formula: Formula = "Epley",
) => (load > 0 ? load * multiplier(reps, formula) : NaN);
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs: number[]) => (xs.length ? sum(xs) / xs.length : NaN);
export function sd(xs: number[]) {
  const m = mean(xs);
  return xs.length < 2
    ? NaN
    : Math.sqrt(sum(xs.map((x) => (x - m) ** 2)) / (xs.length - 1));
}
export function rolling(xs: number[], width: number) {
  let s = 0;
  return xs.map((x, i) => {
    s += x;
    if (i >= width) s -= xs[i - width];
    return i + 1 >= width ? s / width : NaN;
  });
}
export function correlation(a: number[], b: number[]) {
  if (a.length !== b.length || a.length < 3) return NaN;
  const x = mean(a),
    y = mean(b),
    sx = sd(a),
    sy = sd(b);
  if (!(sx > 0 && sy > 0)) return NaN;
  return Math.min(
    1,
    Math.max(
      -1,
      sum(a.map((v, i) => (v - x) * (b[i] - y))) / ((a.length - 1) * sx * sy),
    ),
  );
}
// Substitute t = sqrt(df) tan(theta), giving a density proportional to cos(theta)^(df-1).
// Integrate by Simpson quadrature. Use the large-df quantile expansion above 200.
export function student95(df: number) {
  if (df < 1) return NaN;
  const z = 1.95996398454;
  if (df > 200)
    return (
      z +
      (z ** 3 + z) / (4 * df) +
      (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * df * df)
    );
  function integral(end: number) {
    const n = 160,
      h = end / n;
    let v = 0;
    for (let i = 0; i <= n; i++)
      v +=
        (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.cos(i * h) ** (df - 1);
    return (v * h) / 3;
  }
  let lo = 0,
    hi = Math.PI / 2;
  const target = 0.95 * integral(hi);
  for (let i = 0; i < 33; i++) {
    const m = (lo + hi) / 2;
    if (integral(m) < target) lo = m;
    else hi = m;
  }
  return Math.sqrt(df) * Math.tan((lo + hi) / 2);
}
export type Point = { x: number; y: number; label: string };
export function regression(points: Point[]) {
  const n = points.length;
  if (
    n < 3 ||
    points.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
  )
    return;
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y),
    mx = mean(xs),
    my = mean(ys);
  const xx = sum(xs.map((x) => (x - mx) ** 2)),
    yy = sum(ys.map((y) => (y - my) ** 2));
  if (xx <= 0) return;
  const slope = sum(points.map((p) => (p.x - mx) * (p.y - my))) / xx;
  const intercept = my - slope * mx,
    predict = (x: number) => intercept + x * slope;
  const residuals = points.map((p) => ({ ...p, y: p.y - predict(p.x) }));
  const sse = sum(residuals.map((p) => p.y ** 2)),
    sigma = Math.sqrt(sse / (n - 2));
  const r2 = yy > 0 ? Math.max(0, 1 - sse / yy) : NaN,
    critical = student95(n - 2);
  function forecast(x: number) {
    const end = Math.max(...xs),
      span = end - Math.min(...xs);
    if (
      new Set(xs).size < 6 ||
      span < 14 ||
      x < end ||
      x - end > Math.min(28, span / 2) ||
      predict(x) <= 0 ||
      !Number.isFinite(x)
    )
      return;
    const center = predict(x),
      h = 1 / n + (x - mx) ** 2 / xx;
    const interval = (factor: number) => {
      const d = critical * sigma * Math.sqrt(factor);
      return [center - d, center + d];
    };
    return {
      center,
      confidence: sigma > 1e-9 ? interval(h) : undefined,
      prediction: sigma > 1e-9 ? interval(1 + h) : undefined,
    };
  }
  return {
    slope,
    intercept,
    r2,
    residuals,
    sd: sd(ys),
    sigma,
    predict,
    forecast,
  };
}
