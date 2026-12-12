import { challenges, type Challenge } from "@/content/challenges";
import { equivalent } from "@/lib/polynomial";
import { href, matches } from "@/lib/model";
import { useStudy } from "./store";
import { useState } from "react";
import { Action } from "./Learn";
import Link from "next/link";
function Task({ item, n }: { item: Challenge; n: number }) {
  const { update } = useStudy(),
    [answers, set] = useState<string[]>([]),
    [hint, H] = useState(0),
    [message, M] = useState(""),
    [end, E] = useState(false);
  const write = (i: number, v: string) =>
    set((a) => {
      const b = [...a];
      b[i] = v;
      return b;
    });
  const graded = !!(item.values || item.coefficients);
  function check(reveal = false) {
    if (!graded) {
      E(true);
      return;
    }
    const ok =
      !reveal &&
      (item.coefficients
        ? equivalent(answers[0], item.coefficients)
        : item.values!.every((v, i) => matches(answers[i], v)));
    const answer = item.options
      ? item.options[+answers[0]] || ""
      : answers.join(", ");
    update((s) => ({
      attempts: [
        ...s.attempts,
        {
          id: item.id,
          at: Date.now(),
          first: !message,
          hints: hint,
          q: item.prompt,
          answer,
          solution: item.solution,
          test: false,
          ok,
        },
      ],
    }));
    M(ok ? "Correct" : reveal ? "Solution" : "Try again");
    E(ok || reveal);
  }
  return (
    <div className="inset flow">
      <p>{item.prompt}</p>
      {item.plot && (
        <svg className="plot max-w-sm" viewBox="0 0 300 120">
          <title>Residuals from left to right, −3, −1, 2, 3, 2, −1, −3</title>
          <path d="M10 60H290" stroke="#79759d" />
          {[-3, -1, 2, 3, 2, -1, -3].map((v, i) => (
            <circle
              key={i}
              cx={30 + 40 * i}
              cy={60 - v * 15}
              r={5}
              fill="#6946cb"
            />
          ))}
        </svg>
      )}
      {item.options ? (
        [0, 1, 2].map((i) => {
          const j = (n + i) % 3;
          return (
            <label className="block" key={j}>
              <input
                type="radio"
                name="choice"
                disabled={end}
                checked={answers[0] === String(j)}
                onChange={() => write(0, String(j))}
              />{" "}
              {item.options![j]}
            </label>
          );
        })
      ) : item.fields ? (
        <div className="grid2">
          {item.fields.map((f, i) => (
            <label key={i}>
              {f}
              <input
                maxLength={120}
                disabled={end}
                value={answers[i] || ""}
                onChange={(e) => write(i, e.target.value.replaceAll("−", "-"))}
              />
            </label>
          ))}
        </div>
      ) : (
        <textarea placeholder="Write your reasoning. Compare against the rubric yourself." />
      )}
      {item.hints.slice(0, hint).map((h) => (
        <p key={h}>{h}</p>
      ))}
      {!end && (
        <div className="row">
          <Action
            disabled={
              graded &&
              !(item.fields || ["choice"]).every((_, i) => answers[i]?.trim())
            }
            onClick={() => check()}
          >
            {graded ? "Check response" : "Reveal rubric"}
          </Action>
          {hint < 2 && (
            <button onClick={() => H(hint + 1)}>Hint {hint + 1}</button>
          )}
          {message && (
            <button onClick={() => check(true)}>Show solution</button>
          )}
        </div>
      )}
      <p role="status">{message}</p>
      {end && <p>{item.solution}</p>}
      <Link href={href(item.id)}>Review lesson →</Link>
    </div>
  );
}
export default function Challenges() {
  const [n, N] = useState(3),
    [level, L] = useState("Foundations"),
    [i, I] = useState(0);
  const all = challenges(n),
    tasks = all.filter((t) => t.level === level);
  return (
    <section className="panel flow">
      <h2>Problem sets</h2>
      <div className="row">
        {[...new Set(all.map((t) => t.level))].map((v) => (
          <button
            key={v}
            className={v === level ? "primary" : "secondary"}
            onClick={() => {
              L(v);
              I(0);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="between">
        <select
          value={i}
          aria-label="Challenge"
          onChange={(e) => I(+e.target.value)}
        >
          {tasks.map((t, j) => (
            <option key={j} value={j}>
              {t.title}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            I((i + 1) % tasks.length);
            N(n === 9 ? 2 : n + 1);
          }}
        >
          Next challenge →
        </button>
      </div>
      <Task item={tasks[i]} key={level + i + n} n={n} />
    </section>
  );
}
