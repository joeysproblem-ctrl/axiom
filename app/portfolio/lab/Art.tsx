import type { ReactNode } from "react";
import type { Chamber } from "./protocol";
export const colors = [
  "#6cebd9",
  "#ffabcf",
  "#afadff",
  "#ffcd8a",
  "#ffe679",
  "#8ad7ff",
];
export const pad = (n: number) => String(n).padStart(2, "0");
export function Robot({
  x = 0,
  y = 0,
  s = 1,
  paint = "#70efe4",
  second = false,
}: {
  x?: number;
  y?: number;
  s?: number;
  paint?: string;
  second?: boolean;
}) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
      stroke="#473569"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <ellipse rx="29" ry="7.5" fill="#4c328446" stroke="none" />
      <path
        d="M-15 -19L-21 -6L-13 -2L-4 -4V-17M6 -14L9 -3L20 -3L23 -6L18 -17"
        fill={paint}
      />
      <path
        d="M-16 -32L-25 -29L-28 -17L-23 -14L-14 -17M16 -32L25 -28L27 -16L19 -14L13 -17"
        fill="#ccbeef"
      />
      <path d="M-16 -40L-17 -19L-11 -12L10 -11L17 -17L16 -38" fill="#fff4ed" />
      <path d="M-16 -32L-8 -28L-8 -12L-17 -17Z" fill="#beb4ed" stroke="none" />
      <path
        d="M-1 -23Q-5 -27 -6 -22Q-6 -19 0 -16Q6 -20 5 -23Q3 -26 -1 -23"
        fill="#ff74ad"
        stroke="none"
      />
      <path d="M0 -64L4 -79" strokeWidth="3" />
      <circle cx="4" cy="-80" r="5" fill="#ff8bbb" />
      <path
        d="M-28 -60L-17 -69L17 -68L27 -61L29 -39L20 -30L-17 -30L-28 -38Z"
        fill="#fff9ea"
      />
      <path
        d="M-28 -60L-20 -54L-19 -39L-13 -31H-18L-28 -38Z"
        fill="#b3acdf"
        stroke="none"
      />
      <path d="M-27 -60L-20 -54L25 -56L17 -66H-15Z" fill="#fff" stroke="none" />
      <rect x="-20" y="-58" width="46" height="24" rx="9" fill="#2f2958" />
      <path d="M-17 -47L-6 -56H13L-15 -41Z" fill="#64589e" stroke="none" />
      <g stroke={paint} strokeLinecap="round" strokeWidth="4" fill="none">
        {second ? (
          <path d="M-10 -45l5 -5 4 5M8 -45l5 -5 4 5" />
        ) : (
          <path d="M-6 -50v8M13 -50v8" />
        )}
      </g>
      <path d="M0 -42q3 4 7 0" stroke="#fff5fe" fill="none" />
      <path d="M-29 -54L-34 -50V-41L-28 -38L-24 -40V-52Z" fill={paint} />
    </g>
  );
}
export function Star({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
      <path
        d="M0 -19L6 -6L20 -4L10 6L12 19L0 13L-12 19L-10 6L-20 -4L-6 -6Z"
        stroke="#a64c82"
        strokeWidth="2"
        fill="#ffb145"
        strokeLinejoin="round"
      />
      <path
        d="M0 -18L5 -6L19 -4L9 4L11 15L0 9L-11 15L-9 4L-19 -4L-5 -6Z"
        fill="#fff581"
      />
      <path d="M0 -18V0L-19 -4L-5 -6Z" fill="#fffee9" />
    </g>
  );
}
function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + s + ")"}>
      <path
        fill="#fff7ee"
        d="M-100 0Q-110 -14 -74 -15Q-63 -42 -24 -36C-21 -92 48 -86 57 -43Q89 -46 94 -18Q135 -14 137 0Z"
      />
      <path
        d="M-100 0Q-80 -19 -50 -12Q3 -38 43 -19Q68 -30 87 -13Q113 -9 137 0L-15 6Z"
        fill="#ffd1e8"
      />
    </g>
  );
}
export function Hall() {
  return (
    <svg
      className="il-hall"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        {(
          [
            ["ceiling", "#534b98", "#bba8f9"],
            ["window", "#838be5", "#ffcee5", "#fff2c1"],
            ["floor", "#ffe3ef", "#b49aea", "#7868bf"],
            ["post", "#f7e6ff", "#aa98ea", "#7067c0"],
          ] as const
        ).map(([id, ...stops]) => (
          <linearGradient
            key={id}
            id={"il-" + id}
            x2={id === "post" ? 1 : 0}
            y2={id === "post" ? 0 : 1}
          >
            {stops.map((v, i) => (
              <stop key={v} offset={i / (stops.length - 1)} stopColor={v} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="il-sun">
          <stop stopColor="#fffac9" />
          <stop offset="1" stopColor="#ffe8f6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#il-window)" />
      <circle cx="708" cy="381" r="440" fill="url(#il-sun)" />
      <circle cx="714" cy="405" r="137" fill="#fffbdc" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Cloud
          key={i}
          x={i * 203}
          y={424 + Math.sin(i * 9) * 64}
          s={0.65 + Math.abs(i - 3) * 0.38}
        />
      ))}
      <path d="M0 454H1440V900H0Z" fill="url(#il-floor)" />
      <path d="M0 0H1440L944 190H496Z" fill="url(#il-ceiling)" />
      {Array.from({ length: 23 }, (_, i) => (
        <path
          key={i}
          d={"M720 397L" + (720 + (i - 11) * 292) + " 915"}
          stroke="#fff7fd"
          opacity=".7"
          strokeWidth="2"
        />
      ))}
      {[456, 471, 491, 522, 569, 634, 735, 880].map((y) => (
        <path
          d={"M0 " + y + "h1440"}
          key={y}
          stroke="#fff"
          opacity=".72"
          strokeWidth="2"
        />
      ))}
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(1440 0) scale(-1 1)" : ""}>
          <path d="M0 0L498 185V456L0 696Z" fill="#765dbc" opacity=".16" />
          <path d="M0 0L510 182V242L0 122Z" fill="#7562a9" />
          <path
            d="M0 92L510 230M0 609L505 447"
            stroke="#93ffef"
            strokeWidth="10"
          />
          <path d="M0 84L510 224M0 598L505 442" stroke="#fff" strokeWidth="3" />
          <path d="M0 692L506 459V423L0 541Z" fill="#988ddd" />
          <path d="M0 679L506 455" stroke="#fedffa" strokeWidth="8" />
          <path d="M0 559L506 428" stroke="#f4f2ff" strokeWidth="14" />
          {[0, 1, 2, 3].map((j) => (
            <g
              key={j}
              transform={
                "translate(" +
                (72 + 531 * (1 - 0.59 ** j)) +
                " " +
                (37 + 172 * (1 - 0.59 ** j)) +
                ") scale(" +
                0.7 ** j +
                ")"
              }
            >
              <path
                d="M-49 -20L43 18L46 543L-39 587Z"
                fill="url(#il-post)"
                stroke="#8973c6"
                strokeWidth="5"
              />
              <path d="M-20 29L-17 516" stroke="#ece8ff" strokeWidth="15" />
              <path d="M-20 29L-17 516" stroke="#fff" strokeWidth="6" />
              <path d="M-50 490L43 464V550L-45 594Z" fill="#6557a9" />
              <path d="M-47 515L43 489" stroke="#ffbbe0" strokeWidth="7" />
              <path
                d="M-30 615L31 584L25 940H-28Z"
                fill="#ffe9fe"
                opacity=".22"
              />
            </g>
          ))}
          <path
            d="M291 0L550 170M490 -10L618 173"
            stroke="#6960b3"
            strokeWidth="19"
          />
          <path
            d="M291 0L550 170M490 -10L618 173"
            stroke="#defff6"
            strokeWidth="8"
          />
          <g transform="translate(208 325)">
            <path d="M-104 50L-21 1L104 51L34 107L-57 109Z" fill="#8273c4" />
            <path d="M-104 50L-12 20L104 51L9 78Z" fill="#c6fff6" />
            <path
              d="M-86 75L-9 105L87 73"
              stroke="#ffd2e9"
              strokeWidth="6"
              fill="none"
            />
            <path d="M-52 49V-21H37V45" fill="#fff2fa" />
            <ellipse cx="-6" cy="-20" rx="46" ry="12" fill="#57ccc3" />
          </g>
          <path
            d="M120 137L201 163L125 414L112 373ZM225 169L243 175L179 430L156 438Z"
            fill="#fff"
            opacity=".19"
          />
        </g>
      ))}
      <g fill="#fff" opacity=".72">
        {Array.from({ length: 41 }, (_, i) => (
          <path
            key={i}
            transform={
              "translate(" +
              ((i * 229) % 1430) +
              " " +
              (130 + ((i * 83) % 440)) +
              ")"
            }
            d="M0 -7L2 -1L6 0L1 2L0 8L-2 1L-6 0L-1 -1Z"
          />
        ))}
      </g>
      <g className="il-float">
        <Robot x={206} y={298} s={1.55} />
      </g>
      <g className="il-float il-late" transform="translate(1230 262)">
        <Star x={0} y={-20} s={2.9} />
      </g>
      <g transform="translate(720 398)">
        <rect
          x="-112"
          y="-26"
          width="224"
          height="52"
          rx="18"
          fill="#63528b"
          stroke="#fff2fb"
          strokeWidth="6"
        />
        <text
          textAnchor="middle"
          y="6"
          fontSize="17"
          fontFamily="monospace"
          fill="#b7fff0"
        >
          Gₜ = rₜ + γ Gₜ₊₁
        </text>
      </g>
    </svg>
  );
}
export function Badge({ id }: { id: Chamber }) {
  const c = colors[id - 1];
  return (
    <svg viewBox="0 0 168 112" aria-hidden="true">
      <path fill="#ffffff5e" d="M0 56L58 0H89L0 88ZM98 0H112L0 108V96Z" />
      <ellipse cx="84" cy="97" rx="70" ry="13" fill="#67459758" />
      <ellipse cx="84" cy="91" rx="70" ry="13" fill="#fff4ec" />
      <ellipse cx="84" cy="90" rx="62" ry="10" fill={c} />
      {id === 1 ? (
        <>
          <path
            d="M29 83V52H60V68H44V85ZM134 82V46H100V62H118V82Z"
            fill="#8271bb"
            stroke="#fff8fa"
            strokeWidth="3"
          />
          <Robot x={85} y={94} s={0.97} />
        </>
      ) : id === 2 ? (
        <>
          <rect x="18" y="87" width="132" height="6" fill="#49396b" />
          <Robot x={65} y={76} s={0.65} paint={c} />
          <path d="M92 76L119 14" stroke="#483f72" strokeWidth="8" />
          <circle
            cx="119"
            cy="14"
            r="11"
            fill="#fff5ac"
            stroke="#4e3264"
            strokeWidth="3"
          />
          <rect
            x="36"
            y="69"
            rx="9"
            width="72"
            height="17"
            fill="#ff8eab"
            stroke="#593574"
            strokeWidth="3"
          />
        </>
      ) : id === 3 ? (
        <>
          <path
            d="M23 77H66V89H23ZM96 59H144V71H96Z"
            fill="#645299"
            stroke="#fff1ee"
            strokeWidth="4"
          />
          <Robot x={76} y={54} s={0.58} paint="#ffc3db" />
          <Star x={126} y={36} s={0.7} />
        </>
      ) : id === 4 ? (
        <>
          <Robot x={54} y={93} s={0.83} />
          <Robot x={111} y={94} s={0.85} second paint="#ff90c8" />
        </>
      ) : id === 5 ? (
        <>
          <Star x={63} y={56} s={1.85} />
          <Star x={118} y={30} s={0.83} />
          <Star x={118} y={76} s={0.68} />
        </>
      ) : (
        <g stroke="#624776" strokeWidth="2" strokeLinejoin="round">
          <path d="M10 33L78 52L149 14L117 71L78 95L38 80Z" fill="white" />
          <path d="M78 95L92 37L117 71Z" fill="#ad93ef" />
          <path d="M78 95L61 53L21 21L49 23L94 60Z" fill="#ff9ec9" />
        </g>
      )}
    </svg>
  );
}
export function Sky({
  children,
  hue = 0,
}: {
  children: ReactNode;
  hue?: number;
}) {
  return (
    <svg
      className="il-sky"
      viewBox="0 0 700 490"
      role="group"
      aria-label="Observation window"
    >
      <defs>
        <linearGradient id="il-day" x2="0" y2="1">
          <stop stopColor="#7567cb" />
          <stop offset=".46" stopColor="#e5abe4" />
          <stop offset=".74" stopColor="#ffd7b6" />
          <stop offset="1" stopColor="#c4a0da" />
        </linearGradient>
      </defs>
      <g style={{ filter: "hue-rotate(" + hue + "deg)" }}>
        <rect width="700" height="490" fill="url(#il-day)" />
        <circle cx="560" cy="122" r="68" fill="#fff1b9" />
        <ellipse
          cx="560"
          cy="122"
          rx="103"
          ry="12"
          transform="rotate(-19 560 122)"
          stroke="#fff5cf"
          fill="none"
          strokeWidth="3"
        />
        <Cloud x={10} y={169} s={1.4} />
        <Cloud x={628} y={177} s={0.77} />
        <Cloud x={632} y={419} s={1.27} />
        <Cloud x={11} y={392} s={0.89} />
        <path
          d="M0 338Q96 295 202 344T474 328T700 324V490H0"
          fill="#ca91d1"
          opacity=".46"
        />
      </g>
      {Array.from({ length: 31 }, (_, i) => (
        <path
          key={i}
          transform={
            "translate(" + ((i * 157) % 700) + " " + ((i * 127) % 387) + ")"
          }
          d="M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z"
          fill="#fffbe2"
        />
      ))}
      {children}
    </svg>
  );
}
