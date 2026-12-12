import { useState, useEffect, useRef } from "react";
import {
  Camera,
  Candy,
  Hammer,
  Sparkles,
  Star,
  Wind,
  Scissors,
} from "lucide-react";

const cabinets = [
  {
    name: "Jawbreaker",
    icon: Candy,
    tag: "Candy, meet mallet.",
    rules:
      "Bonk the striped candy as it pops up. Spare the mirrors or lose a point.",
  },
  {
    name: "Mog Shot",
    icon: Camera,
    tag: "One good angle.",
    rules:
      "Snap a selfie when the marker hits pink. Closer to the center scores more.",
  },
  {
    name: "Hairline Hotline",
    icon: Scissors,
    tag: "Defend the blowout.",
    rules:
      "Repeat the salon’s ridiculous styling routine in order. Each combo adds a move.",
  },
];
const styling = ["Fluff", "Pose", "Slay"];
const icons = [Wind, Star, Sparkles];
function scoreKey(id: number) {
  return "jil.cabinet." + id;
}
export default function Arcade() {
  const [choice, select] = useState<number | null>(null);
  return (
    <div className="arcade">
      <span className="eyebrow">JIL · Looksmaxing league</span>
      <h1>Arcade</h1>
      {choice === null ? (
        <>
          <p>All the aura. Zero scientific backing.</p>
          <div className="cabinet-list">
            {cabinets.map(({ name, tag, icon: Icon }, i) => (
              <button key={name} onClick={() => select(i)}>
                <span>
                  <Icon />
                </span>
                <b>{name}</b>
                <small>{tag}</small>
              </button>
            ))}
          </div>
        </>
      ) : (
        <Game id={choice} back={() => select(null)} />
      )}
    </div>
  );
}
function Game({ id, back }: { id: number; back: () => void }) {
  const game = cabinets[id];
  const [score, award] = useState(0),
    [best, record] = useState(0),
    [state, phase] = useState<"ready" | "play" | "end">("ready");
  const [seconds, count] = useState(20),
    [tile, place] = useState(4),
    [flash, say] = useState(""),
    [mark, point] = useState(0);
  const [sequence, queue] = useState<number[]>([]),
    [step, next] = useState(-1),
    [seen, light] = useState(-1);
  const start = useRef(0),
    shots = useRef(0),
    since = useRef(0);
  useEffect(() => {
    try {
      record(Number(localStorage.getItem(scoreKey(id))) || 0);
    } catch {}
  }, [id]);
  useEffect(() => {
    if (state === "end" && score > best) {
      record(score);
      try {
        localStorage.setItem(scoreKey(id), String(score));
      } catch {}
    }
  }, [id, score, best, state]);
  function run() {
    award(0);
    say("");
    count(20);
    next(-1);
    shots.current = 0;
    start.current = performance.now();
    since.current = 0;
    queue([Math.floor(Math.random() * 3), Math.floor(Math.random() * 3)]);
    phase("play");
  }
  function scatter() {
    place((k) => (k + 1 + Math.floor(Math.random() * 8)) % 9);
  }
  useEffect(() => {
    if (state !== "play") return;
    if (id === 2) {
      next(-1);
      say("Watch carefully");
      const timers = sequence.map((k, i) =>
        window.setTimeout(() => light(k), 360 + i * 740),
      );
      sequence.forEach((_, i) =>
        timers.push(window.setTimeout(() => light(-1), 903 + i * 740)),
      );
      timers.push(
        window.setTimeout(
          () => {
            say("Your turn");
            next(0);
          },
          260 + sequence.length * 740,
        ),
      );
      return () => timers.forEach(clearTimeout);
    }
    const t = window.setInterval(
      () => {
        const elapsed = (performance.now() - start.current) * 0.001;
        if (id === 0) {
          count(Math.max(0, Math.ceil(20 - elapsed)));
          if (elapsed >= 20) phase("end");
          if (elapsed - since.current > 0.93) {
            scatter();
            since.current = elapsed;
          }
        } else
          point(50 + 48 * Math.sin(elapsed * (2.54 + shots.current * 0.27)));
      },
      id === 1 ? 24 : 60,
    );
    return () => clearInterval(t);
  }, [id, state, sequence]);
  function bonk(i: number) {
    if (i === tile) {
      award((n) => n + 1);
      say("Crunch! +1");
      scatter();
      since.current = (performance.now() - start.current) * 0.001;
    } else {
      award((n) => Math.max(0, n - 1));
      say("Seven years of bad angles. −1");
    }
  }
  function snap() {
    if (state !== "play") return;
    const s = Math.max(0, Math.round(100 - Math.abs(mark - 50) * 4));
    say(
      s > 80
        ? "Cover model! +" + s
        : s > 0
          ? "Tagged photo. +" + s
          : "Accidentally opened front camera.",
    );
    award((n) => n + s);
    shots.current++;
    if (shots.current === 7) phase("end");
  }
  function repeat(k: number) {
    if (step < 0) return;
    if (sequence[step] !== k) {
      say("The fringe has fallen.");
      phase("end");
      return;
    }
    award((n) => n + 1);
    if (step + 1 < sequence.length) {
      next(step + 1);
      say("Nice! " + (step + 1) + " / " + sequence.length);
      return;
    }
    if (sequence.length >= 8) {
      say("Salon royalty.");
      phase("end");
    } else {
      next(-1);
      queue([...sequence, Math.floor(Math.random() * 3)]);
    }
  }
  return (
    <>
      <h2>{game.name}</h2>
      <p>{game.rules}</p>
      <div className="machine">
        <div className="points">
          <span>Score {score}</span>
          <span>Best {best}</span>
          {state === "play" && (
            <span>
              {id === 0
                ? seconds + "s"
                : id === 1
                  ? shots.current + 1 + " / 7"
                  : "Level " + (sequence.length - 1)}
            </span>
          )}
        </div>
        {state !== "play" ? (
          <div className="start-game">
            <game.icon size={58} />
            <b>{state === "end" ? "Final score · " + score : game.tag}</b>
            <button className="j-action" onClick={run}>
              {state === "end" ? "Play again" : "Start game"}
            </button>
          </div>
        ) : id === 0 ? (
          <div className="bonk">
            {Array.from({ length: 9 }, (_, i) => (
              <button
                aria-label={i === tile ? "Bonk candy" : "Mirror " + i}
                key={i}
                onClick={() => bonk(i)}
              >
                {i === tile ? (
                  <>
                    <Candy />
                    <Hammer />
                  </>
                ) : (
                  <i />
                )}
              </button>
            ))}
          </div>
        ) : id === 1 ? (
          <div className="selfie">
            <div
              className="face"
              style={{ transform: "rotate(" + (mark - 50) * 0.5 + "deg)" }}
            >
              •ᴗ•
            </div>
            <div className="focus-meter">
              <i style={{ left: mark + "%" }} />
            </div>
            <button className="j-action" onClick={snap}>
              <Camera /> Snap
            </button>
          </div>
        ) : (
          <div className="combo">
            {styling.map((name, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={i}
                  className={seen === i ? "shine" : ""}
                  disabled={step < 0}
                  onClick={() => repeat(i)}
                >
                  <Icon />
                  {name}
                </button>
              );
            })}
          </div>
        )}
        <div role="status">{flash}</div>
      </div>
      <button className="back-games" onClick={back}>
        ← Choose another game
      </button>
    </>
  );
}
