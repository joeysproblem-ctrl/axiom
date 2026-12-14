import { Islands, Switches, Paper } from "./Islands";
import { MazeView, type SceneProps } from "./MazeView";
import { Robot, Sky, Star } from "./Art";
import { tiltLimit } from "./cart";
export function Scene(p: SceneProps) {
  const c = p.model.config;
  if (c.chamber === 3) return <Islands {...p} />;
  if (c.chamber === 4) return <Switches {...p} />;
  if (c.chamber === 6) return <Paper {...p} />;
  if (c.chamber === 2) {
    const [x, v, t, w] = p.obs,
      X = 350 + x * 112,
      L = 128 + c.halfLength * 80;
    return (
      <Sky hue={54}>
        <rect
          x="22"
          y="22"
          width="656"
          height="446"
          rx="24"
          fill="#fffdff18"
          stroke="#fff6"
          strokeWidth="4"
        />
        <path d="M32 364H668L625 414H75Z" fill="#6c528c" />
        <path
          d="M34 365L70 335H630L666 365Z"
          fill="#f6d8ff"
          stroke="#fff9f2"
          strokeWidth="4"
        />
        {Array.from({ length: 25 }, (_, i) => (
          <path
            key={i}
            d={"M" + (350 + (i - 12) * 22.4) + " 365v" + (i % 4 ? 9 : 20)}
            stroke={i === 0 || i === 24 ? "#ff759d" : "#98ffe8"}
            strokeWidth="5"
          />
        ))}
        <g
          className="il-select"
          onClick={() => p.inspect(p.obs)}
          transform={"translate(" + X + " 292)"}
        >
          <path
            d={"M-56 6H56L69 26L56 47H-56L-69 26Z"}
            fill="#f483b1"
            stroke="#4d4276"
            strokeWidth="5"
          />
          <Robot x={-36} y={11} s={0.88} paint="#ff98c6" />
          {[-1, 1].map((d) => (
            <g key={d}>
              <circle
                cx={d * 40}
                cy="49"
                r="16"
                fill="#604985"
                stroke="#aefff6"
                strokeWidth="6"
              />
              <path
                d={"M0 0V-" + L}
                transform={"rotate(" + d * 12 + ")"}
                stroke="#ef588e"
                strokeDasharray="7 6"
                strokeWidth="3"
              />
            </g>
          ))}
          <g transform={"rotate(" + (t * 180) / Math.PI + ")"}>
            <path d={"M0 0V-" + L} stroke="#56477e" strokeWidth="18" />
            <path d={"M0 0V-" + L} stroke="#97ffe7" strokeWidth="10" />
            <Star x={0} y={-L} s={1.45} />
          </g>
          <circle r="14" fill="#fff5c0" stroke="#684975" strokeWidth="5" />
        </g>
        <rect x="108" y="392" width="484" rx="10" height="56" fill="#393460" />
        <text
          x="350"
          y="415"
          textAnchor="middle"
          fill={Math.abs(t) > tiltLimit ? "#ff95c6" : "#baffed"}
          fontSize="18"
          fontFamily="monospace"
        >
          θ {((t * 180) / Math.PI).toFixed(2)}° · x {x.toFixed(2)} m
        </text>
        <text
          x="350"
          y="437"
          textAnchor="middle"
          fill="#fff2f4"
          fontSize="16"
          fontFamily="monospace"
        >
          ω {w.toFixed(2)} rad/s · v {v.toFixed(2)} m/s
        </text>
      </Sky>
    );
  }
  return <MazeView {...p} />;
}
