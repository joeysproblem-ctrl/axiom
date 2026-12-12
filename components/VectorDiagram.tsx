import { useState, type PointerEvent } from "react";
export default function VectorDiagram() {
  const [[x, y], set] = useState([3, 4]);
  function drag(e: PointerEvent<SVGSVGElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()!.inverse(),
    );
    const clamp = (v: number) => Math.max(-5, Math.min(5, Math.round(v)));
    set([clamp((pt.x - 180) / 29), clamp((180 - pt.y) / 29)]);
  }
  const a = 180 + 29 * x,
    b = 180 - 29 * y;
  return (
    <section className="inset grid2 items-center">
      <svg
        viewBox="0 0 360 360"
        style={{ touchAction: "none", cursor: "crosshair", width: "100%" }}
        aria-label="Vector from the origin with horizontal and vertical components"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(e);
        }}
        onPointerMove={drag}
      >
        <defs>
          <marker
            id="tip"
            markerWidth="4"
            markerHeight="4"
            refX="3.7"
            refY="2"
            orient="auto"
          >
            <path d="M0 0L4 2L0 4Z" fill="#8659e6" />
          </marker>
        </defs>
        {Array.from({ length: 11 }, (_, i) => {
          const k = 35 + i * 29;
          return (
            <g key={i}>
              <path
                stroke="currentColor"
                opacity={i === 5 ? 0.55 : 0.12}
                d={`M${k} 22v316M22 ${k}h316`}
              />
              <text
                fill="currentColor"
                textAnchor="middle"
                fontSize={13}
                x={k}
                y={354}
              >
                {i - 5}
              </text>
              <text
                fill="currentColor"
                textAnchor="middle"
                fontSize={13}
                x={10}
                y={k + 4}
              >
                {5 - i}
              </text>
            </g>
          );
        })}
        <path
          d={`M180 180H${a}V${b}Z`}
          fill="#8f6eed24"
          strokeDasharray="5 4"
          stroke="#da6193"
          strokeWidth="2.5"
        />
        <line
          x1="180"
          y1="180"
          x2={a}
          y2={b}
          strokeWidth="5"
          stroke="#8659e6"
          markerEnd={x || y ? "url(#tip)" : undefined}
        />
        <circle cx={a} cy={b} r="11" fill="#8859ed33" />
      </svg>
      <div className="flow">
        <h3>Move the tip</h3>
        <p>Drag on the grid. Reverse both signs and compare the lengths.</p>
        <label>
          Horizontal · {x}
          <input
            type="range"
            min={-5}
            max={5}
            value={x}
            onChange={(e) => set([+e.target.value, y])}
          />
        </label>
        <label>
          Vertical · {y}
          <input
            type="range"
            min={-5}
            max={5}
            value={y}
            onChange={(e) => set([x, +e.target.value])}
          />
        </label>
        <b>
          Length = √{x * x + y * y} ≈ {Number(Math.hypot(x, y).toFixed(3))}
        </b>
        <div>
          <button className="secondary" onClick={() => set([-x, -y])}>
            Reverse direction
          </button>
        </div>
      </div>
    </section>
  );
}
