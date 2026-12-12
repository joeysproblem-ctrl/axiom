import VectorDiagram from "./VectorDiagram";
import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Bookmark,
  BookOpen,
  ChevronRight,
  Lightbulb,
  RefreshCw,
} from "lucide-react";
import katex from "katex";
import {
  courses,
  topics,
  course,
  topic,
  href,
  get,
  lessons,
  labs,
  reading,
  mastery,
  matches,
  type Lab,
} from "@/lib/model";
import { useStudy } from "./store";
import { Button } from "./ui/button";
export function PageTitle({
  title,
  sub,
  back,
}: {
  title: string;
  sub?: string;
  back?: [string, string];
}) {
  return (
    <div className="title">
      {back && (
        <Link href={back[0]}>
          <ArrowLeft />
          {back[1]}
        </Link>
      )}
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}
export function Action({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Button disabled={disabled} className="action h-auto" onClick={onClick}>
      {children}
    </Button>
  );
}
export function Topic({ id }: { id: string }) {
  const { s } = useStudy(),
    n = topic(id);
  return (
    <Link className="line between" href={href(id)}>
      <span>{n.name}</span>
      <small>
        {get(id)
          ? (s.done.includes(id)
              ? "Completed · "
              : s.current === id
                ? "In progress · "
                : "") +
            mastery(s, id) +
            "% mastery"
          : "Planned"}{" "}
        <ChevronRight />
      </small>
    </Link>
  );
}
export function Catalog({ id }: { id?: string }) {
  const { s } = useStudy(),
    [filter, F] = useState(false);
  if (id && course(id)) {
    const c = course(id);
    return (
      <>
        <PageTitle title={c.name} back={["/learn", "All tracks"]} />
        <section className="panel flow">
          <div className="between">
            <Link href={"/knowledge-map?node=" + id + ".1"}>
              Explore dependencies <ArrowRight />
            </Link>
            <label>
              <input
                type="checkbox"
                checked={filter}
                onChange={() => F(!filter)}
              />{" "}
              Published only
            </label>
          </div>
          {c.chapters.map((ch, i) => {
            const list = ch.topics.filter((t) => !filter || get(t.id));
            return list.length ? (
              <div key={i}>
                <span className="eyebrow">Chapter {i + 1}</span>
                {list.map((t) => (
                  <Topic key={t.id} id={t.id} />
                ))}
              </div>
            ) : null;
          })}
          {!lessons.some((l) => course(l.id) === c) && (
            <p>This track is planned. Explore the map to prepare.</p>
          )}
        </section>
      </>
    );
  }
  return (
    <>
      <PageTitle
        title="Learning paths"
        sub="18 connected tracks · 36 published lessons"
      />
      <div className="panel flow">
        <div className="between">
          <div className="row">
            <button
              className={filter ? "secondary" : "primary"}
              onClick={() => F(false)}
            >
              All tracks
            </button>
            <button
              className={filter ? "primary" : "secondary"}
              onClick={() => F(true)}
            >
              Available now
            </button>
          </div>
          <Link href="/assessments">
            Placement test <ArrowRight />
          </Link>
        </div>
        <div className="grid3">
          {courses.map((c) => {
            const live = lessons.filter((l) => course(l.id) === c);
            if (filter && !live.length) return null;
            return (
              <Link key={c.id} className="pathcard" href={"/learn/" + c.id}>
                <div className="between">
                  <span className="eyebrow">Track {c.id.padStart(2, "0")}</span>
                  <ArrowRight />
                </div>
                <h3>{c.name}</h3>
                <small>
                  {live.length
                    ? live.filter((l) => s.done.includes(l.id)).length +
                      " of " +
                      live.length +
                      " lessons completed"
                    : "Planned"}{" "}
                  · {c.chapters.flatMap((g) => g.topics).length} topics
                </small>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
export function MathBlock({ formula }: { formula: string }) {
  return (
    <div
      className="formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(formula, {
          displayMode: true,
          throwOnError: false,
        }),
      }}
    />
  );
}
export function Exercise({
  id,
  test = false,
  after,
  seed = 0,
}: {
  id: string;
  test?: boolean;
  after?: (ok: boolean) => void;
  seed?: number;
}) {
  const { s, update } = useStudy();
  const [n, N] = useState(
    () =>
      2 +
      ((seed +
        5 *
          s.attempts.filter((a) => a.id === id && a.test === test && a.first)
            .length +
        (test ? 3 : 0)) %
        8),
  );
  const [answer, A] = useState(""),
    [h, H] = useState(0),
    [result, R] = useState(""),
    [show, S] = useState(false);
  const [q, num, hint, sol] = get(id)![test ? "test" : "practice"](n);
  function submit(reveal = false) {
    const ok = !reveal && matches(answer, num);
    const attempt = {
      id,
      test,
      ok,
      first: !result,
      hints: h,
      at: Date.now(),
      q,
      solution: sol,
      answer,
    };
    update((p) => ({ attempts: [...p.attempts, attempt] }));
    R(ok ? "Correct" : reveal ? "Solution" : "Try again");
    S(ok || reveal);
  }
  return (
    <div className="question flow">
      <div className="eyebrow">
        {test ? "Mastery check" : "Practice"} · {topic(id).name}
      </div>
      <p>{q}</p>
      {!show && (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            required
            aria-label="Answer"
            placeholder="Number or fraction"
            value={answer}
            maxLength={100}
            onChange={(e) => A(e.target.value)}
          />
          <Action disabled={!answer.trim()}>Check answer</Action>
          {h < 2 && (
            <button type="button" onClick={() => H(h + 1)}>
              <Lightbulb />
              Hint {h + 1}
            </button>
          )}
        </form>
      )}
      {h > 0 && <p>{hint}</p>}
      {h === 2 && (
        <>
          <MathBlock formula={get(id)!.equation} />
          <p>{get(id)!.takeaway}</p>
        </>
      )}
      <div role="status">
        {result && (
          <b>
            {result}
            {show
              ? " · " + sol
              : " — check the sign and the quantity requested."}
          </b>
        )}
      </div>
      {result && !show && (
        <button onClick={() => submit(true)}>Show solution</button>
      )}
      {show &&
        (after ? (
          <Action onClick={() => after(result === "Correct")}>
            Continue <ArrowRight />
          </Action>
        ) : (
          <button
            className="secondary"
            onClick={() => {
              N(2 + ((n + 3) % 8));
              R("");
              H(0);
              S(false);
              A("");
            }}
          >
            <RefreshCw />
            New question
          </button>
        ))}
    </div>
  );
}
export function LessonPage({ id }: { id: string }) {
  const { s, update } = useStudy(),
    [n, N] = useState(3),
    [added, add] = useState(false);
  const t = topic(id),
    l = get(id),
    saved = s.saved.includes(id),
    done = s.done.includes(id),
    card = s.cards.some((c) => c.key === id);
  useEffect(() => {
    if (l) update({ current: id });
  }, [id]);
  if (!t) return <Catalog />;
  const more = topics.filter((x) => x.requires.includes(id)),
    [ref, url] = reading[t.course] || [];
  const next =
    lessons
      .slice(lessons.indexOf(l!) + 1)
      .find((a) => course(a.id) === course(id)) ||
    lessons.find((a) => !s.done.includes(a.id) && a !== l);
  const [q, v, , solution] = l?.practice(n) || [];
  const prerequisites = (
    <details open={!l}>
      <summary>Prerequisites · {t.requires.length}</summary>
      {t.requires.length
        ? t.requires.map((r) => <Topic key={r} id={r} />)
        : "No prior lessons required."}
    </details>
  );
  return (
    <div className="reader">
      <PageTitle
        title={t.name}
        back={["/learn/" + t.course, course(id).name]}
      />
      <article className="panel flow">
        {!l ? (
          <>
            <h2>Planned lesson</h2>
            {prerequisites}
          </>
        ) : (
          <>
            <div className="between">
              <span className="eyebrow">
                <BookOpen />
                {done ? "Completed" : "Lesson"} · {mastery(s, id)}% mastery
              </span>
              <div className="row">
                <Link href={"/notebook?lesson=" + id}>Take notes</Link>
                <button
                  aria-label="Bookmark"
                  aria-pressed={saved}
                  onClick={() =>
                    update({
                      saved: saved
                        ? s.saved.filter((x) => x !== id)
                        : [...s.saved, id],
                    })
                  }
                >
                  <Bookmark fill={saved ? "currentColor" : "none"} />
                </button>
              </div>
            </div>
            <h2>{l.objective}</h2>
            {prerequisites}
            <p>{l.intuition}</p>
            {id === "6.1" && <VectorDiagram />}
            <h3>From intuition to notation</h3>
            <MathBlock formula={l.equation} />
            <p>{l.reasoning}</p>
            {l.examples.map((e, i) => (
              <div className="inset" key={i}>
                <span className="eyebrow">Worked example {i + 1}</span>
                <p>{e}</p>
              </div>
            ))}
            <h3>Watch out</h3>
            <p>{l.mistake}</p>
            <div className="inset flow">
              <h3>Change the inputs</h3>
              <p>{q}</p>
              <input
                aria-label="Example parameter"
                type="range"
                min="2"
                max="9"
                value={n}
                onChange={(e) => N(+e.target.value)}
              />
              <p>
                <b>{Number(v?.toFixed(6))}</b> · {solution}
              </p>
              {l.lab && (
                <Link className="secondary" href={"/laboratory/" + l.lab}>
                  {labs[l.lab as Lab]} <ArrowRight />
                </Link>
              )}
            </div>
            <Exercise id={id} />
            <Exercise id={id} test />
            <h3>Key takeaway</h3>
            <p>{l.takeaway}</p>
            <a href={url} target="_blank" rel="noreferrer">
              Further reading · {ref} ↗
            </a>
            <div className="inset flow">
              <span className="eyebrow">Recall card</span>
              <p>{l.recall}</p>
              {card ? (
                <Link href="/flashcards">
                  Review flashcards <ArrowRight />
                </Link>
              ) : (
                <button
                  className="secondary"
                  onClick={() => {
                    update({
                      cards: [
                        ...s.cards,
                        {
                          key: id,
                          link: id,
                          front: l.recall,
                          back: l.takeaway,
                          due: Date.now(),
                          interval: 0,
                        },
                      ],
                    });
                    add(true);
                  }}
                >
                  Add to flashcards
                </button>
              )}
              {added && <p role="status">Saved for review.</p>}
            </div>
            <div className="between">
              {!done ? (
                <Action onClick={() => update({ done: [...s.done, id] })}>
                  <Check />
                  Complete lesson
                </Action>
              ) : (
                <b>Lesson complete ✓</b>
              )}
              {next && (
                <Link href={href(next.id)}>
                  Next · {topic(next.id).name}
                  <ArrowRight />
                </Link>
              )}
            </div>
          </>
        )}
        <details>
          <summary>Related topics</summary>
          {more.map((t) => (
            <Topic key={t.id} id={t.id} />
          ))}
          <Link href={"/knowledge-map?node=" + id}>
            Knowledge map <ArrowRight />
          </Link>
        </details>
      </article>
    </div>
  );
}
