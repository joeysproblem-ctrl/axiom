import { z } from "zod";
import { groups } from "./profile";
import { localKey, parseLog } from "../journal";

export function today() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
const required = z
  .string()
  .max(70)
  .refine((v) => v.trim().length > 0);
const positive = z.number().positive().max(1000000);
const base = {
  id: z.string().min(1).max(100),
  date: z.iso.date().refine((v) => v <= today()),
  exercise: required,
  note: z.string().max(280),
};
const lift = z.strictObject({
  ...base,
  kind: z.literal("lift"),
  sets: positive.int().max(9999),
  reps: positive.int().max(9999),
  load: z.number().min(0).max(9999),
  unit: z.enum(["lb", "kg"]),
  body: positive.optional(),
  group: z.enum(groups).optional(),
});
const swim = z
  .strictObject({
    ...base,
    kind: z.literal("swim"),
    distance: positive,
    unit: z.enum(["yd", "m"]),
    seconds: positive,
    rest: z.number().min(0).max(86400),
    continuous: positive.optional(),
  })
  .refine(
    (v) =>
      v.rest < v.seconds &&
      (!v.continuous || v.continuous <= v.distance) &&
      (v.rest === 0 || v.continuous !== v.distance),
  );
const cardio = z.strictObject({
  ...base,
  kind: z.literal("cardio"),
  seconds: positive,
  intensity: required,
  distance: positive.optional(),
  unit: z.enum(["mi", "km"]),
  floors: z.int().min(0).max(1000000).optional(),
  bpm: positive.int().max(300).optional(),
});
const schema = z
  .array(z.discriminatedUnion("kind", [lift, swim, cardio]))
  .max(10000);
export type Entry = z.infer<typeof schema>[number];
export type Lift = Extract<Entry, { kind: "lift" }>;
export type Swim = Extract<Entry, { kind: "swim" }>;
export type Cardio = Extract<Entry, { kind: "cardio" }>;
export const enduranceKey = "jil.private-endurance.1";
export function validate(input: unknown) {
  const entries = schema.safeParse(input);
  if (!entries.success)
    throw Error(
      "Invalid fields. Check dates, units, positive measurements and rest times. A continuous swim cannot include rest.",
    );
  const ids = new Set(entries.data.map((r) => r.id));
  if (ids.size !== entries.data.length)
    throw Error("Duplicate entry IDs. Nothing changed.");
  return entries.data.sort((a, b) => b.date.localeCompare(a.date));
}
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
function raw(store: Store) {
  return [store.getItem(localKey), store.getItem(enduranceKey)];
}
export function readJournal(store: Store = localStorage) {
  const source = raw(store);
  const lifts = parseLog(source[0] ?? "[]").map((row) => ({
    ...row,
    kind: "lift",
  }));
  const other = JSON.parse(source[1] ?? "[]");
  if (
    !Array.isArray(other) ||
    other.some((row) => !["cardio", "swim"].includes(row?.kind))
  )
    throw Error("Invalid endurance log");
  return { source, rows: validate([...lifts, ...other]) };
}
export type Journal = ReturnType<typeof readJournal>;
export function persist(
  saved: Journal,
  rows: Entry[],
  store: Store = localStorage,
): Journal {
  const next = validate(rows);
  const before = raw(store);
  if (before.some((s, i) => s !== saved.source[i]))
    throw Error(
      "Another tab changed your log. Reopen the journal before saving.",
    );
  function encode(items: Entry[]) {
    return [
      JSON.stringify(
        items.filter((r) => r.kind === "lift").map(({ kind, ...row }) => row),
      ),
      JSON.stringify(items.filter((r) => r.kind !== "lift")),
    ];
  }
  const versions = encode(saved.rows),
    after = encode(next),
    keys = [localKey, enduranceKey];
  const changed: number[] = [];
  try {
    for (let i = 0; i < 2; i++)
      if (versions[i] !== after[i]) {
        store.setItem(keys[i], after[i]);
        changed.push(i);
      }
  } catch {
    for (const i of changed) {
      const old = before[i];
      if (old == null) store.removeItem(keys[i]);
      else store.setItem(keys[i], old);
    }
    throw Error(
      "Could not save. Check this browser’s storage space and permissions.",
    );
  }
  return { rows: next, source: raw(store) };
}
const fields = [
  "kind",
  "id",
  "date",
  "exercise",
  "note",
  "sets",
  "reps",
  "load",
  "unit",
  "body",
  "group",
  "distance",
  "seconds",
  "rest",
  "continuous",
  "intensity",
  "floors",
  "bpm",
];
const numeric = new Set([
  "sets",
  "reps",
  "load",
  "body",
  "distance",
  "seconds",
  "rest",
  "continuous",
  "floors",
  "bpm",
]);
const unsafe = /^(?:['\t\r\n]|\s*[=+@-])/;
function quote(v: unknown) {
  const s = String(v ?? "");
  return '"' + (unsafe.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
}
export function encodeJournal(rows: Entry[], format: "csv" | "json") {
  const data = validate(rows);
  if (format === "json")
    return JSON.stringify({ version: 1, entries: data }, null, 2);
  return [
    fields.join(","),
    ...data.map((r) =>
      fields.map((key) => quote((r as Record<string, unknown>)[key])).join(","),
    ),
  ].join("\r\n");
}
function csv(text: string) {
  const lines: string[][] = [];
  let row: string[] = [],
    field = "",
    quoted = false,
    closed = false;
  const fail = () => {
    throw Error("Malformed CSV file.");
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else field += ch;
    } else if (ch === "," || ch === "\r" || ch === "\n") {
      row.push(field);
      field = "";
      closed = false;
      if (ch !== ",") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        lines.push(row);
        row = [];
      }
    } else if (closed) fail();
    else if (ch === '"') {
      if (field) fail();
      quoted = true;
    } else field += ch;
  }
  if (quoted) fail();
  if (row.length || field || closed) lines.push([...row, field]);
  if (JSON.stringify(lines.shift()) !== JSON.stringify(fields))
    throw Error("Use the column names in the JIL CSV export.");
  return lines.map((r) => {
    if (r.length !== fields.length) fail();
    const obj: Record<string, unknown> = {};
    fields.forEach((key, i) => {
      const s = r[i];
      if (!s && key !== "note") return;
      if (numeric.has(key)) {
        if (!/^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(s)) fail();
        obj[key] = Number(s);
      } else
        obj[key] =
          s.startsWith("'") && unsafe.test(s.slice(1)) ? s.slice(1) : s;
    });
    return obj;
  });
}
export function decodeJournal(input: string, format: "csv" | "json") {
  if (input.length > 10000000) throw Error("File too large.");
  const text = input.replace(/^\uFEFF/, "");
  if (format === "csv") return validate(csv(text));
  const data = JSON.parse(text);
  if (Array.isArray(data))
    return validate(parseLog(text).map((r) => ({ ...r, kind: "lift" })));
  if (data?.version !== 1) throw Error("Unrecognized backup version.");
  return validate(data.entries);
}
export function merge(existing: Entry[], incoming: Entry[]) {
  const index = new Map(existing.map((r) => [r.id, r]));
  for (const row of incoming) {
    const old = index.get(row.id);
    if (
      old &&
      JSON.stringify(validate([old])) !== JSON.stringify(validate([row]))
    )
      throw Error("An ID conflicts with an existing entry. Nothing changed.");
    index.set(row.id, row);
  }
  return validate([...index.values()]);
}
