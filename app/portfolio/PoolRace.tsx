import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type RefObject,
} from "react";
import { Map as MapIcon, X, Trophy } from "lucide-react";
import { Club, Portrait } from "./Club";
import { matchId, record, cries, swimResult, profiles } from "./rivalry";
import { advance, readyRace, stroke, countdown } from "./race";
import type { Drive } from "./drive/engine";

export function PoolRace({
  drive,
  live,
  close,
  map,
}: {
  drive: RefObject<Drive | null>;
  live: boolean;
  close: () => void;
  map: () => void;
}) {
  const [race, set] = useState(readyRace);
  const ref = useRef(race);
  const id = useRef("");
  const update = useCallback((next: typeof race) => {
    if (next.phase === "finished" && ref.current.phase !== "finished") {
      record(swimResult(id.current, next.joey === 1, next.elapsed));
    }
    ref.current = next;
    set(next);
  }, []);
  const act = useCallback(() => {
    const now = performance.now();
    if (ref.current.phase === "finished" || ref.current.phase === "ready") {
      id.current = matchId();
      update({
        ...readyRace(),
        phase: "count",
        elapsed: -countdown,
        start: now,
      });
    } else update(stroke(ref.current, now));
  }, [update]);
  useEffect(() => {
    let frame = 0,
      hidden = 0;
    const key = (e: KeyboardEvent) => {
      if (document.querySelector(".club-book[open]")) return;
      if (e.code === "Space" || e.code === "KeyW" || e.code === "ArrowUp") {
        e.preventDefault();
        if (!e.repeat) act();
      }
    };
    const visibility = () => {
      if (document.hidden) hidden = performance.now();
      else if (hidden) {
        ref.current.start += performance.now() - hidden;
        hidden = 0;
      }
    };
    const tick = (now: number) => {
      const r = ref.current;
      if (!hidden && (r.phase === "count" || r.phase === "swim")) {
        update(advance(r, now));
      }
      drive.current?.race(ref.current.joey, ref.current.alex);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      drive.current?.race(0, 0);
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [act, drive, update]);
  const { phase, elapsed, combo } = race;
  const done = phase === "finished";
  const tears =
    done && cries({ rival: "alex", outcome: race.joey === 1 ? "win" : "loss" });
  return (
    <section
      className={"race" + (live ? "" : " flat-race")}
      aria-label="JIL Pool"
    >
      <header>
        <button className="candy" aria-label="Town map" onClick={map}>
          <MapIcon />
        </button>
        <h1>Joey vs. Alex</h1>
        <button className="candy" aria-label="Leave pool" onClick={close}>
          <X />
        </button>
      </header>
      <div className="progress-board">
        {(["alex", "joey"] as const).map((who, i) => (
          <div key={who}>
            <b>{i ? "Joey · You" : "Alex · Boss"}</b>
            <span>
              <i style={{ width: race[who] * 100 + "%" }} />
            </span>
            <output>{Math.round(race[who] * 100)}%</output>
          </div>
        ))}
      </div>
      {(done || phase === "ready") && (
        <>
          <div className="rival-says">
            <Portrait id="alex" cry={tears} />
            <div>
              <b>Alex</b>
              {tears
                ? "I’m such a loser. Is this pool saltwater now?"
                : done
                  ? "You lost to a loser. That makes me… still a loser."
                  : profiles.alex.intro}
            </div>
          </div>
          <div className="pool-club">
            <Club />
          </div>
        </>
      )}
      {!live && (
        <div className="lanes">
          {[race.alex, race.joey].map((v, i) => (
            <div key={i}>
              <span style={{ left: 80 * v + "%" }}>🦆</span>
            </div>
          ))}
        </div>
      )}
      <div className="race-actions">
        <strong role="status">
          {phase === "count" ? (
            Math.ceil(-elapsed)
          ) : done ? (
            <>
              <Trophy />
              {race.joey === 1 ? "You beat the boss!" : "Alex wins this one!"}
            </>
          ) : phase === "ready" ? (
            "Race your boss"
          ) : combo > 1 ? (
            combo + "× rhythm"
          ) : (
            "Go!"
          )}
        </strong>
        <p>
          {done
            ? elapsed.toFixed(2) + " seconds · " + race.strokes + " strokes"
            : "You’re pink. Tap Stroke or press Space about twice a second."}
        </p>
        <button className="j-action" disabled={phase === "count"} onClick={act}>
          {phase === "ready"
            ? "Start race"
            : phase === "count"
              ? "Get ready…"
              : done
                ? "Rematch"
                : "Stroke"}
        </button>
      </div>
    </section>
  );
}
