import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  topic,
  topics,
  href,
  get,
  lessons,
  mastery,
  day,
  courses,
  course,
  schema,
  schedule,
  labs,
  type State,
} from "@/lib/model";
import { useStudy } from "./store";
import { PageTitle, Action, Topic } from "./Learn";
import { nav } from "./Shell";
import dynamic from "next/dynamic";
const Markdown = dynamic(() => import("./Markdown"));
function exportData(data: unknown) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = "axiom-" + day() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function Settings() {
  const { s, update } = useStudy(),
    [status, set] = useState(""),
    [pending, load] = useState<State>();
  return (
    <div className="reader">
      <PageTitle title="Settings" />
      <section className="panel flow">
        <h2>Profile & goals</h2>
        <form
          className="flow"
          key={s.name + s.goal + s.weekly + s.aim}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            update({
              name: String(data.get("name")).trim(),
              goal: Number(data.get("goal")),
              weekly: Number(data.get("week")),
              aim: String(data.get("aim")).trim(),
            });
            set("Goals saved.");
          }}
        >
          <label>
            First name
            <input name="name" maxLength={40} defaultValue={s.name} />
          </label>
          <div className="grid2">
            <label>
              Daily goal in minutes
              <input
                name="goal"
                type="number"
                min="1"
                max="600"
                required
                defaultValue={s.goal}
              />
            </label>
            <label>
              Weekly goal in minutes
              <input
                name="week"
                type="number"
                min="1"
                max="4200"
                required
                defaultValue={s.weekly}
              />
            </label>
          </div>
          <label>
            Long-term goal
            <input name="aim" required maxLength={160} defaultValue={s.aim} />
          </label>
          <Action>Save changes</Action>
        </form>
        <p role="status">{status}</p>
        <label>
          <input
            type="checkbox"
            checked={s.night}
            onChange={() => update({ night: !s.night })}
          />{" "}
          Night mode
        </label>
        <h2>Local data</h2>
        {process.env.NEXT_PUBLIC_HAS_SOURCE === "yes" && (
          <a className="secondary" href="/axiom-source.zip" download>
            Download project source
          </a>
        )}
        <p>
          Lessons, notes and code stay in this browser profile. Export a copy
          before clearing site data or changing devices.
        </p>
        <button className="primary" onClick={() => exportData(s)}>
          Export progress
        </button>
        <label>
          Import an Axiom backup
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              load(undefined);
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                if (f.size > 5000000) throw Error();
                load(schema.parse(JSON.parse(await f.text())));
                set("Backup validated.");
              } catch {
                set("Invalid backup. Check file format and size (5 MB limit).");
              }
            }}
          />
        </label>
        {pending && (
          <button
            className="secondary"
            onClick={() => {
              update(pending);
              load(undefined);
              set("Progress restored.");
            }}
          >
            Replace current data with this backup
          </button>
        )}
      </section>
    </div>
  );
}
export function Progress() {
  const { s, now } = useStudy(),
    date = new Date(now),
    base = (date.getDay() + 6) % 7;
  const days = Array.from({ length: 7 }, (_, i) => day(date, i - base));
  const week = Math.floor(
    days.reduce((a, k) => a + (s.seconds[k] || 0), 0) / 60,
  );
  function accuracy(a: State["attempts"]) {
    return a.length
      ? Math.round((100 * a.filter((x) => x.ok).length) / a.length) + "%"
      : "—";
  }
  return (
    <>
      <PageTitle title="Your progress" sub={s.aim} />
      <section className="panel flow">
        <h2>
          This week · {week} / {s.weekly} min
        </h2>
        <progress max={s.weekly} value={week} />
        <div className="week">
          {days.map((k, i) => (
            <div key={i}>
              {"MTWTFSS"[i]}
              <br />
              {Math.floor((s.seconds[k] || 0) / 60)}m
            </div>
          ))}
        </div>
        <div className="grid3">
          {[
            [
              "Study minutes",
              Math.floor(
                Object.values(s.seconds).reduce((a, b) => a + b, 0) / 60,
              ),
            ],
            ["First attempt", accuracy(s.attempts.filter((a) => a.first))],
            ["All attempts", accuracy(s.attempts)],
            ["Assessments", accuracy(s.attempts.filter((a) => a.test))],
            [
              "Hints used",
              s.attempts
                .filter((a) => a.first)
                .reduce((v, a) => v + a.hints, 0),
            ],
            ["Cards reviewed", s.reviews.length],
          ].map(([name, v]) => (
            <div key={name} className="inset">
              {name}
              <h2>{v}</h2>
            </div>
          ))}
        </div>
        <h2>Subject mastery</h2>
        <p>
          {s.done.length} lessons completed ·{" "}
          {lessons.filter((l) => mastery(s, l.id) >= 80).length} /{" "}
          {lessons.length} published topics at 80% or higher. This measures
          foundation coverage, not research competence.
        </p>
        <details>
          <summary>How mastery and recommendations work</summary>Each topic
          earns up to 35 points for practice and 45 for assessments. Each uses
          the last three first attempts, with half credit for hinted successes.
          A Good or Easy rating on the latest scheduled, delayed lesson card
          review adds 20. Marking a lesson complete is independent. Today’s
          focus prioritizes due cards, then recent mistakes under 50%,
          unfinished work and lessons with completed or mastered published
          prerequisites. Reach 80% to skip a topic in automatic recommendations.
          Time is sampled every five seconds on study pages, pausing in hidden
          tabs or after three idle minutes.
        </details>
        {courses.map((c) => {
          const live = lessons.filter((l) => course(l.id) === c);
          return live.length ? (
            <details key={c.id}>
              <summary>
                {c.name} ·{" "}
                {Math.round(
                  live.reduce((a, l) => a + mastery(s, l.id), 0) / live.length,
                )}
                %
              </summary>
              {live.map((l) => (
                <Topic id={l.id} key={l.id} />
              ))}
            </details>
          ) : null;
        })}
        <Link href="/notebook">Review mistakes in notebook →</Link>
      </section>
    </>
  );
}
export function SearchPage() {
  const [q, Q] = useState(""),
    { s } = useStudy(),
    has = (v: string) => v.toLowerCase().includes(q.trim().toLowerCase());
  return (
    <>
      <PageTitle title="Search Axiom" />
      <section className="panel flow">
        <input
          autoFocus
          className="w-full"
          placeholder="Search topics, equations, practice, pages and notes"
          aria-label="Search"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <div>
          {nav
            .filter(([, t]) => has(t))
            .map(([url, t]) => (
              <Link key={t} href={"/" + url} className="line">
                {t}
              </Link>
            ))}
          {Object.entries(labs)
            .filter(([, t]) => has(t))
            .map(([k, t]) => (
              <Link key={k} href={"/laboratory/" + k} className="line">
                Lab · {t}
              </Link>
            ))}
          {s.notes
            .filter((n) => has(n.title + n.body))
            .map((n) => (
              <Link
                className="line"
                key={n.key}
                href={"/notebook?note=" + encodeURIComponent(n.key)}
              >
                Note · {n.title}
              </Link>
            ))}
          {q &&
            topics
              .filter((n) => {
                const l = get(n.id);
                return has(
                  n.name +
                    " " +
                    course(n.id).name +
                    " " +
                    (l
                      ? [
                          l.equation,
                          l.reasoning,
                          l.intuition,
                          l.practice(3)[0],
                          l.test(3)[0],
                        ].join(" ")
                      : ""),
                );
              })
              .map((n) => <Topic id={n.id} key={n.id} />)}
          <p className="only:block hidden">No results found.</p>
        </div>
      </section>
    </>
  );
}
export function Flashcards() {
  const { s, now, update } = useStudy(),
    [show, S] = useState(false);
  const due = s.cards.filter((c) => c.due <= now).sort((a, b) => a.due - b.due),
    card = due[0];
  function review(rating: number) {
    const interval = schedule(card.interval, rating),
      at = Date.now();
    update({
      cards: s.cards.map((c) =>
        c === card
          ? {
              ...c,
              interval,
              due: at + (interval ? interval * 86400000 : 60000),
            }
          : c,
      ),
      reviews: [
        ...s.reviews,
        { at, key: card.key, rating, delayed: card.interval >= 1 },
      ],
    });
    S(false);
  }
  return (
    <div className="reader">
      <PageTitle
        title="Flashcards"
        sub={
          due.length +
          " due · " +
          s.cards.length +
          " saved · " +
          s.reviews.length +
          " reviews"
        }
      />
      <section className="panel flow">
        {card ? (
          <div className="inset flow">
            <h2>{card.front}</h2>
            {show ? (
              <>
                <Markdown text={card.back} />
                <div className="row">
                  {["Again", "Hard", "Good", "Easy"].map((v, i) => (
                    <button
                      className="primary"
                      key={i}
                      onClick={() => review(i)}
                    >
                      {v} · {i ? schedule(card.interval, i) + "d" : "1m"}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <Action onClick={() => S(true)}>Reveal answer</Action>
            )}
          </div>
        ) : (
          <>
            <h2>
              {s.cards.length ? "All caught up" : "Build your review deck"}
            </h2>
            <p>
              {s.cards.length
                ? "Next review " +
                  new Date(
                    Math.min(...s.cards.map((c) => c.due)),
                  ).toLocaleString()
                : "Add a recall card from any published lesson or write one below."}
            </p>
            <Link href="/learn">Explore lessons →</Link>
          </>
        )}
        <form
          className="flow"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            update({
              cards: [
                ...s.cards,
                {
                  key: crypto.randomUUID(),
                  link: "",
                  front: String(f.get("front")),
                  back: String(f.get("back")),
                  due: 0,
                  interval: 0,
                },
              ],
            });
            S(false);
            e.currentTarget.reset();
          }}
        >
          <h3>Create a flashcard</h3>
          <input
            required
            className="w-full"
            name="front"
            placeholder="Question"
          />
          <textarea
            required
            name="back"
            placeholder="Answer with Markdown or $math$"
          />
          <Action>Add card</Action>
        </form>
        <details>
          <summary>Review schedule</summary>
          {s.cards.map((c) => (
            <div className="line between" key={c.key}>
              {c.front}
              <small>
                {c.due <= now ? "Due" : new Date(c.due).toLocaleString()}
              </small>
            </div>
          ))}
        </details>
      </section>
    </div>
  );
}
export function Notebook({ note, link }: { note: string; link: string }) {
  const { s, update } = useStudy(),
    [filter, F] = useState(""),
    [message, M] = useState(""),
    router = useRouter();
  const empty = { key: "", title: "", body: "", link: get(link) ? link : "" };
  const [draft, set] = useState(s.notes.find((n) => n.key === note) || empty);
  function card(front: string, back: string, link: string) {
    update({
      cards: [
        ...s.cards,
        {
          front,
          back,
          link,
          interval: 0,
          due: Date.now(),
          key: crypto.randomUUID(),
        },
      ],
    });
    M("Flashcard added.");
  }
  return (
    <>
      <PageTitle title="Notebook" />
      <section className="panel flow">
        <div className="between">
          <button
            onClick={() => {
              set(empty);
              M("");
            }}
          >
            ＋ New note
          </button>
          <Link href="/projects">Python workspace →</Link>
          <button onClick={() => exportData(s.notes)}>Export notes</button>
        </div>
        <input
          placeholder="Search notes"
          className="w-full"
          value={filter}
          onChange={(e) => F(e.target.value)}
        />
        <div className="row">
          {s.notes
            .filter((n) =>
              (n.title + n.body).toLowerCase().includes(filter.toLowerCase()),
            )
            .map((n) => (
              <button
                key={n.key}
                onClick={() => {
                  set(n);
                  M("");
                }}
                className="secondary"
              >
                {n.title}
              </button>
            ))}
        </div>
        <div className="grid2">
          <div className="flow">
            <input
              className="w-full"
              placeholder="Note title"
              value={draft.title}
              onChange={(e) => set({ ...draft, title: e.target.value })}
            />
            <select
              value={draft.link}
              aria-label="Linked lesson"
              onChange={(e) => set({ ...draft, link: e.target.value })}
            >
              <option value="">No linked lesson</option>
              {lessons.map((l) => (
                <option value={l.id} key={l.id}>
                  {topic(l.id).name}
                </option>
              ))}
            </select>
            <textarea
              rows={9}
              placeholder="Write Markdown, fenced code or $equations$…"
              value={draft.body}
              onChange={(e) => set({ ...draft, body: e.target.value })}
            />
          </div>
          <div className="inset">
            <span className="eyebrow">Preview</span>
            <Markdown text={draft.body} />
            {draft.link && (
              <Link href={href(draft.link)}>{topic(draft.link).name} →</Link>
            )}
          </div>
        </div>
        <div className="row">
          <Action
            disabled={!draft.title.trim() || !draft.body.trim()}
            onClick={() => {
              const n = { ...draft, key: draft.key || crypto.randomUUID() };
              set(n);
              update({ notes: [n, ...s.notes.filter((t) => t.key !== n.key)] });
              M("Note saved.");
            }}
          >
            Save note
          </Action>
          <button
            disabled={!draft.title || !draft.body}
            onClick={() => card(draft.title, draft.body, draft.link)}
          >
            Create flashcard
          </button>
          <span role="status">{message}</span>
        </div>
        <details>
          <summary>Bookmarks · {s.saved.length}</summary>
          {s.saved.map((id) => (
            <Topic id={id} key={id} />
          ))}
        </details>
        <details>
          <summary>Mistakes · {s.attempts.filter((a) => !a.ok).length}</summary>
          {s.attempts
            .filter((a) => !a.ok)
            .reverse()
            .map((a, i) => (
              <div className="inset flow my-3" key={i}>
                <p>{a.q}</p>
                <p>Your input · {a.answer || "Skipped"}</p>
                <p>{a.solution}</p>
                <button
                  onClick={() => {
                    card(a.q, a.solution, a.id);
                    router.push("/flashcards");
                  }}
                >
                  Create review card
                </button>
              </div>
            ))}
        </details>
      </section>
    </>
  );
}
