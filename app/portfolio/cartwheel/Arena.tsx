import { memo, useId } from "react";
import {
  endpoints,
  globalPoint,
  feet,
  type Result,
  type Joint,
} from "./environment";

// All screen geometry is original vector artwork. Pose and contact pads use
// the same world coordinates as the simulator, even without WebGL.
const Room = memo(function Room({ id }: { id: string }) {
  const fill = (k: string) => "url(#" + id + k + ")";
  return (
    <g>
      <defs>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor="#6555b6" />
          <stop offset=".32" stopColor="#ad99ee" />
          <stop offset=".63" stopColor="#ffb4d1" />
          <stop offset=".9" stopColor="#ffe2a8" />
        </linearGradient>
        <linearGradient id={id + "glass"} x2=".2" y2="1">
          <stop stopColor="#fff5f9" />
          <stop offset=".48" stopColor="#e4cdf8" />
          <stop offset="1" stopColor="#a28ace" />
        </linearGradient>
        <linearGradient id={id + "mat"} x2="0" y2="1">
          <stop stopColor="#55bed1" />
          <stop offset=".14" stopColor="#9df1e9" />
          <stop offset="1" stopColor="#6ec3df" />
        </linearGradient>
        <linearGradient id={id + "orb"} x2="0" y2="1">
          <stop stopColor="#fff0bb" />
          <stop offset=".9" stopColor="#ff8aaa" />
        </linearGradient>
        <radialGradient id={id + "glow"}>
          <stop stopColor="#fff6b6" />
          <stop offset="1" stopColor="#ffd3cd" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={id + "grid"}
          width="46"
          height="46"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 46V0H46"
            stroke="#fff"
            opacity=".22"
            fill="none"
            strokeWidth="2"
          />
        </pattern>
        <pattern
          id={id + "scan"}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0H4" stroke="#332471" opacity=".13" />
        </pattern>
        <g id={id + "cloud"} fill="#fff4e6">
          <ellipse rx="114" ry="18" />
          <circle cx="-42" cy="-9" r="34" />
          <circle cx="5" cy="-18" r="49" />
          <circle cx="53" cy="-6" r="31" />
          <ellipse cy="6" rx="118" ry="14" fill="#ffd9e7" />
        </g>
        <path
          id={id + "star"}
          d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12"
          fill="#fffacc"
        />
      </defs>
      <rect width="960" height="460" fill={fill("sky")} />
      <circle cx="668" cy="169" r="195" fill={fill("glow")} />
      <g transform="translate(666 151) rotate(-19)">
        <circle r="81" fill={fill("orb")} stroke="#ffeacf" strokeWidth="3" />
        <path
          d="M-76-17Q-180 4-120 15T81 21Q194 6 75-17"
          fill="none"
          stroke="#fff1df"
          strokeWidth="10"
        />
        <path
          d="M-74-26Q-190-8-132 18T90 29Q202 6 76-24"
          fill="none"
          stroke="#ffe8fd"
          strokeWidth="2"
        />
      </g>
      {Array.from({ length: 41 }, (_, i) => (
        <use
          key={i}
          href={"#" + id + "star"}
          transform={
            "translate(" +
            ((i * 197) % 956) +
            " " +
            (36 + ((i * 129) % 223)) +
            ") scale(" +
            (0.19 + (i % 6) * 0.12) +
            ")"
          }
        />
      ))}
      {[
        [40, 190, 1.6],
        [169, 244, 1.22],
        [335, 152, 0.47],
        [471, 247, 1.35],
        [728, 262, 1.2],
        [890, 211, 1.25],
        [954, 135, 0.84],
      ].map(([x, y, s], i) => (
        <use
          key={i}
          href={"#" + id + "cloud"}
          transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
        />
      ))}
      <g transform="translate(320 255)">
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i} transform={"translate(" + i * 6 + " " + -i * 6.7 + ")"}>
            <rect width="57" height="6" fill="#ae8ad6" />
            <rect width="57" height="2.7" fill="#fff8cd" />
          </g>
        ))}
        <path
          d="M126-134v-39q0-20 19-20t19 20v39Z"
          fill="#fff8cb"
          stroke="#fff"
          strokeWidth="4"
        />
        <circle cx="155" cy="-157" r="2.4" fill="#e39ade" />
      </g>
      <path
        d="M0 246 Q182 272 302 246T552 257 T960 245V330H0Z"
        fill="#ffdbeb"
      />
      <rect width="960" height="340" fill={fill("grid")} opacity=".52" />
      <path
        d="M160 0h60L92 297H32M238 0h17L127 297h-17M830 0h50L752 297h-50"
        fill="#f5edff"
        opacity=".16"
      />
      <g stroke="#645390" strokeWidth="5" fill={fill("glass")}>
        {[82, 267, 504, 765, 915].map((x) => (
          <g key={x}>
            <rect x={x} y="0" width="19" height="317" />
            <path
              d={"M" + (x + 5) + " 0v307"}
              stroke="#fff9ec"
              strokeWidth="4"
            />
          </g>
        ))}
        <path d="M0 309V0H960V307H894V100Q894 56 844 56H120Q66 56 66 110V309Z" />
        <path d="M0 267H960V331H0Z" />
      </g>
      <path d="M0 285H960M0 300H960" stroke="#957cc4" strokeWidth="3" />
      <path d="M0 273H960" stroke="#fff9d7" strokeWidth="5" />
      <path d="M0 317H960V460H0Z" fill="#b9a4ec" />
      {Array.from({ length: 21 }, (_, i) => (
        <path
          d={"M" + i * 48 + " 317l" + (i - 10) * 27 + " 143"}
          key={i}
          stroke="#897dbf"
          strokeWidth="2"
        />
      ))}
      <path
        d="M0 338H960M0 377H960M0 438H960"
        fill="none"
        stroke="#897dbf"
        strokeWidth="2"
      />
      <path
        d="M88 327H872L1021 463H-61Z"
        fill={fill("mat")}
        stroke="#624380"
        strokeWidth="6"
      />
      <path
        d="M91 336H869L988 452H-28Z"
        fill="none"
        stroke="#d5ffef"
        strokeWidth="5"
      />
      {Array.from({ length: 10 }, (_, i) => (
        <path
          d={"M" + (143 + i * 75) + " 329l" + (i - 4.5) * 26 + " 130"}
          key={i}
          stroke="#448ca9"
          opacity=".47"
          strokeWidth="2.6"
        />
      ))}
      <path
        d="M55 374H905"
        stroke="#edffff"
        strokeDasharray="11 14"
        strokeWidth="3"
        opacity=".75"
      />
      <path d="M0 419H960" stroke="#317cac" opacity=".35" strokeWidth="3" />
      <g fill="#fff" opacity=".78">
        {[-1, 1].map((s) => (
          <path
            key={s}
            transform={
              "translate(" + (480 + s * 62) + " 406) scale(" + s + " 1)"
            }
            d="M0 0l25 7L0 14l9-7Z"
          />
        ))}
      </g>
      <text
        x="480"
        y="420"
        textAnchor="middle"
        fill="#fff"
        fontFamily="Lilita"
        fontSize="24"
        letterSpacing="4"
        opacity=".9"
      >
        JIL
      </text>
      <g stroke="#624380" strokeWidth="4">
        {[-1, 1].map((s) => (
          <g
            key={s}
            transform={
              "translate(" + (s > 0 ? 960 : 0) + " 0) scale(" + -s + " 1)"
            }
          >
            <rect
              x="-8"
              y="191"
              width="82"
              height="135"
              rx="14"
              fill="#aa8ddc"
            />
            {[0, 1, 2].map((i) => (
              <rect
                x="-14"
                key={i}
                y={276 + i * 25}
                width={131 - i * 11}
                height="27"
                rx="8"
                fill={i === 1 ? "#ff97bc" : "#ffda9d"}
              />
            ))}
            <rect x="14" y="54" width="14" height="128" rx="7" fill="#8bfff4" />
            <circle cx="48" cy="168" r="6" fill="#fffed1" />
          </g>
        ))}
        <rect x="32" y="98" width="109" height="146" rx="14" fill="#fff7d9" />
        <rect
          x="39"
          y="105"
          width="95"
          height="132"
          rx="9"
          fill="#ff9dc2"
          stroke="none"
        />
        <rect x="814" y="181" width="123" height="93" rx="13" fill="#f4dcf9" />
        <rect x="823" y="190" width="105" height="66" rx="9" fill="#383062" />
        <path
          d="M834 227h15l7-19 10 34 10-24 6 9h31"
          stroke="#70ffe4"
          fill="none"
        />
        <path d="M839 265h31m14 0h7" strokeLinecap="round" />
      </g>
      <g textAnchor="middle" fontFamily="Lilita" fill="#592964">
        <text x="86" y="139" fontSize="19">
          TRIAL
        </text>
        <text x="86" y="196" fontSize="65" fill="#fff6cb">
          09
        </text>
        <text x="86" y="220" fontSize="16">
          + ERROR
        </text>
        <rect
          x="322"
          y="13"
          width="316"
          height="55"
          rx="15"
          stroke="#624380"
          strokeWidth="5"
          fill="#ffb2db"
        />
        <rect x="329" y="20" width="302" height="41" rx="10" fill="#443477" />
        <text x="480" y="49" fill="#fff1b9" fontSize="26" letterSpacing="2">
          ✦ ORBIT GYM ✦
        </text>
      </g>
      <rect width="960" height="460" fill={fill("scan")} pointerEvents="none" />
    </g>
  );
});

export function Mascot({ happy = false }: { happy?: boolean }) {
  return (
    <g stroke="#39285f" strokeWidth="4" strokeLinejoin="round">
      <path d="M0-26v-9" strokeWidth="5" />
      <circle cy="-37" r="6" fill="#ff639c" />
      <rect x="-38" y="-10" width="76" height="24" rx="10" fill="#f175ad" />
      <rect x="-32" y="-26" width="64" height="53" rx="22" fill="#c6bff1" />
      <rect
        x="-30"
        y="-24"
        width="60"
        height="43"
        rx="19"
        fill="#fffaf1"
        stroke="none"
      />
      <rect
        x="-25"
        y="-15"
        width="50"
        height="32"
        rx="14"
        fill="#302752"
        strokeWidth="3"
      />
      {[-1, 1].map((k) => (
        <g
          key={k}
          transform={"translate(" + k * 10 + " 0)"}
          strokeLinecap="round"
        >
          <path
            d={happy ? "M-4 1Q0-8 4 1" : "M0-5v8"}
            stroke="#7effed"
            strokeWidth="5"
            fill="none"
          />
          <path d="M-2 10h4" stroke="#fe9ac4" strokeWidth="3" />
        </g>
      ))}
    </g>
  );
}
function Limb({
  root,
  tip,
  arm,
  index,
}: {
  root: Joint;
  tip: Joint;
  arm: boolean;
  index: number;
}) {
  const dx = (tip.x - root.x) * 100,
    dy = (root.y - tip.y) * 100;
  const d = Math.hypot(dx, dy),
    color = index % 2 ? "#fa73af" : "#64e2db";
  return (
    <g
      transform={
        "translate(" +
        root.x * 100 +
        " " +
        -root.y * 100 +
        ") rotate(" +
        (Math.atan2(dy, dx) * 180) / Math.PI +
        ")"
      }
      stroke="#39285f"
      strokeWidth="4"
      strokeLinejoin="round"
    >
      <rect x="-8" y="-8" width={d + 14} height="16" rx="8" fill="#8f84be" />
      <rect x="1" y="-11" width={d * 0.4} height="22" rx="10" fill="#fff8ed" />
      <circle cx={d * 0.46} r="10" fill={color} />
      <rect
        x={d * 0.55}
        y="-12"
        width={d * 0.4}
        height="24"
        rx="10"
        fill="#eee8ff"
      />
      <path
        d={"M" + d * 0.63 + " -6h18"}
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect
        x={d - 13}
        y={arm ? -12 : -16}
        width="23"
        height={arm ? 24 : 32}
        rx="10"
        fill={color}
      />
    </g>
  );
}
export function Arena({
  run,
  index,
  angled,
  insight,
}: {
  run: Result;
  index: number;
  angled: boolean;
  insight: boolean;
}) {
  const id = useId().replaceAll(":", ""),
    f = run.frames[Math.min(index, run.frames.length - 1)],
    done = f.tick === run.frames.length - 1;
  const tips = endpoints(f.arm, f.left, f.right);
  const roots = [
    { x: 0.19, y: 0.55 },
    { x: -0.19, y: 0.55 },
    { x: -0.14, y: 0 },
    { x: 0.14, y: 0 },
  ];
  // Orthographic projection of a planar acrobat. At the oblique angle the
  // horizontal axis is foreshortened and recedes across the mat.
  const scale = 88;
  const xOffset = clampOffset(f.x);
  const flat = (p: Joint) => ({
    x: xOffset + scale * p.x,
    y: 375 - scale * p.y,
  });
  const at = flat(f);
  const projection = angled
    ? "matrix(.872 -.083 0 .985 61.44 45.465)"
    : undefined;
  const trajectory = run.frames.slice(0, f.tick + 1).map((v) => flat(v.mid));
  return (
    <svg
      className="cw-scene"
      role="img"
      aria-label={
        "Robot at " +
        Math.round(f.angle) +
        " degrees. Support on " +
        feet[f.support] +
        (done ? ". " + run.outcome : "")
      }
      viewBox="0 0 960 460"
    >
      <Room id={id} />
      <g transform={projection}>
        <ellipse
          cx={at.x}
          cy="382"
          rx="86"
          ry="13"
          fill="#443579"
          opacity=".19"
        />
        {insight && (
          <polyline
            points={trajectory.map((p) => p.x + "," + p.y).join(" ")}
            fill="none"
            stroke="#66409d"
            strokeWidth="5"
            strokeDasharray="6 6"
          />
        )}
        <g
          transform={
            "translate(" +
            at.x +
            " " +
            at.y +
            ") rotate(" +
            f.angle +
            ") scale(" +
            scale / 100 +
            ")"
          }
        >
          {[1, 2, 3, 0].map((j) => (
            <Limb key={j} root={roots[j]} tip={tips[j]} index={j} arm={j < 2} />
          ))}
          <g fill="#f9f2ff" stroke="#39285f" strokeWidth="5">
            <rect
              x="-23"
              y="-36"
              width="46"
              height="44"
              rx="15"
              fill="#8c82c9"
            />
            <rect x="-27" y="-65" width="54" height="50" rx="17" />
            <path
              d="M0-45C-16-60-25-40 0-28C25-40 16-60 0-45Z"
              fill="#f967a6"
              strokeWidth="2.6"
            />
          </g>
          <g transform="translate(0 -88)">
            <Mascot happy={done && run.success} />
          </g>
        </g>
        {insight && (
          <>
            <circle
              cx={flat(f.mid).x}
              cy={flat(f.mid).y}
              r="6"
              fill="#fff099"
              stroke="#55346c"
              strokeWidth="3"
            />
            {tips.map((p, i) =>
              f.contacts & (1 << i) ? (
                <ellipse
                  key={i}
                  cx={flat(globalPoint(f, p)).x}
                  cy="376"
                  rx="20"
                  ry="5"
                  fill="#fff686"
                  stroke="#563060"
                  strokeWidth="2"
                />
              ) : null,
            )}
          </>
        )}
      </g>
      {done && run.success && (
        <g>
          {Array.from({ length: 20 }, (_, i) => (
            <use
              href={"#" + id + "star"}
              key={i}
              transform={
                "translate(" +
                (at.x + (i % 2 ? -1 : 1) * (82 + ((i * 31) % 78))) +
                " " +
                (125 + ((i * 73) % 222)) +
                ") scale(1.1)"
              }
            />
          ))}
        </g>
      )}
      {insight && (
        <g
          fontFamily="monospace"
          fontWeight="bold"
          fontSize="18"
          fill="#fff6cd"
        >
          <rect
            x="18"
            y="15"
            width="199"
            height="46"
            rx="14"
            fill="#302551"
            opacity=".94"
          />
          <text x="33" y="44">
            {Math.round(f.angle)}° · {f.speed.toFixed(1)} rad/s
          </text>
        </g>
      )}
      {done && (
        <g>
          <rect
            x="346"
            y="94"
            width="268"
            height="49"
            rx="20"
            fill={run.success ? "#89ffe5" : "#fff4dc"}
            stroke="#4b3765"
            strokeWidth="4"
          />
          <text
            x="480"
            y="127"
            textAnchor="middle"
            fontFamily="Lilita"
            fill="#402a64"
            fontSize="28"
          >
            {run.success ? "★ Stuck the landing!" : run.outcome}
          </text>
        </g>
      )}
    </svg>
  );
}
function clampOffset(x: number) {
  return Math.max(148 - x * 88, Math.min(191, 818 - x * 88));
}
