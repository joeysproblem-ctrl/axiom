import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
  type PointerEvent,
} from "react";
import { Map as MapIcon, Volume2, VolumeX, X, RotateCcw } from "lucide-react";
import { Club, Portrait } from "./Club";
import { profiles, matchId, record, standings, history } from "./rivalry";
import {
  applyRoll,
  clamp,
  deliver,
  hannah,
  isSplit,
  marks,
  opening,
  scores,
  startGame,
  total,
  type Delivery,
  type Game,
  type Mode,
  type Shot,
} from "./bowling";
import { drawLane } from "./lane";
import type { soundscape } from "./sound";
import "./bowling.css";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
type Props = {
  close: () => void;
  map: () => void;
  sound: boolean;
  toggle: () => void;
  music: RefObject<ReturnType<typeof soundscape> | null>;
};
const modes: Mode[] = ["practice", "standard", "expert"];
function Board({ game: g }: { game: Game }) {
  return (
    <table className="bowl-card" aria-label="Bowling scorecard">
      <thead>
        <tr>
          <th>Frame</th>
          {Array.from({ length: 10 }, (_, i) => (
            <th key={i}>{i + 1}</th>
          ))}
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        {g.cards.slice(0, g.mode === "practice" ? 1 : 2).map((card, j) => {
          const sums = scores(card);
          return (
            <tr key={j}>
              <th>{j ? "Hannah" : "Joey"}</th>
              {Array.from({ length: 10 }, (_, i) => (
                <td
                  key={i}
                  className={
                    !g.done && g.frame === i && g.player === j
                      ? "current-frame"
                      : ""
                  }
                >
                  <small>{marks(card[i] ?? []).join(" ")}</small>
                  <b>{sums[i] ?? ""}</b>
                </td>
              ))}
              <th>{total(card)}</th>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
function response(d: Delivery, g: Game) {
  const f = g.cards[g.player][g.frame] ?? [];
  const mark = marks([...f, d.n]).at(-1);
  const split = g.standing.length === 10 && isSplit(d.left);
  const label =
    mark === "X"
      ? "Strike!"
      : mark === "/"
        ? "Spare!"
        : d.gutter !== Infinity
          ? "Gutter!"
          : split
            ? "Split!"
            : d.n + " down";
  const line = g.player
    ? mark === "X"
      ? "Okay, that one felt magical."
      : mark === "/"
        ? "I almost missed that one!"
        : "Oops. I was watching your face."
    : mark === "X"
      ? "Look at you! Can I borrow that shot?"
      : mark === "/"
        ? "You saved it! That was so good."
        : split
          ? "Tricky split. Pick a side, you’ve got this."
          : d.n === 0
            ? "The gutters love you. I do too."
            : d.n >= 8
              ? "That was actually pretty good!"
              : "Try a little more hook. I believe in you.";
  return { label, line };
}
export function Bowling({ close, map, sound, toggle, music }: Props) {
  const [started, play] = useState(false);
  const [game, setGame] = useState(() => startGame("standard", ""));
  const [shot, aim] = useState(opening);
  const [rolling, roll] = useState<Delivery | null>(null);
  const [flash, pop] = useState("");
  const [talk, say] = useState("Aim just off center. Try a little hook!");
  const [last, report] = useState("");
  const [best, updateBest] = useState(
    () => standings(history()).stats.find((s) => s.id === "hannah")!.best,
  );
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    shot: Shot;
    pointer: number;
  } | null>(null);
  const final = game.frame === 9,
    solo = game.mode === "practice",
    finished = game.done;
  const active = started && !finished,
    canBowl = active && !rolling && !game.player;
  const mine = total(game.cards[0]),
    hers = total(game.cards[1]),
    win = !solo && mine > hers;
  function start(mode: Mode) {
    setGame(startGame(mode, matchId()));
    aim(opening);
    roll(null);
    play(true);
    pop("");
    report("");
    say(
      mode === "expert"
        ? "I brought my lucky socks. Both pairs."
        : "You’ve got this… probably.",
    );
  }
  function send(s: Shot) {
    if (!canBowl) return;
    const variation = (Math.random() - 0.5) * (3.6 + Math.abs(s.hook) * 0.032);
    const d = deliver(game.standing, s, variation);
    music.current?.bowl("roll");
    roll(d);
  }
  useEffect(() => {
    if (!game.player || rolling || finished) return;
    const timer = setTimeout(
      () => {
        const d = hannah(game.standing, game.mode === "expert");
        music.current?.bowl("roll");
        roll(d);
      },
      reduced() ? 90 : 580,
    );
    return () => clearTimeout(timer);
  }, [game, rolling, finished, music]);
  useEffect(() => {
    if (!active || !final || !sound) return;
    let beat = 0;
    const id = setInterval(() => {
      if (!document.hidden) music.current?.bowl("final", beat++);
    }, 216);
    return () => clearInterval(id);
  }, [active, final, sound, music]);
  useLayoutEffect(() => {
    const el = canvas.current!,
      c = el.getContext("2d")!;
    let raf = 0,
      progress = 0,
      impact = false,
      begin = performance.now();
    const quiet = reduced();
    const ms = rolling
      ? quiet
        ? 145
        : (game.player ? 850 : 1430) - rolling.shot.power * 3
      : 0;
    function draw() {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(
        devicePixelRatio,
        1.65,
        Math.sqrt(1440000 / (w * h)),
      );
      if (
        el.width !== Math.round(w * ratio) ||
        el.height !== Math.round(h * ratio)
      ) {
        el.width = Math.round(w * ratio);
        el.height = Math.round(h * ratio);
      }
      const zoom =
        rolling && !quiet
          ? 1 + Math.min(1, progress * 1.23) ** 3 * (final ? 0.48 : 0.245)
          : 1;
      c.setTransform(
        ratio * zoom,
        0,
        0,
        ratio * zoom,
        (1 - zoom) * w * 0.5 * ratio,
        (1 - zoom) * h * 0.43 * ratio,
      );
      drawLane(c, w, h, game, shot, rolling, progress);
    }
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    draw();
    if (rolling) {
      const d = rolling,
        reply = response(d, game);
      const impactTime = ms * 0.69,
        settle = ms * 0.31 * (final && !quiet ? 2.35 : 1);
      const end =
        impactTime +
        settle +
        (quiet ? 45 : reply.label === "Strike!" ? 740 : 390);
      function tick(now: number) {
        const time = now - begin;
        const next = Math.min(
          1,
          time < impactTime
            ? time / ms
            : 0.69 + (0.31 * (time - impactTime)) / settle,
        );
        if (next !== progress) {
          progress = next;
          draw();
        }
        if (time >= impactTime && !impact) {
          impact = true;
          pop(reply.label);
          if (d.n)
            music.current?.bowl(
              reply.label === "Strike!" ? "strike" : "hit",
              d.n,
            );
        }
        if (time < end) {
          raf = requestAnimationFrame(tick);
          return;
        }
        const nextGame = applyRoll(game, d);
        if (nextGame.done && !solo) {
          const a = total(nextGame.cards[0]),
            b = total(nextGame.cards[1]);
          record({
            id: game.id,
            at: Date.now(),
            mode: game.mode === "expert" ? "expert" : "standard",
            rival: "hannah",
            outcome: a > b ? "win" : a === b ? "draw" : "loss",
            score: a,
          });
          updateBest((old) => Math.max(a, old ?? 0));
          if (a > b) music.current?.bowl("win");
        }
        report((game.player ? "Hannah" : "Joey") + " · " + reply.label);
        say(reply.line);
        pop("");
        roll(null);
        setGame(nextGame);
      }
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [rolling, game, shot, final, solo, music]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector(".club-book[open]")) return;
      if (e.key === "Escape") {
        close();
        return;
      }
      if (!canBowl || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === "Space" || e.key === "Enter") {
        if (
          e.target instanceof HTMLButtonElement &&
          !e.target.classList.contains("bowl-release")
        )
          return;
        e.preventDefault();
        if (!e.repeat) send(shot);
        return;
      }
      if (e.target instanceof HTMLInputElement && e.key.startsWith("Arrow"))
        return;
      const change: Record<string, [keyof Shot, number]> = {
        ArrowLeft: ["aim", -2],
        ArrowRight: ["aim", 2],
        ArrowDown: ["power", -2],
        ArrowUp: ["power", 2],
        KeyA: ["hook", -3],
        KeyD: ["hook", 3],
      };
      const pair = change[e.code];
      if (!pair) return;
      e.preventDefault();
      const [field, n] = pair;
      aim((s) => ({
        ...s,
        [field]: clamp(s[field] + n, field === "power" ? 20 : -100, 100),
      }));
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function adjust(e: PointerEvent<HTMLCanvasElement>, release = false) {
    const a = drag.current;
    if (!a || a.pointer !== e.pointerId || !canBowl) return;
    const dx = e.clientX - a.x,
      dy = a.y - e.clientY;
    const s = {
      ...a.shot,
      aim: clamp(
        a.shot.aim +
          Math.round((dx * 210) / Math.min(e.currentTarget.clientWidth, 660)),
        -100,
        100,
      ),
      power:
        dy > 12
          ? clamp(
              Math.round(22 + (dy * 185) / e.currentTarget.clientHeight),
              20,
              100,
            )
          : a.shot.power,
    };
    aim(s);
    if (release) {
      drag.current = null;
      if (dy > 28) send(s);
    }
  }
  return (
    <section
      className={"bowl" + (final ? " tenth" : "")}
      aria-label="JIL Bowling — Hannah’s Revenge"
    >
      <header className="bowl-header">
        <button aria-label="Town map" onClick={map}>
          <MapIcon />
        </button>
        <h1>JIL Bowling</h1>
        {active ? (
          <b>
            {solo ? "Practice" : game.mode} ·{" "}
            {final ? "Final frame" : "Frame " + (game.frame + 1)}
          </b>
        ) : (
          <Club label="Trophy cabinet" />
        )}
        <button
          aria-label={sound ? "Mute sound" : "Play sound"}
          onClick={toggle}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button aria-label="Leave bowling" onClick={close}>
          <X />
        </button>
      </header>
      {started && <Board game={game} />}
      <div className="bowl-world">
        <canvas
          ref={canvas}
          aria-label="Lane 4. Drag sideways to aim and swipe up to bowl."
          onPointerDown={(e) => {
            if (!canBowl || e.button !== 0 || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {
              pointer: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              shot,
            };
          }}
          onPointerMove={(e) => adjust(e)}
          onPointerUp={(e) => adjust(e, true)}
          onPointerCancel={() => (drag.current = null)}
        />
        {finished && win && (
          <div className="bowl-shower" aria-hidden="true">
            {Array.from({ length: 30 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 37) % 96) + "%",
                  top: ((i * 13) % 42) + "%",
                  animationDelay: ((i * 0.37) % 1.6) + "s",
                }}
              >
                {i % 3 === 0 ? "♥" : "✦"}
              </i>
            ))}
          </div>
        )}
        {flash && (
          <div
            className={"pin-pop" + (flash === "Strike!" ? " perfect-hit" : "")}
          >
            {flash}
          </div>
        )}
      </div>
      {!active ? (
        <div
          className={"bowl-welcome" + (finished && win ? " bowl-winner" : "")}
        >
          <Portrait id="hannah" />
          <div>
            <h2>
              {!finished
                ? "Hannah’s Revenge"
                : solo
                  ? "Practice complete"
                  : win
                    ? "You beat Hannah!"
                    : hers === mine
                      ? "It’s a tie!"
                      : "Hannah wins!"}
            </h2>
            <p>
              {!finished
                ? "Joey thought he could beat Hannah at bowling. Hannah brought her own shoes."
                : solo
                  ? mine + " points · Practice is unranked."
                  : mine +
                    " – " +
                    hers +
                    " · Best " +
                    best +
                    (win ? " · ★ Hannah’s Nightmare unlocked" : "")}
            </p>
            <p className="bowl-quote">
              Hannah · “
              {!finished
                ? profiles.hannah.intro
                : solo
                  ? "Ready to play me?"
                  : win
                    ? "You did it! I’m so proud. Also, rematch?"
                    : hers === mine
                      ? "We’re twins! One more?"
                      : "Want a rematch? I’ll save our lane."}
              ”
            </p>
          </div>
          <div className="bowl-modes">
            {modes.map((mode) => (
              <button
                key={mode}
                className={mode === "standard" ? "recommended" : ""}
                onClick={() => start(mode)}
              >
                {mode === "standard"
                  ? "Standard"
                  : mode === "expert"
                    ? "Expert"
                    : "Practice"}
                <small>
                  {mode === "standard"
                    ? "Very hard"
                    : mode === "expert"
                      ? "Elite"
                      : "Solo"}
                </small>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="bowl-desk">
          <div className="bowl-chat" role="status">
            <Portrait id={solo ? "joey" : "hannah"} />
            <div>
              <b>
                {game.player
                  ? "Hannah’s turn"
                  : rolling
                    ? "Rolling…"
                    : "Your turn"}
                {last
                  ? "  •  " + last
                  : !rolling
                    ? "  •  Swipe up to roll"
                    : ""}
              </b>
              <span>
                {solo
                  ? "Aim just off center. Try a little hook."
                  : "Hannah · “" + talk + "”"}
              </span>
            </div>
            <small>
              Drag to aim · Swipe up to roll
              <br />← → aim · ↑ ↓ power · A D hook · Space rolls
            </small>
          </div>
          <div className="bowl-tools">
            {(["aim", "power", "hook"] as const).map((k) => (
              <label key={k}>
                {k}{" "}
                <b>
                  {shot[k]}
                  {k === "power" ? "%" : ""}
                </b>
                <input
                  aria-label={k}
                  type="range"
                  min={k === "power" ? 20 : -100}
                  max="100"
                  disabled={!canBowl}
                  value={shot[k]}
                  onChange={(e) =>
                    aim({ ...shot, [k]: Number(e.target.value) })
                  }
                />
              </label>
            ))}
            <button
              disabled={!canBowl}
              aria-label="Reset shot"
              onClick={() => aim(opening)}
            >
              <RotateCcw size={20} />
            </button>
            <button
              className="bowl-release"
              onClick={() => send(shot)}
              disabled={!canBowl}
            >
              {game.player ? "Hannah" : rolling ? "Rolling" : "Bowl!"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
