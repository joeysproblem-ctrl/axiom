import { Robot, Sky, Star } from "./Art";
import { gaps } from "./course";
import { vertices, targets, distance } from "./fold";
import type { SceneProps } from "./MazeView";

function plate(x: number, y: number, title: string) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <rect
        x="-118"
        y="-17"
        width="236"
        height="34"
        rx="10"
        fill="#393460"
        stroke="#f8defe"
        strokeWidth="2"
      />
      <text
        y="6"
        textAnchor="middle"
        fontFamily="monospace"
        fontSize="17"
        fill="#fff8e0"
      >
        {title}
      </text>
    </g>
  );
}
export function Islands({ model, obs, inspect }: SceneProps) {
  const { course } = model.config,
    holes = gaps[course];
  const [x, h] = obs;
  const fall = !h && holes.includes(x);
  return (
    <Sky hue={-33}>
      {plate(158, 60, "03  /  " + course.toUpperCase())}
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={
            "translate(" + (195 + i * 163) + " " + (134 + 61 * (i % 2)) + ")"
          }
          opacity=".41"
        >
          <path
            d="M-52 60V-26Q0 -100 52 -26V60H27V-19Q0 -56 -27 -19V60Z"
            fill="#fbf3ff"
          />
          <path d="M-80 60H80L35 94H-44Z" fill="#8f79c4" />
        </g>
      ))}
      {Array.from({ length: 11 }, (_, i) => {
        const gap = holes.includes(i);
        return (
          <g key={i} transform={"translate(" + (55 + i * 59) + " 308)"}>
            {gap ? (
              <>
                <path
                  d="M-28 87L-21 62L-11 77L0 53L12 79L22 60L28 87Z"
                  fill="#db508f"
                  stroke="#ffe7ea"
                  strokeWidth="3"
                />
                <text y="116" fill="#713b79" fontSize="25" textAnchor="middle">
                  ×
                </text>
              </>
            ) : (
              <>
                <path d="M-29 0H29L28 29L10 64L-16 49L-29 27Z" fill="#795dc2" />
                <path d="M-29 18L3 32L10 64L-16 49Z" fill="#a48ae1" />
                <path d="M-29 0L-15 -15H37L29 0V16H-29Z" fill="#b3a2fd" />
                <path
                  d="M-29 0L-15 -15H37L29 0Z"
                  stroke="#fff8eb"
                  strokeWidth="3"
                  fill="#92ffed"
                />
                <circle cy="25" r="5" fill="#ffe3a9" />
                {i === 10 && (
                  <>
                    <path
                      d="M0 -7V-111L-46 -95L0 -73"
                      fill="#fb6fac"
                      stroke="#5c407e"
                      strokeWidth="4"
                    />
                    <Star x={0} y={-116} s={0.75} />
                  </>
                )}
              </>
            )}
          </g>
        );
      })}
      <g className="il-select" onClick={() => inspect(obs)}>
        <Robot
          x={55 + 59 * x}
          y={fall ? 377 : 304 - h * 95}
          s={0.93}
          paint="#fc94ca"
        />
      </g>
    </Sky>
  );
}
export function Switches({ obs, inspect }: SceneProps) {
  return (
    <Sky hue={-71}>
      {plate(350, 51, "04  /  DUAL CIRCUIT")}
      {[0, 1].map((i) => {
        const color = i ? "#ff96ba" : "#66edda",
          on = obs[i] === obs[i + 2];
        return (
          <g key={i} transform={"translate(0 " + (200 + i * 175) + ")"}>
            <path d="M61 0L105 -30H630V20L581 55H61Z" fill="#7161a9" />
            <path
              d="M61 0L105 -30H630L581 6L61 9Z"
              fill="#ffefff"
              stroke="#fff5f9"
              strokeWidth="4"
            />
            <path
              d="M65 33H574L612 7"
              fill="none"
              stroke={on ? "#fff8ab" : color}
              strokeWidth="8"
            />
            {Array.from({ length: 5 }, (_, j) => (
              <g key={j} transform={"translate(" + (136 + 104 * j) + " -7)"}>
                <ellipse
                  rx="47"
                  ry="15"
                  fill={j === obs[i + 2] ? (on ? "#fff091" : color) : "#d2c5f3"}
                  stroke={j === obs[i + 2] ? "#614684" : "#a99ed7"}
                  strokeWidth="3"
                />
                {j === obs[i + 2] && (
                  <>
                    <path d="M-38 0V-70H38V0" fill={color} opacity=".28" />
                    <Star x={0} y={-64} s={1.04} />
                  </>
                )}
                <text
                  x="0"
                  y="57"
                  fill="#fff"
                  fontSize="16"
                  textAnchor="middle"
                >
                  {j}
                </text>
              </g>
            ))}
            <g className="il-select" onClick={() => inspect(obs)}>
              <Robot
                x={136 + 104 * obs[i]}
                y={-6}
                s={1.11}
                paint={color}
                second={!!i}
              />
            </g>
            <rect
              x="587"
              y="-94"
              rx="11"
              height="52"
              width="78"
              fill="#483c70"
              stroke={color}
              strokeWidth="4"
            />
            <text
              x="626"
              textAnchor="middle"
              y="-60"
              fontFamily="monospace"
              fontSize="21"
              fill={color}
            >
              RX {["0", "1", "–"][obs[i + 4]]}
            </text>
          </g>
        );
      })}
    </Sky>
  );
}
function Sheet({ angles, guide }: { angles: number[]; guide: boolean }) {
  const v = vertices(angles);
  function point(i: number, d: number) {
    const [x, h] = v[i];
    return [350 + x * 134 + d * 69, 247 - h * 126 + d * 92 + x * 20];
  }
  return (
    <g
      strokeLinejoin="round"
      strokeWidth={guide ? 3 : 4}
      strokeDasharray={guide ? "8 7" : undefined}
      stroke={guide ? "#fcf6a2" : "#463671"}
    >
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <polygon
            points={[
              point(i, -0.5),
              point(i + 1, -0.5),
              point(i + 1, 0.5),
              point(i, 0.5),
            ].join(" ")}
            fill={guide ? "none" : ["#ffabd5", "#fff6eb", "#87eeed"][i]}
          />
          {!guide && (
            <path
              d={"M" + point(i, -0.5) + "L" + point(i + 1, 0.5)}
              stroke="#8a65bb"
              strokeDasharray="6 4"
              strokeWidth="1.5"
              opacity=".5"
            />
          )}
        </g>
      ))}
    </g>
  );
}
export function Paper({ model, obs, inspect }: SceneProps) {
  const { shape } = model.config,
    target = targets[shape];
  return (
    <Sky hue={-18}>
      {plate(350, 43, "06  /  " + shape.toUpperCase())}
      <ellipse cx={353} cy={377} rx={221} ry={46} fill="#9b76be50" />
      <ellipse
        cx={353}
        cy={377}
        rx={236}
        ry={53}
        fill="none"
        stroke="#fff2fa"
        strokeWidth={3}
      />
      <g className="il-select" onClick={() => inspect(obs)}>
        <Sheet angles={obs} guide={false} />
        <Sheet angles={target} guide />
        <Robot x={82} y={414} s={0.79} />
      </g>
      {plate(
        350,
        445,
        "RMS " +
          distance(obs, target).toFixed(3) +
          "  /  " +
          obs.map((i) => i * 45 + "°").join(" "),
      )}
    </Sky>
  );
}
