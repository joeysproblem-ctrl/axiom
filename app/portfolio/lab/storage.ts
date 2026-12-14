import { validateNet } from "./neural";
import {
  config,
  serial,
  type Config,
  type Checkpoint,
  type Chamber,
} from "./protocol";
import { environment } from "./environments";
const key = "jil.intelligence.v1.";
export function load(suffix: string) {
  try {
    return localStorage.getItem(key + suffix);
  } catch {
    return null;
  }
}
export function save(suffix: string, value: string) {
  try {
    localStorage.setItem(key + suffix, value);
    return true;
  } catch {
    return false;
  }
}
export function savedConfig(id: Chamber, raw = load("config." + id)) {
  try {
    const c = config(JSON.parse(raw ?? ""));
    if (c.chamber === id) return c;
  } catch {}
}
export function checkpoint(input: unknown): Checkpoint {
  if (!input || typeof input !== "object") throw Error("Expected a checkpoint");
  const model = input as Checkpoint,
    c = config(model.config);
  if (
    model.version !== serial ||
    !Number.isInteger(model.episodes) ||
    model.episodes < 0 ||
    model.episodes > c.episodes ||
    !Array.isArray(model.tables) ||
    model.tables.length !== (c.algorithm === "Independent Q" ? 2 : 1)
  )
    throw Error("Wrong checkpoint version or shape");
  const n = c.algorithm === "Independent Q" ? 3 : environment(c).actions.length;
  for (const table of model.tables) {
    if (!table || Array.isArray(table) || typeof table !== "object")
      throw Error("Invalid table");
    for (const [k, row] of Object.entries(table)) {
      if (
        !/^\d+$/.test(k) ||
        !Array.isArray(row) ||
        row.length !== n ||
        row.some((v) => !Number.isFinite(v))
      )
        throw Error("Invalid action values");
    }
  }
  return {
    config: c,
    version: serial,
    episodes: model.episodes,
    tables: model.tables,
    net: c.algorithm === "DQN" ? validateNet(model.net, 4, 24, 2) : undefined,
  };
}
export function download(name: string, data: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function experimentKey(c: Config) {
  const { episodes, algorithm, lr, alpha, gamma, epsilon, decay, ...task } =
    config(c);
  return JSON.stringify(task);
}
