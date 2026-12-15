import { useState, type FormEvent } from "react";
import { Download, Trash2, Upload, LockKeyhole } from "lucide-react";
import {
  readJournal,
  persist,
  merge,
  today,
  encodeJournal,
  decodeJournal,
  type Journal,
  type Entry,
} from "./storage";
import { groups, joey, groupFor } from "./profile";
import { clock, fmt, type Unit } from "./math";
import type { Go } from "./stations";

export function openLog() {
  try {
    return readJournal();
  } catch {
    return null;
  }
}
export function Privacy() {
  return (
    <div className="fit-warning">
      <LockKeyhole size={19} />
      <span>
        Private on this browser profile. Entries stay on this device and never
        go to Joey’s dashboard. Storage is unencrypted and has no password.
        Anyone using this profile can read it. Clearing site data removes it.
      </span>
    </div>
  );
}
function description(r: Entry) {
  switch (r.kind) {
    case "lift":
      return (
        r.sets +
        " sets × " +
        r.reps +
        " · " +
        r.load +
        " " +
        r.unit +
        (r.body ? " · BW " + r.body + " " + r.unit : "")
      );
    case "cardio":
      return [
        clock(r.seconds),
        r.intensity,
        r.distance && r.distance + " " + r.unit,
        r.bpm && r.bpm + " bpm",
        r.floors != null ? r.floors + " floors" : null,
      ]
        .filter((v) => v != null)
        .join(" · ");
    case "swim":
      return (
        fmt(r.distance, 3) +
        " " +
        r.unit +
        " · " +
        clock(r.seconds) +
        " including " +
        fmt(r.rest) +
        " s rest" +
        (r.continuous
          ? " · " + r.continuous + " " + r.unit + " continuous"
          : "")
      );
  }
}
function Input({
  name,
  label,
  optional = false,
  min = 0,
  max = 9999,
  step = "any",
  value,
}: {
  name: string;
  label: string;
  optional?: boolean;
  min?: number;
  max?: number;
  step?: number | "any";
  value?: number;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode={step === 1 ? "numeric" : "decimal"}
        name={name}
        required={!optional}
        min={min}
        max={max}
        step={step}
        defaultValue={value}
      />
    </label>
  );
}
export function Notebook({
  journal,
  onSave,
  kind,
  u,
  go,
}: {
  journal: Journal;
  onSave: (j: Journal) => void;
  kind: Entry["kind"];
  u: Unit;
  go: Go;
}) {
  const [tab, set] = useState(kind),
    [notice, say] = useState(""),
    [error, fail] = useState(""),
    [pending, ask] = useState("");
  const [incoming, preview] = useState<{
    entries: Entry[];
    journal: Journal;
    count: number;
  }>();
  const [page, turn] = useState(0);
  const { rows } = journal;
  function commit(entries: Entry[], message: string) {
    try {
      onSave(persist(journal, entries));
      fail("");
      say(message);
      ask("");
      preview(undefined);
      turn(0);
      return true;
    } catch (e) {
      fail(
        e instanceof Error
          ? e.message
          : "Check this browser’s storage permissions.",
      );
      return false;
    }
  }
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget,
      data = new FormData(f);
    const field = (key: string) => String(data.get(key) ?? "").trim(),
      num = (key: string) => Number(field(key)),
      optional = (key: string) => (field(key) ? num(key) : undefined);
    const exercise = field("exercise");
    const base = {
      exercise,
      id: crypto.randomUUID(),
      date: field("date"),
      note: field("note"),
    };
    const seconds = 60 * num("minutes") + num("seconds");
    const row: Entry =
      tab === "lift"
        ? {
            ...base,
            kind: "lift",
            sets: num("sets"),
            reps: num("reps"),
            load: num("load"),
            unit: field("unit") === "kg" ? "kg" : "lb",
            body: optional("body"),
            group:
              groups.find((v) => v === field("group")) ?? groupFor(exercise),
          }
        : tab === "swim"
          ? {
              ...base,
              kind: "swim",
              seconds,
              unit: field("unit") === "m" ? "m" : "yd",
              distance: num("distance"),
              rest: num("rest"),
              continuous: optional("continuous"),
            }
          : {
              ...base,
              kind: "cardio",
              seconds,
              unit: field("unit") === "km" ? "km" : "mi",
              distance: optional("distance"),
              bpm: optional("bpm"),
              floors: optional("floors"),
              intensity: field("intensity"),
            };
    if (commit([row, ...rows], "Saved on this device.")) f.reset();
  }
  async function read(file: File) {
    preview(undefined);
    fail("");
    say("");
    try {
      if (file.size > 10000000 || !/[.](csv|json)$/i.test(file.name))
        throw Error();
      const imported = decodeJournal(
        await file.text(),
        file.name.toLowerCase().endsWith(".csv") ? "csv" : "json",
      );
      const merged = merge(rows, imported);
      if (merged.length === rows.length) say("No new entries.");
      else
        preview({
          entries: imported,
          journal,
          count: merged.length - rows.length,
        });
    } catch {
      fail(
        "Import rejected. Check the export format, fields and entry IDs. Your original log is unchanged.",
      );
    }
  }
  function confirmImport() {
    if (incoming?.journal !== journal) return;
    try {
      commit(merge(rows, incoming.entries), "Import complete.");
    } catch {
      fail("A backup entry conflicts with the current log. Nothing changed.");
    }
  }
  function download(format: "json" | "csv") {
    const a = document.createElement("a");
    a.download = "jil-training-log." + format;
    a.href = URL.createObjectURL(
      new Blob([encodeJournal(rows, format)], {
        type: format === "json" ? "application/json" : "text/csv;charset=utf-8",
      }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  return (
    <>
      <Privacy />
      <div className="fit-split">
        <section className="fit-card fit-paper">
          <h2>Log a session</h2>
          <div className="fit-tabs">
            {(["lift", "swim", "cardio"] as const).map((k) => (
              <button
                key={k}
                aria-pressed={tab === k}
                onClick={() => {
                  set(k);
                  fail("");
                  say("");
                }}
              >
                {k === "lift" ? "Strength" : k === "swim" ? "Swim" : "Cardio"}
              </button>
            ))}
          </div>
          <form key={tab} onSubmit={add} className="fit-fields">
            <label>
              {tab === "swim" ? "Stroke type" : "Exercise"}
              <input
                required
                name="exercise"
                pattern={".*\\S.*"}
                maxLength={70}
                list="fit-options"
                placeholder={
                  tab === "lift"
                    ? "Bench press"
                    : tab === "swim"
                      ? "Freestyle"
                      : "StairMaster"
                }
              />
            </label>
            <datalist id="fit-options">
              {(tab === "swim"
                ? [
                    "Freestyle",
                    "Breaststroke",
                    "Backstroke",
                    "Butterfly",
                    "Mixed",
                  ]
                : tab === "cardio"
                  ? ["StairMaster", "Running", "Cycling", "Walking"]
                  : joey.lifts.map((l) => l.name)
              ).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </datalist>
            <label>
              Date
              <input
                name="date"
                type="date"
                required
                defaultValue={today()}
                max={today()}
              />
            </label>
            {tab === "lift" ? (
              <>
                <Input name="sets" label="Sets" min={1} step={1} value={3} />
                <Input name="reps" label="Reps" min={1} step={1} value={8} />
                <Input name="load" label="Load" value={0} />
                <label>
                  Unit
                  <select name="unit" defaultValue={u}>
                    <option>lb</option>
                    <option>kg</option>
                  </select>
                </label>
                <Input
                  name="body"
                  label="Bodyweight · optional"
                  min={0.01}
                  optional
                />
                <label>
                  Primary group
                  <select name="group">
                    <option value="">Auto / Other</option>
                    {groups.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>
                <small className="fit-wide">
                  Use the selected unit for both weights. Enter the load moved
                  per rep. For unilateral exercises, count reps and load
                  consistently.
                </small>
              </>
            ) : (
              <>
                <Input
                  name="minutes"
                  label="Elapsed minutes"
                  step={1}
                  value={0}
                />
                <Input
                  name="seconds"
                  label="Extra seconds"
                  max={59.99}
                  step={0.01}
                  value={0}
                />
                <Input
                  name="distance"
                  label={
                    tab === "swim" ? "Total distance" : "Distance · optional"
                  }
                  optional={tab === "cardio"}
                  min={0.001}
                  max={1000000}
                />
                <label>
                  Distance unit
                  <select name="unit">
                    {(tab === "swim" ? ["yd", "m"] : ["mi", "km"]).map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                {tab === "swim" ? (
                  <>
                    <Input
                      name="rest"
                      label="Total rest (seconds)"
                      value={0}
                      max={86400}
                    />
                    <Input
                      name="continuous"
                      label="Longest nonstop distance"
                      min={0.001}
                      max={1000000}
                      optional
                    />
                    <small className="fit-wide">
                      Include rest in elapsed time. Use the same unit for both
                      distances. Leave nonstop distance blank if unknown. Only
                      confirmed continuous swims earn awards.
                    </small>
                  </>
                ) : (
                  <>
                    <label>
                      Intensity
                      <input
                        name="intensity"
                        maxLength={70}
                        required
                        placeholder="Level or effort"
                      />
                    </label>
                    <Input
                      name="floors"
                      label="Floors · optional"
                      optional
                      step={1}
                    />
                    <Input
                      name="bpm"
                      label="Heart rate (bpm) · optional"
                      min={1}
                      max={300}
                      optional
                      step={1}
                    />
                  </>
                )}
              </>
            )}
            <label className="fit-wide">
              Note
              <input name="note" maxLength={280} placeholder="Optional" />
            </label>
            <button className="fit-primary fit-wide" type="submit">
              {tab === "lift"
                ? "Save set"
                : tab === "swim"
                  ? "Save swim"
                  : "Save cardio"}
            </button>
          </form>
          <p role="status">{notice}</p>
          {error && <p role="alert">{error}</p>}
        </section>
        <section className="fit-card">
          <h2>My training log</h2>
          <div className="fit-links">
            <button onClick={() => go("analytics")}>Strength trends</button>
            <button onClick={() => go("training")}>My swims</button>
            <button onClick={() => go("aerobic")}>My cardio</button>
            <button onClick={() => go("research")}>Analyze</button>
            <button onClick={() => go("earned")}>My awards</button>
          </div>
          {!rows.length && (
            <p>
              Start with one real session. Your first entry will appear here.
            </p>
          )}
          {rows.slice(page * 8, page * 8 + 8).map((row) => (
            <article className="fit-entry" key={row.id}>
              <div>
                <small>
                  {row.date} · {row.kind}
                </small>
                <h3>{row.exercise}</h3>
                {description(row)}
                {row.note && <p>{row.note}</p>}
              </div>
              {pending === row.id ? (
                <div className="fit-links">
                  <button onClick={() => ask("")}>Cancel</button>
                  <button
                    onClick={() =>
                      commit(
                        rows.filter((r) => r.id !== row.id),
                        "Entry deleted.",
                      )
                    }
                  >
                    Delete
                  </button>
                </div>
              ) : (
                <button
                  aria-label={"Remove " + row.exercise}
                  onClick={() => ask(row.id)}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </article>
          ))}
          <div className="fit-links">
            {page > 0 && <button onClick={() => turn(page - 1)}>Newer</button>}
            {rows.length > (page + 1) * 8 && (
              <button onClick={() => turn(page + 1)}>Older</button>
            )}
          </div>
          <h3>Backups</h3>
          <p>
            Save a private copy. To restore, choose a JIL export. Imports add
            new entries and skip identical IDs.
          </p>
          <div className="fit-links">
            {(["json", "csv"] as const).map((f) => (
              <button key={f} onClick={() => download(f)}>
                <Download size={16} />
                {f.toUpperCase()}
              </button>
            ))}
          </div>
          <label>
            <span>
              <Upload size={16} /> Import JSON or CSV
            </span>
            <input
              type="file"
              accept=".json,.csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void read(f);
                e.target.value = "";
              }}
            />
          </label>
          {incoming?.journal === journal && (
            <div className="fit-links">
              <button onClick={confirmImport}>
                Add {incoming.count}{" "}
                {incoming.count === 1 ? "entry" : "entries"}
              </button>
              <button onClick={() => preview(undefined)}>Cancel import</button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
