import { useState } from "react";
import Link from "next/link";
import { topics, topic, course, mastery, href, get } from "@/lib/model";
import { useStudy } from "./store";
import { PageTitle, Topic } from "./Learn";
export function MapView({ start }: { start: string }) {
  const { s } = useStudy(),
    [id, set] = useState(topic(start) ? start : "6.7"),
    [zoom, Z] = useState(1),
    [list, L] = useState(false);
  const t = topic(id),
    left = t.requires.map(topic),
    right = topics.filter((n) => n.requires.includes(id));
  const height = Math.max(300, Math.max(left.length, right.length) * 102);
  const nodes = [left, [t], right].flatMap((col, i) =>
    col.map((n, j) => ({
      n,
      x: i * 317 + 135,
      y: ((j + 0.5) * height) / col.length,
    })),
  );
  return (
    <>
      <PageTitle
        title="Knowledge map"
        sub="Explore one concept, its prerequisites and what it unlocks."
      />
      <section className="panel flow">
        <div className="between">
          <select
            value={id}
            aria-label="Focus topic"
            onChange={(e) => set(e.target.value)}
          >
            {topics.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id} · {n.name}
              </option>
            ))}
          </select>
          <div className="row">
            <button className="secondary" onClick={() => L(!list)}>
              {list ? "Graph" : "List view"}
            </button>
            {!list && (
              <>
                <button
                  aria-label="Zoom out"
                  onClick={() => Z(Math.max(0.5, zoom - 0.2))}
                >
                  −
                </button>
                {Math.round(100 * zoom)}%
                <button
                  aria-label="Zoom in"
                  onClick={() => Z(Math.min(2, zoom + 0.2))}
                >
                  ＋
                </button>
              </>
            )}
          </div>
        </div>
        <div className="between">
          <h2>{course(id).name}</h2>
          <Link className="primary" href={href(id)}>
            {get(id) ? "Open lesson" : "View planned topic"} →
          </Link>
        </div>
        {list ? (
          <>
            <h3>Prerequisites</h3>
            {left.map((n) => (
              <Topic id={n.id} key={n.id} />
            ))}
            <h3>Selected</h3>
            <Topic id={id} />
            <h3>Unlocks</h3>
            {right.map((n) => (
              <Topic id={n.id} key={n.id} />
            ))}
          </>
        ) : (
          <div className="scroll map">
            <svg
              width={904 * zoom}
              height={height * zoom}
              viewBox={"0 0 904 " + height}
            >
              {nodes.map(({ x, y, n }) => (
                <line
                  key={n.id}
                  x1={452}
                  y1={height / 2}
                  x2={x}
                  y2={y}
                  stroke="#9385ce"
                  strokeWidth="2"
                />
              ))}
              {nodes.map(({ x, y, n }) => (
                <foreignObject
                  key={n.id}
                  x={x - 128}
                  y={y - 46}
                  width={256}
                  height={92}
                >
                  <button
                    className={n.id === id ? "focused" : ""}
                    onClick={() => set(n.id)}
                  >
                    {n.name}
                    <span>
                      {get(n.id)
                        ? (s.done.includes(n.id) ? "Complete · " : "") +
                          mastery(s, n.id) +
                          "% mastery"
                        : "Planned"}
                    </span>
                  </button>
                </foreignObject>
              ))}
            </svg>
          </div>
        )}
        <small>
          Prerequisites appear on the left. Select a neighboring topic to follow
          its connections.
        </small>
      </section>
    </>
  );
}
