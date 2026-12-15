import raw from "./experiments.json";
import { version, type Controller } from "./environment";
import {
  heuristic,
  untrained,
  type Model,
  type Summary,
  validModel,
} from "./learning";
export type Run = { model: Model; early: number[]; metrics: Summary };
export type Manifest = {
  version: string;
  featured: number;
  testStart: number;
  testCount: number;
  experiments: { name: string; runs: Run[] }[];
  baselines: Record<string, Summary>;
};
function summaryOk(m: Summary) {
  return (
    m != null &&
    Number.isInteger(m.count) &&
    m.count > 0 &&
    m.count <= 10000 &&
    Number.isInteger(m.start) &&
    Number.isInteger(m.best) &&
    m.best >= m.start &&
    m.best < m.start + m.count &&
    [
      m.reward,
      m.split,
      m.full,
      m.stability,
      m.success,
      m.symmetry,
      m.stable,
    ].every(Number.isFinite) &&
    m.failures != null &&
    Object.values(m.failures).every((n) => Number.isInteger(n) && n >= 0) &&
    Object.values(m.failures).reduce((a, b) => a + b, 0) === m.count
  );
}
export function readStudy(data: unknown): Manifest | undefined {
  const d = data as Manifest;
  if (
    d?.version !== version ||
    !Array.isArray(d.experiments) ||
    d.experiments.length !== 4 ||
    !d.experiments.every(
      (v) =>
        typeof v?.name === "string" &&
        Array.isArray(v.runs) &&
        v.runs.length > 0 &&
        v.runs.length === d.experiments[0].runs.length &&
        v.runs.every(
          (r) =>
            validModel(r?.model) &&
            validModel({ ...r.model, policy: r.early }) &&
            summaryOk(r.metrics),
        ),
    ) ||
    !d.experiments[0].runs.some((r) => r.model.seed === d.featured) ||
    !["early", "untrained", "baseline", "random"].every((k) =>
      summaryOk(d.baselines?.[k]),
    )
  )
    return;
  return d;
}
export const study = readStudy(raw);
export const reference = study?.experiments[0].runs.find(
  (r) => r.model.seed === study.featured,
);
export const labels = {
  trained: "Trained",
  early: "Early training",
  untrained: "Untrained",
  baseline: "Handcrafted",
  random: "Random",
  recorded: "Study replay",
  custom: "My agent",
};
export type Mode = keyof typeof labels;
export const modes = Object.keys(labels) as Mode[];
export function controller(
  mode: Mode,
  model?: Model,
  recorded?: Model,
): Controller | undefined {
  switch (mode) {
    case "trained":
      return reference?.model.policy;
    case "early":
      return reference?.early;
    case "untrained":
      return untrained;
    case "baseline":
      return heuristic;
    case "random":
      return "random";
    case "custom":
      return model?.policy;
    case "recorded":
      return recorded?.policy;
  }
}
export const percent = (x: number) => Math.round(x * 100) + "%";
export function aggregate(
  runs: Run[],
  key:
    | "success"
    | "stability"
    | "full"
    | "stable"
    | "symmetry"
    | "split"
    | "reward",
) {
  const values = runs.map((r) => r.metrics[key]);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return {
    mean,
    sd: Math.sqrt(
      values.reduce((a, b) => a + (b - mean) ** 2, 0) /
        Math.max(1, values.length - 1),
    ),
  };
}
export function download(name: string, data: unknown) {
  const link = document.createElement("a");
  link.download = name + ".json";
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1200);
}
export const initialSeed = reference?.metrics.best ?? 90001;
