import { useState } from "react";
import { Sky, Robot, Star } from "./Art";
import { board, arrows } from "./maze";
import { greedy } from "./agent";
import type { Checkpoint, Observation } from "./protocol";
export type SceneProps = {
  model: Checkpoint;
  obs: Observation;
  inspect: (obs: Observation) => void;
  selected?: Observation;
  layer: string;
};

// Orthographic projection of the board's (x,y,height) vertices. Draw solid
// prisms in far-to-near order. A quarter turn also rotates the policy glyphs.
export function MazeView({ model, obs, inspect, selected, layer }: SceneProps) {
  const [turn, rotate] = useState(0);
  const { n, end, stars, pits, walls } = board(model.config);
  function project(x: number, y: number) {
    for (let i = 0; i < turn; i++) [x, y] = [n - 1 - y, x];
    return {
      x: 350 + ((x - y) * 282) / n,
      y: 231 + ((x + y - n + 1) * 166) / n,
    };
  }
  const q = model.tables[0],
    mask = obs[2];
  const peak = Math.max(
    0.001,
    ...Object.values(q).map((row) => Math.abs(Math.max(...row))),
  );
  const w = 282 / n,
    h = 166 / n;
  return (
    <div className="il-board">
      <Sky hue={model.config.chamber === 5 ? 316 : 0}>
        <ellipse cx="350" cy="401" rx="199" ry="43" fill="#8154a843" />
        {Array.from({ length: n * n }, (_, i) => ({
          i,
          ...project(i % n, Math.floor(i / n)),
        }))
          .sort((a, b) => a.y - b.y)
          .map(({ i, x, y }) => {
            const wall = walls.includes(i),
              pit = pits.includes(i),
              goal = i === end,
              star = stars.indexOf(i);
            const high = wall ? h * 1.35 : 0;
            const row = q[i + mask * n * n],
              here = obs[1] * n + obs[0] === i;
            const tile = [i % n, Math.floor(i / n), mask];
            const active =
              selected?.[0] === tile[0] && selected?.[1] === tile[1];
            const fill = goal
              ? "#85ffdc"
              : pit
                ? "#fb789f"
                : wall
                  ? "#bcb4f8"
                  : (Math.floor(i / n) + (i % n)) % 2
                    ? "#f8edff"
                    : "#e9dcff";
            const depth = high + 25;
            const value = row ? Math.max(...row) : 0;
            const diamond = [
              [0, -h],
              [w, 0],
              [0, h],
              [-w, 0],
            ].join(" ");
            return (
              <g
                key={i}
                transform={"translate(" + x + " " + (y - high) + ")"}
                onClick={() => !wall && inspect(tile)}
                className={wall ? "" : "il-select"}
              >
                <path
                  d={
                    "M" +
                    -w +
                    " 0L0 " +
                    h +
                    "V" +
                    (h + depth) +
                    "L" +
                    -w +
                    " " +
                    depth +
                    "Z"
                  }
                  fill={wall ? "#8172ca" : "#ab92d3"}
                  stroke="#916eb9"
                />
                <path
                  d={
                    "M" +
                    w +
                    " 0L0 " +
                    h +
                    "V" +
                    (h + depth) +
                    "L" +
                    w +
                    " " +
                    depth +
                    "Z"
                  }
                  fill={wall ? "#6756ad" : "#846abe"}
                  stroke="#785ead"
                />
                <polygon
                  points={diamond}
                  fill={fill}
                  stroke={active ? "#e53984" : "#ccbbe9"}
                  strokeWidth={active ? 3 : 1.4}
                />
                {!wall && !pit && !goal && row && layer === "Values" && (
                  <polygon
                    points={diamond}
                    fill={value < 0 ? "#e7498c" : "#20c8a6"}
                    opacity={(0.85 * Math.abs(value)) / peak}
                  />
                )}
                {wall && (
                  <path
                    d={
                      "M" +
                      -w * 0.74 +
                      " 0l" +
                      w * 0.74 +
                      " " +
                      h * 0.74 +
                      " " +
                      w * 0.74 +
                      " " +
                      -h * 0.74
                    }
                    stroke="#e7ddff"
                    strokeWidth={3}
                    fill="none"
                  />
                )}
                {pit && (
                  <g>
                    <ellipse rx={w * 0.55} ry={h * 0.64} fill="#763969" />
                    <path
                      d="M-8 -8L8 8M8 -8L-8 8"
                      stroke="#ffe1e5"
                      strokeWidth="5"
                    />
                  </g>
                )}
                {goal && (
                  <g>
                    <ellipse
                      rx={w * 0.68}
                      ry={h * 0.67}
                      fill="#40bc9b"
                      stroke="#fff"
                      strokeWidth="3"
                    />
                    <path
                      d="M-5 0V-55L24 -43L-6 -32"
                      fill="#fe709c"
                      stroke="#70428f"
                      strokeWidth="3"
                    />
                    <circle cy="-55" cx="-5" r="4" fill="#fff4aa" />
                  </g>
                )}
                {star >= 0 && !(mask & (1 << star)) && (
                  <Star x={0} y={-9} s={w / 52} />
                )}
                {!wall &&
                  !pit &&
                  !goal &&
                  row &&
                  layer === "Arrows" &&
                  !here && (
                    <text
                      y="6"
                      textAnchor="middle"
                      fontWeight="900"
                      fontSize="23"
                      fill="#423772"
                      transform={"rotate(" + (45 + turn * 90) + ")"}
                    >
                      {arrows[greedy(row)]}
                    </text>
                  )}
                {here && <Robot y={4} s={Math.min(0.92, w / 54)} />}
              </g>
            );
          })}
      </Sky>
      <button
        className="il-turn"
        onClick={() => rotate((turn + 1) % 4)}
        aria-label="Rotate maze"
      >
        ↻
      </button>
    </div>
  );
}
