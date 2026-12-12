import { useState, useEffect, type FormEvent } from "react";
import {
  ArrowUpRight,
  Download,
  Dumbbell,
  Heart,
  NotebookPen,
  Trash2,
} from "lucide-react";
import { github, type Place } from "./places";
import { highlights as h, localKey, parseLog, type Lift } from "./journal";
import { asset } from "@/lib/assets";
function Log() {
  const [log, write] = useState<Lift[]>([]),
    [error, fail] = useState(""),
    [pending, ask] = useState("");
  useEffect(() => {
    try {
      write(parseLog(localStorage.getItem(localKey) || "[]"));
    } catch {
      fail(
        "This browser’s log can’t be read. Entries have been left untouched.",
      );
    }
  }, []);
  function commit(next: Lift[]) {
    try {
      if (
        JSON.stringify(parseLog(localStorage.getItem(localKey) || "[]")) !==
        JSON.stringify(log)
      ) {
        fail(
          "This log changed in another tab. Reopen the journal to see the latest entries.",
        );
        return false;
      }
      localStorage.setItem(localKey, JSON.stringify(next));
      write(next);
      return true;
    } catch {
      fail(
        "Couldn’t save this entry. Your browser may have storage disabled or full.",
      );
      return false;
    }
  }
  const date = new Date();
  const today = new Date(+date - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form);
    const row: Lift = {
      id: crypto.randomUUID(),
      date: String(data.get("date")),
      exercise: String(data.get("exercise")).trim(),
      sets: Number(data.get("sets")),
      reps: Number(data.get("reps")),
      unit: data.get("unit") === "kg" ? "kg" : "lb",
      load: Number(data.get("load")),
      note: String(data.get("note")).trim(),
    };
    if (
      row.exercise &&
      commit([row, ...log].sort((a, b) => b.date.localeCompare(a.date)))
    )
      form.reset();
  }
  return (
    <>
      <p>
        Saved only in this browser on this device. Anyone using this browser
        profile can see these entries. They never appear on the public wall.
      </p>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={add} className="lift-form">
        <label>
          Exercise
          <input
            required
            name="exercise"
            maxLength={70}
            pattern={".*\\S.*"}
            placeholder="Bench press"
          />
        </label>
        <label>
          Date
          <input
            type="date"
            name="date"
            required
            defaultValue={today}
            max={today}
          />
        </label>
        <div>
          {["Sets", "Reps", "Load"].map((label, i) => (
            <label key={label}>
              {label}
              <input
                required
                type="number"
                min={i === 2 ? 0 : 1}
                step={i === 2 ? 0.1 : 1}
                name={label.toLowerCase()}
                max={9999}
                defaultValue={[3, 8, 0][i]}
              />
            </label>
          ))}
          <label>
            Unit
            <select name="unit">
              <option>lb</option>
              <option>kg</option>
            </select>
          </label>
        </div>
        <label className="wide">
          Note
          <input name="note" maxLength={280} placeholder="Optional" />
        </label>
        <button className="j-action" type="submit" disabled={!!error}>
          Save set
        </button>
      </form>
      {!!log.length && (
        <div className="log-wrap">
          <a
            download="jil-training-log.json"
            href={
              "data:application/json;charset=utf-8," +
              encodeURIComponent(JSON.stringify(log, null, 2))
            }
          >
            <Download size={16} /> Save a copy
          </a>
          {log.map((row) => (
            <article key={row.id}>
              <div>
                <small>{row.date}</small>
                <h3>{row.exercise}</h3>
                {row.sets} × {row.reps} · {row.load} {row.unit}
                {row.note && <p>{row.note}</p>}
              </div>
              {pending === row.id ? (
                <div>
                  <button onClick={() => ask("")}>Cancel</button>
                  <button
                    onClick={() => {
                      commit(log.filter((v) => v.id !== row.id));
                      ask("");
                    }}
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
        </div>
      )}
    </>
  );
}
export function Gym() {
  const [privateLog, show] = useState(false),
    [lift, choose] = useState(0);
  const record = h.lifts[lift];
  return (
    <>
      <h1>JIL Gym</h1>
      <div className="switches">
        <button aria-pressed={!privateLog} onClick={() => show(false)}>
          <Dumbbell /> Joey’s wall
        </button>
        <button aria-pressed={privateLog} onClick={() => show(true)}>
          <NotebookPen /> Device log
        </button>
      </div>
      {privateLog ? (
        <Log />
      ) : (
        <>
          {h.sample && <span className="eyebrow">Sample training data</span>}
          <h2>{h.currentGoal}</h2>
          <div className="routine">
            {h.split.map((v, i) => (
              <div key={v}>
                <small>Day 0{i + 1}</small>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <h3>Best sets</h3>
          <div className="best">
            {h.lifts.map((l, i) => (
              <button
                key={l.name}
                aria-pressed={lift === i}
                onClick={() => choose(i)}
              >
                <small>{l.name}</small>
                <b>
                  {l.change.at(-1)} {l.unit}
                </b>
              </button>
            ))}
          </div>
          <div className="chart" aria-label={record.name + " over eight weeks"}>
            {record.change.map((v, i) => (
              <div key={i}>
                <b>{v}</b>
                <i
                  style={{
                    height: (v / Math.max(...record.change)) * 75 + "px",
                  }}
                />
                <small>W{i + 1}</small>
              </div>
            ))}
          </div>
          <p>
            {h.sessions.reduce((a, b) => a + b)} training sessions over eight
            weeks · {record.name} up {record.change.at(-1)! - record.change[0]}{" "}
            {record.unit}.
          </p>
        </>
      )}
    </>
  );
}
export function Story({
  id,
  visit,
}: {
  id: Place;
  visit: (id: Place) => void;
}) {
  const [value, set] = useState(80);
  if (id === "joey")
    return (
      <>
        <div className="licence">
          <Heart fill="#ff6694" />
          <div>
            JIL
            <br />
            <small>JOES IN LOVE</small>
          </div>
          <HouseMark />
        </div>
        <span className="eyebrow">AI engineer · Joes in Love</span>
        <h1>Hey, I’m Joey.</h1>
        <p>
          I studied data science with a minor in math, then went on to graduate
          work in computer science. When I’m curious about something, I like to
          build a version I can play with.
        </p>
        <p>
          That’s how I ended up with a math lab, a battle simulator experiment
          and a pink car you can drive between them.
        </p>
        <div className="switches">
          <button onClick={() => visit("axiom")}>Axiom</button>
          <button onClick={() => visit("battle")}>Battle Lab</button>
          <a href={asset("/portfolio/studio/")}>
            3D Studio <ArrowUpRight />
          </a>
        </div>
        <a className="j-action" target="_blank" rel="noreferrer" href={github}>
          Find me on GitHub <ArrowUpRight />
        </a>
      </>
    );
  if (id === "axiom")
    return (
      <>
        <img
          className="cover"
          src={asset("/dream.webp")}
          alt="A hillside path climbing to a stone arch"
        />
        <span className="eyebrow">Interactive education</span>
        <h1>Axiom</h1>
        <p>
          I built Axiom to revisit the math behind AI. Drag a vector, change a
          learning rate or watch an agent learn its way through Gridworld.
        </p>
        <p>
          There are eight interactive labs and a Python workspace. I put Python
          in a separate browser worker so you can stop an experiment without
          interrupting a lesson.
        </p>
        <div className="links">
          <a
            className="j-action"
            target="_blank"
            rel="noreferrer"
            href={asset("/")}
          >
            Launch Axiom <ArrowUpRight />
          </a>
          <a target="_blank" rel="noreferrer" href={github + "/axiom"}>
            Source code <ArrowUpRight />
          </a>
        </div>
      </>
    );
  return (
    <>
      <img
        className="cover"
        src={asset("/portfolio/game.webp")}
        alt="A purple handheld console"
      />
      <span className="eyebrow">Reinforcement learning · In progress</span>
      <h1>Battle Lab</h1>
      <p>
        When should a Pokémon battle agent switch instead of attacking? I’m
        exploring how its choices change when it values rewards several turns
        away.
      </p>
      <p>
        Try this two-turn example with invented rewards. Attack earns 6 now.
        Switch earns 10 next turn.
      </p>
      <div className="experiment">
        <label>
          Weight on next turn · {value}%
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={value}
            onChange={(e) => set(Number(e.target.value))}
          />
        </label>
        <div>
          Attack <i style={{ width: "45%" }} />6
        </div>
        <div>
          Switch <i style={{ width: value * 0.75 + "%" }} />
          {value / 10}
        </div>
        <b aria-live="polite">
          {value === 60
            ? "Both choices tie."
            : value > 60
              ? "Switching has the higher value."
              : "Attacking has the higher value."}
        </b>
      </div>
    </>
  );
}
function HouseMark() {
  return <span>♥</span>;
}
