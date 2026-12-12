import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { ChevronLeft, Flame, RotateCcw } from "lucide-react";
import { paintCloudCity } from "./cloudCity";
import type { Drive } from "./drive/engine";
import {
  faces,
  initialRoof,
  isLit,
  spinTime,
  type RooftopState,
} from "./hanukkah";
import "./rooftop.css";

function Top({ letter }: { letter: string }) {
  return (
    <svg viewBox="0 0 64 80" aria-hidden="true" className="little-top">
      <g
        transform="rotate(12 32 43)"
        stroke="#372264"
        strokeWidth="3"
        strokeLinejoin="round"
      >
        <rect x="27" y="4" width="10" height="24" fill="#ffda69" rx="4" />
        <path d="M8 53h48L32 76Z" fill="#ffb041" />
        <rect x="8" y="21" width="48" height="38" rx="5" fill="#415deb" />
        <path d="M8 23h48M8 56h48" stroke="#ffda69" strokeWidth="5" />
        <text
          x="32"
          y="49"
          textAnchor="middle"
          fontWeight="bold"
          fontSize="32"
          fill="#fff5ad"
          stroke="none"
        >
          {letter}
        </text>
      </g>
    </svg>
  );
}

// Use the same painted sky and a small illustrated table when WebGL is unavailable.
function FlatRoof({ state }: { state: RooftopState }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    function draw() {
      const w = (el.width = el.clientWidth * 1.5),
        h = (el.height = el.clientHeight * 1.5);
      paintCloudCity(el.getContext("2d")!, w, h);
    }
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="flat-roof" aria-hidden="true">
      <canvas ref={canvas} />
      <div className="flat-table" />
      <svg className="flat-menorah" viewBox="0 0 760 560">
        <defs>
          <linearGradient id="jil-gold">
            <stop stopColor="#ee9946" />
            <stop offset=".42" stopColor="#ffea82" />
            <stop offset="1" stopColor="#ffad39" />
          </linearGradient>
        </defs>
        <g stroke="url(#jil-gold)" fill="none" strokeWidth="18">
          {[1, 2, 3, 4].map((j) => (
            <path
              key={j}
              d={`M${380 - j * 77},214 Q${380 - j * 77},${220 + j * 48} 380,${220 + j * 48} Q${380 + j * 77},${220 + j * 48} ${380 + j * 77},214`}
            />
          ))}
        </g>
        <rect x="365" y="154" width="30" height="373" fill="url(#jil-gold)" />
        <ellipse cx="380" cy="522" rx="110" ry="18" fill="url(#jil-gold)" />
        <circle
          cx="380"
          cy="420"
          r="39"
          fill="#2949b1"
          stroke="#ffdb75"
          strokeWidth="6"
        />
        <path
          d="M380 389L408 436H352Z M380 451L408 404H352Z"
          stroke="#ffdf79"
          strokeWidth="5"
          fill="none"
        />
        {Array.from({ length: 9 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${380 + (i - 4) * 77} ${i === 4 ? 162 : 222})`}
          >
            <rect
              x="-14"
              y="-100"
              width="28"
              height="90"
              rx="5"
              fill={i === 4 ? "#fff2c5" : i % 2 ? "#78e1ff" : "#ceadff"}
            />
            <path d="M-25 -16h50L12 6h-24Z" fill="url(#jil-gold)" />
            <path d="M0 -100v-13" stroke="#40204e" strokeWidth="5" />
            {isLit(i, state.count) && (
              <path
                className="flat-flame"
                d="M0 -111 Q-27 -115 2 -157 Q27 -115 0 -111"
                fill="#fff4ac"
                stroke="#ffba40"
                strokeWidth="5"
              />
            )}
          </g>
        ))}
      </svg>
      <div className={"flat-spin" + (state.spinning ? " turning" : "")}>
        <Top letter={faces[state.face].letter} />
      </div>
    </div>
  );
}

function Shower() {
  return (
    <div className="star-shower" aria-hidden="true">
      {Array.from({ length: 32 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 47) % 116) + 8 + "%",
            top: ((i * 23) % 38) - 4 + "%",
            animationDelay: -i * 0.141 + "s",
          }}
        />
      ))}
    </div>
  );
}
type Props = {
  drive: RefObject<Drive | null>;
  live: boolean;
  count: number;
  setCount: (n: number) => void;
  back: () => void;
};
export function Hanukkah({ drive, live, count, setCount, back }: Props) {
  const [roll, setRoll] = useState(initialRoof);
  const [showSpin, show] = useState(false);
  const leave = useRef<HTMLButtonElement>(null);
  const complete = count === 8;
  const result = faces[roll.face];
  useLayoutEffect(() => {
    const engine = drive.current;
    leave.current?.focus({ preventScroll: true });
    return () => engine?.rooftop(null);
  }, [drive, live]);
  useLayoutEffect(() => {
    if (live) drive.current?.rooftop({ ...roll, count });
  }, [drive, live, count, roll]);
  useEffect(() => {
    if (!roll.spinning) return;
    const timer = window.setTimeout(
      () => setRoll((r) => ({ ...r, spinning: false })),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : spinTime,
    );
    return () => clearTimeout(timer);
  }, [roll.spinning]);
  function light() {
    if (!roll.spinning) show(false);
    if (!complete) setCount(count + 1);
  }
  function spin() {
    if (roll.spinning) return;
    show(true);
    setRoll((r) => ({
      ...r,
      spinning: true,
      spin: r.spin + 1,
      face: Math.floor(Math.random() * 4),
    }));
  }
  return (
    <section
      className={"holiday-roof" + (complete ? " all-lit" : "")}
      aria-label="Hanukkah rooftop"
    >
      {!live && <FlatRoof state={{ ...roll, count }} />}
      {complete && <Shower />}
      <header>
        <button
          className="candy rooftop-back"
          ref={leave}
          onClick={back}
          aria-label="Back to bedroom"
        >
          <ChevronLeft />
          <span>Bedroom</span>
        </button>
        <h1>
          {complete && (
            <span className="gold-jil" aria-hidden="true">
              <svg viewBox="-5 -5 110 102">
                <path
                  d="M50 89C-44 32 17 -26 50 13C83 -26 144 32 50 89Z"
                  fill="#ffcc4a"
                  stroke="#813c64"
                  strokeWidth="5"
                />
                <path
                  d="M13 33Q13 15 30 15"
                  stroke="#fff6c0"
                  strokeLinecap="round"
                  strokeWidth="7"
                  fill="none"
                />
              </svg>
              <b>JIL</b>
            </span>
          )}
          {complete ? "Happy Hanukkah!" : "Hanukkah"}
        </h1>
      </header>
      <button
        className="light-target"
        aria-label="Light the menorah"
        disabled={complete}
        onClick={light}
      />
      <button
        className="spin-target"
        aria-label="Spin the blue dreidel"
        disabled={roll.spinning}
        onClick={spin}
      />
      <footer>
        <div
          className="holiday-result"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {showSpin ? (
            roll.spinning ? (
              "Spinning…"
            ) : (
              <>
                <b>
                  {result.letter} · {result.name}
                </b>{" "}
                {result.message}
              </>
            )
          ) : complete ? (
            "Eight lights. A whole sky of wishes."
          ) : count ? (
            "Night " + count + " of 8"
          ) : (
            "The shamash is glowing."
          )}
        </div>
        <div className="rooftop-actions">
          <button
            className="candy"
            onClick={
              complete
                ? () => {
                    show(false);
                    setCount(0);
                  }
                : light
            }
          >
            {complete ? <RotateCcw /> : <Flame fill="#ff7a49" />}
            {complete ? "Light again" : "Light candle " + (count + 1)}
          </button>
          <button className="candy" disabled={roll.spinning} onClick={spin}>
            <Top letter="ג" />
            Spin dreidel
          </button>
        </div>
      </footer>
    </section>
  );
}
