import {
  useState,
  useEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import { scaleLinear } from "d3-scale";
import { line } from "d3-shape";
import { labs, type Lab, lessons } from "@/lib/model";
import {
  binomial,
  fit,
  integral,
  square,
  world,
  step,
  type Point,
} from "@/lib/math";
import { PageTitle, Topic, Action } from "./Learn";
import Link from "next/link";
import dynamic from "next/dynamic";
const Surface = dynamic(() => import("./Surface"), { ssr: false });
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const fmt = (n: number) => Number(n.toFixed(3));
function Slider({
  label,
  v,
  min,
  max,
  by = 1,
  set,
}: {
  label: string;
  v: number;
  min: number;
  max: number;
  by?: number;
  set: (n: number) => void;
}) {
  return (
    <label>
      {label} · {fmt(v)}
      <input
        type="range"
        min={min}
        max={max}
        step={by}
        value={v}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
const initial: Point[] = [
  [-4, -2],
  [-2, -3],
  [-1, 0],
  [1, 2],
  [2, 1],
  [4, 4],
];
const tips = {
  derivative:
    "Move the point and shrink the positive step h. Compare the green secant slope to the pink tangent on y = x².",
  riemann:
    "Integrate x² on [0, 2]. Left and right endpoints bracket the exact area because the curve is increasing.",
  matrix:
    "Drag the pink input vector. The violet grid and arrow show the linear map. Watch a unit square collapse when the determinant reaches zero.",
  eigen:
    "Choose a symmetric matrix. Its real eigenvector lines appear in green. Rotate the input until its image is collinear. A negative eigenvalue reverses direction.",
  probability:
    "Each bar is the probability of exactly k successes in n independent trials, each with success probability p.",
  regression:
    "Drag any observation. Dashed residuals measure vertical errors. The band is a pointwise 95% interval for the mean assuming independent normal, equal-variance errors and a correctly specified line.",
  gradient:
    "Minimize x². Each update subtracts the learning rate times 2x. Rates greater than one cause divergence. The trace stops outside the plot.",
  gridworld:
    "Reach the star and avoid the pit. The wall blocks movement. Each step costs 0.04 and the pit pays −1. Episodes reset on terminal rewards or truncate after 100 steps. Arrows show greedy actions with ties broken clockwise from up. Seed 42.",
};
function Graph({ id }: { id: Lab }) {
  const [a, A] = useState(1),
    [b, B] = useState(1),
    [c, C] = useState(0),
    [d, D] = useState(1),
    [n, N] = useState(8),
    [p, P] = useState(0.5),
    [points, pointsSet] = useState(initial),
    [selected, pick] = useState(0),
    [vector, V] = useState<Point>([2, 1]),
    [running, run] = useState(false),
    [trace, T] = useState([2]),
    [rate, Rate] = useState(0.16),
    [three, show] = useState(false);
  const drag = useRef(-1);
  const prob = id === "probability",
    riem = id === "riemann",
    mat = id === "matrix" || id === "eigen",
    eigen = id === "eigen",
    reg = id === "regression",
    gd = id === "gradient";
  const xmin = prob ? -1 : riem ? -0.4 : mat || reg ? -5 : -3,
    xmax = prob ? n + 1 : riem ? 2.5 : -xmin;
  const ymin = prob ? 0 : mat || reg ? -5 : -1,
    ymax = prob ? 1 : mat || reg ? 5 : riem ? 5 : 7;
  const x = scaleLinear([xmin, xmax], [42, 576]),
    y = scaleLinear([ymin, ymax], [372, 22]);
  if (mat) {
    x.range([124, 474]);
  }
  const path = line<Point>()
    .x((pt) => x(pt[0]))
    .y((pt) => y(pt[1]));
  function curve(f: (x: number) => number) {
    return path(
      range(161).map((i) => {
        const u = xmin + (i * (xmax - xmin)) / 160;
        return [u, f(u)] as Point;
      }),
    )!;
  }
  const violet = "#7755dc",
    pink = "#e25587",
    green = "#199f9a";
  const style = { fill: "none", stroke: violet, strokeWidth: 3 };
  const [u, v] = vector,
    cc = eigen ? b : c;
  const map = (x: number, y: number): Point => [a * x + b * y, cc * x + d * y];
  const [vx, vy] = map(u, v);
  const slope = 2 * a + p,
    model = fit(points),
    disc = Math.hypot(a - d, 2 * b),
    angle = 0.5 * Math.atan2(2 * b, a - d);
  function move(e: PointerEvent<SVGSVGElement>) {
    if (drag.current < 0) return;
    const pos = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()!.inverse(),
    );
    const clip = (z: number) =>
      Math.max(-5, Math.min(5, Math.round(z * 10) / 10));
    const pt: Point = [clip(x.invert(pos.x)), clip(y.invert(pos.y))];
    if (reg) pointsSet(points.map((t, i) => (i === drag.current ? pt : t)));
    else V(pt);
  }
  function dot(pt: Point, i: number) {
    return (
      <circle
        key={i}
        cx={x(pt[0])}
        cy={y(pt[1])}
        r="8"
        stroke="white"
        strokeWidth="2"
        fill={pink}
        style={{ cursor: "grab" }}
        onPointerDown={(e) => {
          drag.current = i;
          pick(i);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
      />
    );
  }
  const last = trace.at(-1)!;
  const advance = () => T((t) => [...t.slice(-70), t.at(-1)! * (1 - 2 * rate)]);
  useEffect(() => {
    if (!running) return;
    if (Math.abs(last) < 0.0001 || Math.abs(last) > 2.64) {
      run(false);
      return;
    }
    const timer = setTimeout(advance, 420);
    return () => clearTimeout(timer);
  }, [running, trace, rate]);
  const slider = (label: string, num: number, set: (n: number) => void) => (
    <Slider label={label} v={num} set={set} min={-3} max={3} by={0.1} />
  );
  return (
    <div className="lab">
      <div>
        <svg
          viewBox="0 0 602 410"
          className="plot"
          role="img"
          aria-label={labs[id]}
          style={{ touchAction: mat || reg ? "none" : "auto" }}
          onPointerMove={move}
          onPointerUp={() => (drag.current = -1)}
          onPointerCancel={() => (drag.current = -1)}
        >
          <defs>
            <clipPath id="plot">
              <rect x={x(xmin)} y="22" width={x(xmax) - x(xmin)} height="350" />
            </clipPath>
            {[pink, violet].map((k, i) => (
              <marker
                key={i}
                id={"arr" + i}
                markerWidth="5"
                markerHeight="5"
                refX="4"
                refY="2.5"
                orient="auto"
              >
                <path d="M0 0L5 2.5L0 5Z" fill={k} />
              </marker>
            ))}
          </defs>
          {x.ticks(10).map((i) => (
            <g key={i}>
              <path
                d={`M${x(i)} 22v350`}
                stroke={i === 0 ? "#8984a8" : "#dddbea"}
              />
              <text x={x(i)} y={396}>
                {i}
              </text>
            </g>
          ))}
          {y.ticks(8).map((i) => (
            <g key={i}>
              <line
                x1={x(xmin)}
                y1={y(i)}
                x2={x(xmax)}
                y2={y(i)}
                stroke={i === 0 ? "#8984a8" : "#dddbea"}
              />
              <text x={x(xmin) - 22} y={y(i) + 5}>
                {i}
              </text>
            </g>
          ))}
          <g clipPath="url(#plot)">
            {prob ? (
              range(n + 1).map((i) => (
                <rect
                  key={i}
                  fill={violet}
                  x={x(i - 0.4)}
                  width={x(0.8) - x(0)}
                  y={y(binomial(n, p, i))}
                  height={y(0) - y(binomial(n, p, i))}
                >
                  <title>
                    {i} successes · {fmt(binomial(n, p, i))}
                  </title>
                </rect>
              ))
            ) : mat ? (
              <>
                {range(21).map((i) => (
                  <g key={i} stroke="#7350d66b" fill="none">
                    <path d={path([map(i - 10, -12), map(i - 10, 12)])!} />
                    <path d={path([map(-12, i - 10), map(12, i - 10)])!} />
                  </g>
                ))}
                <path
                  fill="#866be745"
                  d={path([[0, 0], map(1, 0), map(1, 1), map(0, 1)])! + "Z"}
                />
                {eigen &&
                  [angle, angle + Math.PI / 2].map((k) => (
                    <line
                      key={k}
                      stroke={green}
                      strokeWidth={2}
                      x1={x(8 * Math.cos(k))}
                      y1={y(8 * Math.sin(k))}
                      x2={x(-8 * Math.cos(k))}
                      y2={y(-8 * Math.sin(k))}
                    />
                  ))}
                {[vector, [vx, vy]].map(([r, s], i) => (
                  <line
                    key={i}
                    x1={x(0)}
                    y1={y(0)}
                    x2={x(r)}
                    y2={y(s)}
                    stroke={i ? violet : pink}
                    strokeWidth="4"
                    markerEnd={"url(#arr" + i + ")"}
                  />
                ))}
                {dot(vector, 0)}
              </>
            ) : reg ? (
              <>
                {model && (
                  <>
                    <path
                      d={
                        path(
                          [1, -1].flatMap((sign) =>
                            range(161).map((i) => {
                              const t =
                                sign * (xmin + (i * (xmax - xmin)) / 160);
                              return [
                                t,
                                model.predict(t) + sign * model.margin(t),
                              ] as Point;
                            }),
                          ),
                        )! + "Z"
                      }
                      fill="#705ede26"
                    />
                    <path {...style} d={curve(model.predict)} />
                    {points.map(([i, j], k) => (
                      <line
                        key={k}
                        x1={x(i)}
                        y1={y(j)}
                        x2={x(i)}
                        y2={y(model.predict(i))}
                        stroke={pink}
                        strokeDasharray="4"
                        strokeWidth={2}
                      />
                    ))}
                  </>
                )}
                {points.map(dot)}
              </>
            ) : (
              <>
                <path d={curve(square)} {...style} />
                {riem ? (
                  range(n).map((i) => (
                    <rect
                      key={i}
                      x={x((i * 2) / n)}
                      y={y(square(((i + p) * 2) / n))}
                      width={x(2 / n) - x(0)}
                      height={y(0) - y(square(((i + p) * 2) / n))}
                      stroke={green}
                      fill="#18bca944"
                    />
                  ))
                ) : gd ? (
                  <>
                    <path
                      {...style}
                      stroke={pink}
                      d={path(trace.map((t) => [t, square(t)]))!}
                    />
                    {trace.map((t, i) => (
                      <circle
                        key={i}
                        cx={x(t)}
                        cy={y(t * t)}
                        r={5}
                        fill={pink}
                      />
                    ))}
                  </>
                ) : (
                  <>
                    <path
                      {...style}
                      stroke={green}
                      d={curve((t) => square(a) + slope * (t - a))}
                    />
                    <path
                      {...style}
                      stroke={pink}
                      d={curve((t) => square(a) + 2 * a * (t - a))}
                    />
                    {[a, a + p].map((t) => (
                      <circle
                        key={t}
                        cx={x(t)}
                        cy={y(t * t)}
                        r={7}
                        fill={pink}
                      />
                    ))}
                  </>
                )}
              </>
            )}
          </g>
        </svg>
        <p>{tips[id]}</p>
      </div>
      <aside className="inset flow">
        {mat ? (
          <>
            {slider("a", a, A)}
            {slider(eigen ? "b = c" : "b", b, B)}
            {!eigen && slider("c", c, C)}
            {slider("d", d, D)}
            <p>
              Rows [{a}, {b}] and [{cc}, {d}]<br />
              det = {fmt(a * d - b * cc)}
              <br />
              Rank {a * d === b * cc ? (a || b || cc || d ? 1 : 0) : 2}
            </p>
            {eigen && (
              <p>
                λ = {fmt((a + d + disc) / 2)}, {fmt((a + d - disc) / 2)}
                {!disc ? " · All directions invariant" : ""}
              </p>
            )}
            {slider("Vector x", u, (r) => V([r, v]))}
            {slider("Vector y", v, (r) => V([u, r]))}
            <p>
              Image ({fmt(vx)}, {fmt(vy)})
            </p>
          </>
        ) : reg ? (
          <>
            <select
              aria-label="Point"
              value={selected}
              onChange={(e) => pick(+e.target.value)}
            >
              {points.map((_, i) => (
                <option value={i} key={i}>
                  Point {i + 1}
                </option>
              ))}
            </select>
            {[0, 1].map((k) => (
              <Slider
                key={k}
                label={"xy"[k]}
                v={points[selected][k]}
                min={-5}
                max={5}
                by={0.1}
                set={(r) =>
                  pointsSet(
                    points.map((pt, i) =>
                      i === selected ? (k ? [pt[0], r] : [r, pt[1]]) : pt,
                    ),
                  )
                }
              />
            ))}
            {model ? (
              <p>
                ŷ = {fmt(model.slope)}x + ({fmt(model.intercept)})<br />
                SSE = {fmt(model.sse)}
                <br />
                R² = {model.r2 === null ? "undefined" : fmt(model.r2)}
                <br />
                At x = 1, ŷ = {fmt(model.predict(1))} ± {fmt(model.margin(1))}
              </p>
            ) : (
              "Slope undefined"
            )}
          </>
        ) : prob ? (
          <>
            <Slider label="Trials" v={n} min={1} max={30} set={N} />
            <Slider
              label="Success probability"
              v={p}
              min={0}
              max={1}
              by={0.01}
              set={P}
            />
            <p>
              Binomial mean {fmt(n * p)}
              <br />
              Variance {fmt(n * p * (1 - p))}
            </p>
          </>
        ) : riem ? (
          <>
            <Slider label="Rectangles" v={n} min={1} max={150} set={N} />
            <select
              aria-label="Sample at"
              value={p}
              onChange={(e) => P(+e.target.value)}
            >
              <option value={0}>Left</option>
              <option value={0.5}>Midpoint</option>
              <option value={1}>Right</option>
            </select>
            <p>
              Sum {fmt(integral(n, p))}
              <br />
              Exact 8/3
              <br />
              Error {fmt(integral(n, p) - 8 / 3)}
            </p>
          </>
        ) : gd ? (
          <>
            <Slider
              label="Learning rate"
              v={rate}
              min={0.01}
              max={1.2}
              by={0.01}
              set={Rate}
            />
            <p>
              x = {fmt(last)} · loss {fmt(last * last)}
            </p>
            <div className="row">
              <Action onClick={() => run(!running)}>
                {running ? "Pause" : "Train"}
              </Action>
              <button
                disabled={running || Math.abs(last) > 2.64}
                onClick={advance}
              >
                Step
              </button>
            </div>
            <button onClick={() => show(!three)}>
              {three ? "Hide surface" : "Explore 3D surface"}
            </button>
            {three && <Surface x={last} />}
          </>
        ) : (
          <>
            <Slider label="Point x" v={a} min={-2} max={2} by={0.1} set={A} />
            <Slider
              label="Step h"
              v={p}
              min={0.001}
              max={1}
              by={0.001}
              set={P}
            />
            <p>
              Tangent 2x = {fmt(2 * a)}
              <br />
              Secant 2x + h = {fmt(slope)}
            </p>
          </>
        )}
      </aside>
    </div>
  );
}
function Grid() {
  const [w, W] = useState(world),
    [running, R] = useState(false),
    [alpha, A] = useState(0.4),
    [gamma, G] = useState(0.9),
    [epsilon, E] = useState(0.2),
    [prize, P] = useState(1),
    [speed, S] = useState(5),
    [cell, C] = useState(0);
  const go = () => W((prev) => step(prev, alpha, gamma, epsilon, prize));
  useEffect(() => {
    if (!running) return;
    const t = setInterval(go, 1000 / speed);
    return () => clearInterval(t);
  }, [running, speed, alpha, gamma, epsilon, prize]);
  return (
    <div className="lab">
      <div className="flow">
        <div className="world">
          {w.q.map((r, i) => (
            <button
              key={i}
              className={w.cell === i ? "agent" : ""}
              onClick={() => C(i)}
            >
              {i === 15
                ? "★"
                : i === 5
                  ? "■"
                  : i === 10
                    ? "Pit"
                    : (w.cell === i ? "● " : "") +
                      "↑→↓←"[r.indexOf(Math.max(...r))]}
              <span>
                {i} · {fmt(Math.max(...r))}
              </span>
            </button>
          ))}
        </div>
        <p>{w.log}</p>
        <p>
          Q[{cell}] {w.q[cell].map((a, i) => "↑→↓←"[i] + fmt(a)).join(" · ")}
        </p>
        <p>
          Episodes {w.episodes} · Last return {fmt(w.returns.at(-1) ?? 0)}
        </p>
        <svg className="plot" viewBox="0 0 420 90">
          <path stroke="#aaa" d="M0 43h420" />
          <polyline
            stroke="#7250d5"
            fill="none"
            strokeWidth="2"
            points={w.returns
              .map((v, i) => i * 6 + "," + (43 - 8 * v))
              .join(" ")}
          />
        </svg>
      </div>
      <aside className="inset flow">
        <div className="row">
          <Action onClick={() => R(!running)}>
            {running ? "Pause" : "Train"}
          </Action>
          <button disabled={running} onClick={go}>
            Step
          </button>
        </div>
        <Slider label="Steps per second" v={speed} set={S} min={1} max={50} />
        <Slider
          label="Learning rate"
          v={alpha}
          set={A}
          min={0.05}
          max={1}
          by={0.05}
        />
        <Slider label="Discount" v={gamma} set={G} min={0} max={1} by={0.05} />
        <Slider
          label="Exploration"
          v={epsilon}
          set={E}
          min={0}
          max={1}
          by={0.01}
        />
        <Slider label="Goal reward" v={prize} set={P} min={1} max={5} />
        <p>{tips.gridworld}</p>
      </aside>
    </div>
  );
}
export function Laboratory({ id }: { id: Lab }) {
  const [version, reset] = useState(0);
  if (!Object.hasOwn(labs, id))
    return (
      <>
        <PageTitle
          title="Laboratory"
          sub="Eight experiments with live calculations."
        />
        <div className="panel grid2">
          {Object.entries(labs).map(([k, v], i) => (
            <Link href={"/laboratory/" + k} className="pathcard" key={k}>
              <span className="eyebrow">Experiment 0{i + 1}</span>
              <h3>{v} →</h3>
              <small>{tips[k as Lab].split(". ")[0]}</small>
            </Link>
          ))}
        </div>
      </>
    );
  return (
    <>
      <PageTitle title={labs[id]} back={["/laboratory", "All experiments"]} />
      <div className="panel flow">
        <button className="secondary" onClick={() => reset(version + 1)}>
          Reset experiment
        </button>
        {id === "gridworld" ? (
          <Grid key={version} />
        ) : (
          <Graph key={version} id={id} />
        )}
        <details>
          <summary>Related lessons</summary>
          {lessons
            .filter((l) => l.lab === id)
            .map((l) => (
              <Topic key={l.id} id={l.id} />
            ))}
        </details>
      </div>
    </>
  );
}
