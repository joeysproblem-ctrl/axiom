import Challenges from "./Challenges";
import { useState } from "react";
import Link from "next/link";
import {
  get,
  lessons,
  topic,
  course,
  recommendation,
  mastery,
  day,
  href,
} from "@/lib/model";
import { useStudy } from "./store";
import { Exercise, PageTitle, Action } from "./Learn";
import dynamic from "next/dynamic";
const Projects = dynamic(() => import("./Projects").then((m) => m.Projects));
export function Training({ mode }: { mode: string }) {
  const { s, now } = useStudy(),
    daily = mode === "daily-training",
    placement = mode === "assessments";
  const [id, I] = useState(() => recommendation(s)),
    [minutes, M] = useState(15),
    [timed, T] = useState(false);
  const [items, set] = useState<string[]>([]),
    [i, next] = useState(0),
    [end, time] = useState(0),
    [show, S] = useState(false),
    [score, mark] = useState(0);
  const ids = lessons.filter(
    (l) => l.id.endsWith(".1") || ["1.5", "3.1", "7.4", "13.3"].includes(l.id),
  );
  const title = daily
    ? "Daily training"
    : placement
      ? "Placement assessment"
      : "Practice";
  const select = (
    <select aria-label="Topic" value={id} onChange={(e) => I(e.target.value)}>
      {lessons.map((l) => (
        <option key={l.id} value={l.id}>
          {course(l.id).name} · {topic(l.id).name}
        </option>
      ))}
    </select>
  );
  if (!daily && !placement)
    return (
      <>
        <PageTitle
          title={title}
          sub="Revisit any published concept. Answers accept decimals and fractions."
        />
        <div className="panel flow">
          {select}
          <Exercise key={id} id={id} />
          <Link href={href(id)}>Study the lesson →</Link>
          <details>
            <summary>Independent reasoning · self-assessment</summary>
            <p>{get(id)!.recall}</p>
            <textarea placeholder="Give an argument, an example and a boundary case." />
            <details>
              <summary>Reveal rubric</summary>
              {get(id)!.takeaway}
              <p>
                Check whether you named the assumptions, justified each step and
                tested your claim against a counterexample. This response is
                ungraded.
              </p>
            </details>
          </details>
        </div>
        <Challenges />
      </>
    );
  function start() {
    const weakest = (group: string[]) =>
      lessons
        .filter((l) => group.includes(course(l.id).id))
        .sort(
          (a, b) =>
            mastery(s, a.id) - mastery(s, b.id) ||
            s.attempts.filter((x) => x.id === a.id).length -
              s.attempts.filter((x) => x.id === b.id).length,
        )[0].id;
    const dailyIds = [
      weakest(["6"]),
      weakest(["1", "3"]),
      weakest(["7", "8"]),
      weakest(["11"]),
      weakest(["13"]),
      "code",
      "recall",
    ];
    set(
      daily
        ? dailyIds
        : id === "all"
          ? ids.flatMap((l) => [l.id, l.id])
          : [id, id],
    );
    next(0);
    time(Date.now() + minutes * 60000);
    mark(0);
    S(false);
  }
  function advance(ok: boolean) {
    next(i + 1);
    mark(score + Number(ok));
    S(false);
  }
  const current = items[i],
    l = get(recommendation(s))!,
    remaining = Math.max(0, Math.ceil((end - now) / 1000));
  return (
    <>
      <PageTitle
        title={title}
        sub={
          daily
            ? "Seven activities tailored to your least practiced skills."
            : "Each topic includes one practice question and one assessment. Two independent successes can earn 80% on a new topic."
        }
      />
      <div className="panel flow">
        {!items.length ? (
          daily ? (
            <>
              <h2>Today’s session</h2>
              <p>
                Vector reasoning, algebra or calculus, probability or
                statistics, machine learning, reinforcement learning, Python and
                active recall.
              </p>
              <div className="row">
                {[15, 30, 60, 90].map((m) => (
                  <button
                    className={minutes === m ? "primary" : "secondary"}
                    key={m}
                    onClick={() => M(m)}
                  >
                    {m} min
                  </button>
                ))}
              </div>
              <p>
                Allow about {Math.floor(minutes / 7)} minutes per activity. Use
                the extra time to derive each result.
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={timed}
                  onChange={() => T(!timed)}
                />{" "}
                Show countdown
              </label>
              <div>
                <Action onClick={start}>Start session</Action>
              </div>
            </>
          ) : (
            <>
              <h2>Choose your starting point</h2>
              <p>
                Sample all nine published tracks or test a specific concept.
                Mastered topics drop out of automatic recommendations.
              </p>
              <Action
                onClick={() => {
                  set(ids.flatMap((l) => [l.id, l.id]));
                  next(0);
                  mark(0);
                }}
              >
                Start full placement · {ids.length * 2} questions
              </Action>
              <div className="row">
                {select}
                <button className="secondary" onClick={start}>
                  Test this topic
                </button>
              </div>
            </>
          )
        ) : !current ? (
          <>
            <h2>Session complete</h2>
            <p>
              {score} of {items.length} activities solved or recalled, including
              retries. Mastery uses first attempts.
            </p>
            <Link href="/progress">Review progress →</Link>
            <button className="secondary" onClick={() => set([])}>
              New session
            </button>
          </>
        ) : (
          <>
            <div className="between">
              <b>
                Activity {i + 1} / {items.length}
              </b>
              {timed && (
                <span>
                  {remaining
                    ? Math.floor(remaining / 60) + "m " + (remaining % 60) + "s"
                    : "Time reached · finish at your own pace"}
                </span>
              )}
            </div>
            {current === "code" ? (
              <>
                <Projects daily={() => advance(true)} />
                <button onClick={() => advance(false)}>Skip coding</button>
              </>
            ) : current === "recall" ? (
              <>
                <h2>{l.recall}</h2>
                {show ? (
                  <>
                    <p>{l.takeaway}</p>
                    <div className="row">
                      <Action onClick={() => advance(true)}>Recalled</Action>
                      <button onClick={() => advance(false)}>Needs work</button>
                    </div>
                  </>
                ) : (
                  <Action onClick={() => S(true)}>Show answer</Action>
                )}
              </>
            ) : (
              <Exercise
                key={i}
                id={current}
                after={advance}
                test={placement && i % 2 === 1}
                seed={Number(day().slice(-2))}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}
