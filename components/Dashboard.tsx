import { asset } from "@/lib/assets";
import Link from "next/link";
import {
  Sun,
  Sunrise,
  Moon,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Flame,
  BookOpen,
  Pencil,
  Check,
  Orbit,
  Zap,
  Layers3,
  NotebookPen,
} from "lucide-react";
import {
  day,
  topic,
  course,
  recommendation,
  lessons,
  get,
  mastery,
} from "@/lib/model";
import { useStudy } from "./store";
import { href } from "@/lib/model";
export function Spark() {
  return (
    <svg viewBox="0 0 54 54" aria-hidden className="spark" fill="currentColor">
      <path d="M20 8Q22 27 39 29Q22 31 20 51Q18 31 1 29Q18 27 20 8M41 0Q42 11 52 12Q42 13 41 24Q40 13 30 12Q40 11 41 0M44 34Q45 40 51 41Q45 42 44 48Q43 42 37 41Q43 40 44 34" />
    </svg>
  );
}
export function Dashboard() {
  const { s, now } = useStudy(),
    date = new Date(now),
    hour = date.getHours(),
    period = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening",
    Icon = hour < 12 ? Sunrise : hour < 18 ? Sun : Moon;
  const due = s.cards.filter((c) => c.due <= now).length;
  const id =
      s.current && !s.done.includes(s.current) ? s.current : recommendation(s),
    t = topic(id),
    c = course(id);
  const minutes = Math.floor((s.seconds[day()] || 0) / 60),
    pct = Math.min(100, (minutes * 100) / s.goal);
  let streak = 0;
  const start = s.seconds[day()] ? 0 : -1;
  while (s.seconds[day(date, start - streak)] > 0) streak++;
  const items = [
    ["knowledge-map", "Knowledge map", Orbit],
    ["daily-training", "Daily training", Zap],
    ["flashcards", "Flashcards", Layers3],
    ["notebook", "Notebook", NotebookPen],
  ] as const;
  const weak = lessons
    .filter((l) => s.attempts.some((a) => a.id === l.id && !a.ok))
    .sort((a, b) => mastery(s, a.id) - mastery(s, b.id))
    .filter((l) => mastery(s, l.id) < 80)[0];
  const rec = recommendation(s);
  return (
    <>
      <section className="greeting">
        <div className="date">
          <Icon />
          {date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </div>
        <h1>
          Good {period}
          {s.name ? ", " + s.name : ""}
          <Spark />
        </h1>
        <p>
          {due
            ? `You have ${due} ${due === 1 ? "card" : "cards"} ready to review.`
            : s.done.length
              ? "Pick up where you left off."
              : "What would you like to explore today?"}
        </p>
      </section>
      <div className="heroGrid">
        <section className="feature">
          <div className="eyebrow">
            <BookOpen />
            {s.current === id
              ? "Continue learning"
              : s.current
                ? "Up next"
                : "Start learning"}
          </div>
          <h2 className={c.name.length > 22 ? "smaller" : ""}>{c.name}</h2>
          <div className="row lessonname">
            Lesson{" "}
            {String(
              c.chapters
                .flatMap((g) => g.topics)
                .filter((x) => get(x.id))
                .findIndex((x) => x.id === id) + 1,
            ).padStart(2, "0")}
            <span>·</span>
            {t.name}
          </div>
          <Link className="primary" href={href(id)}>
            {s.current === id ? "Resume lesson" : "Start lesson"} <ArrowRight />
          </Link>
        </section>
        <section className="activity">
          <div className="between">
            <h2>Daily goal</h2>
            <Link aria-label="Edit daily goal" href="/settings">
              <Pencil size={17} />
            </Link>
          </div>
          <div className="row goal">
            <div
              className="ring"
              style={{
                background: "conic-gradient(#8661d8 " + pct + "%,#dcd9ee 0)",
              }}
            >
              <Clock3 />
            </div>
            <div>
              <strong>
                {minutes} <small>/ {s.goal} min</small>
              </strong>
              <div>Study time today</div>
            </div>
            <div className="streak">
              <Flame size={20} />
              {streak} day{streak === 1 ? "" : "s"}
            </div>
          </div>
          <div className="week">
            {Array.from({ length: 7 }, (_, i) => {
              const offset = i - ((date.getDay() + 6) % 7),
                k = day(date, offset);
              return (
                <div
                  key={i}
                  className={offset === 0 ? "today" : ""}
                  title={
                    k + " · " + Math.floor((s.seconds[k] || 0) / 60) + " min"
                  }
                >
                  <i>
                    {s.seconds[k] >= s.goal * 60 ? (
                      <Check size={15} />
                    ) : s.seconds[k] > 0 ? (
                      "•"
                    ) : (
                      ""
                    )}
                  </i>
                  {"MTWTFSS"[i]}
                </div>
              );
            })}
          </div>
        </section>
      </div>
      <h2 className="sectionTitle">Explore</h2>
      <div className="tiles">
        {items.map(([url, title, I], i) => (
          <Link
            key={url}
            href={"/" + url}
            style={{
              backgroundImage: "url(" + asset("/scene" + i + ".webp") + ")",
            }}
          >
            <div className="between">
              <span className="round glass">
                <I />
              </span>
              <ArrowUpRight />
            </div>
            <h3>{title}</h3>
          </Link>
        ))}
      </div>
      <section className="panel summary">
        <div className="between">
          <h2>Study overview</h2>
          <Link href="/progress">
            View progress <ArrowRight />
          </Link>
        </div>
        <div className="grid2">
          <Link href={due ? "/flashcards" : href(rec)}>
            Today’s focus{" "}
            <b>{due ? due + " due for review" : topic(rec).name}</b>
          </Link>
          <Link href="/daily-training">
            Daily challenge <b>7 activities</b>
          </Link>
          <Link href="/practice">
            Practice accuracy{" "}
            <b>
              {s.attempts.length
                ? Math.round(
                    (100 * s.attempts.filter((a) => a.ok).length) /
                      s.attempts.length,
                  ) + "%"
                : "No attempts yet"}
            </b>
          </Link>
          <Link href={weak ? href(weak.id) : "/assessments"}>
            Needs attention{" "}
            <b>{weak ? topic(weak.id).name : "Take a placement test"}</b>
          </Link>
          <Link href="/learn">
            Last completed{" "}
            <b>
              {s.done.length ? topic(s.done.at(-1)!).name : "No lessons yet"}
            </b>
          </Link>
          <Link href="/notebook">
            Latest note <b>{s.notes[0]?.title || "Create a note"}</b>
          </Link>
          <Link href="/progress">
            {s.aim}
            <b>
              {lessons.filter((l) => mastery(s, l.id) >= 80).length} /{" "}
              {lessons.length} first-release topics mastered
            </b>
          </Link>
          <Link href="/flashcards">
            Next review{" "}
            <b>
              {due
                ? "Due now"
                : s.cards.length
                  ? new Date(
                      Math.min(...s.cards.map((c) => c.due)),
                    ).toLocaleString()
                  : "No cards yet"}
            </b>
          </Link>
        </div>
      </section>
    </>
  );
}
