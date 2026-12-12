import { useEffect, useState, useRef, type MouseEvent } from "react";
import { Camera, ChevronLeft, ChevronRight, Star, Trophy } from "lucide-react";
import { Guy, Glint, Mallet } from "./Guy";
import "./arcade.css";

const cabinets = [
  { name: "Jawbreaker", tag: "Bonk your way to Gigachad." },
  { name: "Mog Shot", tag: "Hit the pose. Farm aura." },
];

function Portrait({ photo = false }: { photo?: boolean }) {
  return (
    <svg viewBox="0 0 360 320" aria-hidden="true" className="cabinet-art">
      <g
        transform={
          photo
            ? "translate(10 -10) rotate(8 180 160)"
            : "translate(-25 4) rotate(-6 180 160)"
        }
      >
        <Guy progress={photo ? 1 : 0} />
      </g>
      {photo ? (
        <g
          transform="translate(23 30)"
          stroke="#371844"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
        >
          <path
            d="M0 42V0H42M268 0H310V42M0 183V225H42M268 225H310V183"
            stroke="#f9f8d2"
          />
          <circle cx="27" cy="28" r="11" fill="#ff3e7c" strokeWidth="3" />
          <Glint x={275} y={107} size={1.65} />
        </g>
      ) : (
        <g transform="translate(298 92) rotate(-28)">
          <Mallet />
        </g>
      )}
      <Glint x={52} y={112} size={1.2} />
      <Glint x={304} y={182} />
    </svg>
  );
}

type ArcadeProps = { onBonk: (streak: number, finish: boolean) => void };
export default function Arcade({ onBonk }: ArcadeProps) {
  const [choice, select] = useState<number | null>(null);
  return (
    <div className="arcade">
      {choice === null ? (
        <>
          <span className="eyebrow">JIL · Looksmaxxing league</span>
          <h1>Arcade</h1>
          <p>Pick a cabinet. All aura, zero science.</p>
          <div className="cabinet-list">
            {cabinets.map(({ name, tag }, i) => (
              <button key={name} onClick={() => select(i)}>
                <span className="portrait-sky">
                  <Portrait photo={i === 1} />
                </span>
                <span className="cabinet-name">
                  <b>
                    {name} <ChevronRight />
                  </b>
                  <small>{tag}</small>
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="game-title">
            <h1>{cabinets[choice].name}</h1>
            <button
              className="back-games"
              onClick={() => select(null)}
              aria-label="Choose another game"
            >
              <ChevronLeft size={18} /> Games
            </button>
          </div>
          {choice === 0 ? <Jawbreaker onBonk={onBonk} /> : <MogShot />}
        </>
      )}
    </div>
  );
}

function useRecord(key: string, score: number, finished: boolean) {
  const [best, record] = useState(0);
  useEffect(() => {
    try {
      record(Number(localStorage.getItem(key)) || 0);
    } catch {}
  }, [key]);
  useEffect(() => {
    if (finished && score > best) {
      record(score);
      try {
        localStorage.setItem(key, String(score));
      } catch {}
    }
  }, [finished, score, best, key]);
  return best;
}

const levels = [
  "Mogbert",
  "Mewing streak",
  "Chadlite",
  "Mog machine",
  "Gigachad",
];
const targets = [
  [114, 171],
  [243, 166],
  [177, 109],
  [127, 194],
  [228, 137],
  [127, 135],
  [183, 218],
  [114, 162],
  [236, 188],
  [180, 98],
  [245, 164],
  [120, 180],
];
const fresh = { hits: 0, score: 0, streak: 0, x: 284, y: 64, points: 0 };

function Jawbreaker({ onBonk }: ArcadeProps) {
  const [round, set] = useState(fresh);
  const { hits, score, streak, x, y, points } = round;
  const done = hits === targets.length;
  const best = useRecord("jil.cabinet.jawbreaker", score, done);
  const stage = Math.floor(hits / 3);
  const [starX, starY] = targets[hits] ?? [0, 0];
  const right = x >= 180;
  function bonk(e: MouseEvent<HTMLButtonElement>, bonus = false) {
    if (done) return;
    const box = e.currentTarget.getBoundingClientRect();
    const dx = e.detail ? ((e.clientX - box.left) * 360) / box.width : 180;
    const dy = e.detail ? ((e.clientY - box.top) * 320) / box.height : 160;
    const combo = bonus ? streak + 1 : 0;
    const points = 100 + Math.min(combo, 5) * 50;
    onBonk(combo, hits + 1 === targets.length);
    set({
      hits: hits + 1,
      score: score + points,
      streak: combo,
      points,
      x: bonus ? starX : Math.max(105, Math.min(255, dx)),
      y: bonus ? starY : Math.max(87, Math.min(213, dy)),
    });
  }
  return (
    <>
      <div className={"machine jawbreaker" + (done ? " maxed" : "")}>
        <div className="points">
          <span>{score} aura</span>
          <span>
            <Trophy size={16} /> Best {best}
          </span>
        </div>
        <div className="portrait-sky">
          <div className="bonk-stage">
            <button
              aria-label="Bonk Mogbert"
              className="bonk-face"
              onClick={(e) => bonk(e)}
              disabled={done}
            >
              <svg viewBox="0 0 360 320" aria-hidden="true">
                <g key={hits} className={hits ? "mog-bounce" : ""}>
                  <Guy progress={hits / targets.length} />
                </g>
                <Glint x={46} y={91} />
                <Glint x={283} y={220} size={0.73} />
                <Glint x={87} y={32} size={0.64} />
                {done ? (
                  <g className="mog-victory">
                    <Glint x={41} y={181} size={1.6} />
                    <Glint x={305} y={104} size={1.95} />
                    <Glint x={275} y={53} size={1.28} />
                  </g>
                ) : null}
                <g
                  key={"mallet" + hits}
                  transform={`translate(${x} ${y}) scale(${right ? 1 : -1} 1)`}
                >
                  {hits > 0 && (
                    <g className="mog-pow">
                      <path
                        d="M-43-4L-18-14L-21-38L-2-22L18-35L15-17L42-12L20 4L29 25L8 18L-7 37L-14 18L-36 22L-21 5Z"
                        fill="#fff9ab"
                        stroke="#ff9332"
                        strokeWidth="3"
                      />
                    </g>
                  )}
                  <g className={hits ? "mallet-hit" : "mallet-rest"}>
                    <g transform="rotate(-34) scale(.85)">
                      <Mallet />
                    </g>
                  </g>
                </g>
              </svg>
            </button>
            {!done && (
              <button
                className="bonus"
                aria-label="Bonk the gold star"
                onClick={(e) => bonk(e, true)}
                style={{ left: starX / 3.6 + "%", top: starY / 3.2 + "%" }}
              >
                <Star fill="#ffdc38" stroke="#3b173d" strokeWidth={2.5} />
              </button>
            )}
            {hits > 0 && (
              <output
                key={hits}
                className={"mog-points" + (right ? " left" : "")}
              >
                {streak > 1
                  ? "×" + streak + " streak"
                  : streak
                    ? "Locked in!"
                    : "Bonk!"}
                <b>+{points}</b>
              </output>
            )}
          </div>
        </div>
        <div className="mog-meter">
          <div className="points">
            <span aria-live="polite">{levels[stage]}</span>
            <span>
              {hits} / {targets.length}
            </span>
          </div>
          <div className="mog-bars">
            {targets.map((_, i) => (
              <i className={i < hits ? "lit" : ""} key={i} />
            ))}
          </div>
        </div>
      </div>
      {done ? (
        <div className="mog-result">
          <b role="status">
            {streak === hits ? "Perfect mog!" : "Face card maxed!"} · {score}{" "}
            aura
          </b>
          <button className="j-action" onClick={() => set(fresh)}>
            Play again
          </button>
        </div>
      ) : (
        <p className="arcade-tip">
          Tap his face to swing the mallet. Chain gold stars for bonus aura.
        </p>
      )}
    </>
  );
}

function MogShot() {
  const [state, phase] = useState<"ready" | "play" | "end">("ready");
  const [score, award] = useState(0),
    [mark, point] = useState(0),
    [flash, say] = useState("");
  const best = useRecord("jil.cabinet.1", score, state === "end");
  const start = useRef(0),
    shots = useRef(0);
  function run() {
    award(0);
    say("");
    shots.current = 0;
    start.current = performance.now();
    phase("play");
  }
  useEffect(() => {
    if (state !== "play") return;
    const t = window.setInterval(() => {
      const elapsed = (performance.now() - start.current) * 0.001;
      point(50 + 48 * Math.sin(elapsed * (2.54 + shots.current * 0.27)));
    }, 24);
    return () => clearInterval(t);
  }, [state]);
  function snap() {
    if (state !== "play") return;
    const s = Math.max(0, Math.round(100 - Math.abs(mark - 50) * 4));
    say(
      s > 80
        ? "Face card never declines! +" + s
        : s > 0
          ? "Tagged photo. +" + s
          : "Accidentally opened front camera.",
    );
    award((n) => n + s);
    shots.current++;
    if (shots.current === 7) phase("end");
  }
  return (
    <>
      <div className="machine mog-shot">
        <div className="points">
          <span>Score {score}</span>
          {state === "play" && <span>{shots.current + 1} / 7</span>}
          <span>
            <Trophy size={16} /> Best {best}
          </span>
        </div>
        <div className="selfie">
          <div
            className="selfie-photo"
            style={{
              transform:
                "rotate(" +
                (state === "play" ? (mark - 50) * 0.42 : 0) +
                "deg)",
            }}
          >
            <Portrait photo />
          </div>
          {state !== "play" ? (
            <>
              <b>
                {state === "end" ? "Final score · " + score : "One good angle."}
              </b>
              <button className="j-action" onClick={run}>
                {state === "end" ? "Play again" : "Start game"}
              </button>
            </>
          ) : (
            <>
              <div className="focus-meter">
                <i style={{ left: mark + "%" }} />
              </div>
              <button className="j-action" onClick={snap}>
                <Camera /> Snap
              </button>
            </>
          )}
        </div>
        <div role="status">{flash}</div>
      </div>
      <p className="arcade-tip">
        Snap seven selfies. Aim for the center of the pink bar.
      </p>
    </>
  );
}
