import { useRef, useState } from "react";
import { Trophy, X, Star, Lock } from "lucide-react";
import { history, standings, type Rival } from "./rivalry";
import "./club.css";

// Original paper-cut avatars shared by the town, lane, pool and cabinet.
export function Portrait({
  id,
  cry = false,
}: {
  id: Rival | "joey";
  cry?: boolean;
}) {
  const alex = id === "alex",
    h = id === "hannah";
  const color = alex ? "#57e5df" : h ? "#ff81bf" : "#a397fc";
  return (
    <svg
      className={"club-face" + (cry ? " sob" : "")}
      viewBox="0 0 100 105"
      aria-hidden="true"
    >
      <g stroke="#43224e" strokeWidth="3" strokeLinejoin="round">
        {h && (
          <path
            d="M35 39L19 13 6 24 12 65 3 77 27 76 37 59M65 39L81 13 94 24 88 65 97 77 73 76 63 59"
            fill="#804764"
          />
        )}
        <path fill={color} d="M11 103L18 83 42 70 58 70 82 83 89 103Z" />
        <path fill="#ffe8b3" d="M34 76L50 98 66 76Z" />
        <path fill="#ffbc99" d="M15 29L36 14H68L86 35 81 66 62 81H38L18 65Z" />
        <path stroke="none" fill="#ffdab0" d="M22 40H76L66 71 43 77 24 63Z" />
        <path
          fill={alex ? "#4968bb" : h ? "#743951" : "#542955"}
          d={
            alex
              ? "M13 46L16 21 34 7H66L84 21 88 46 65 36H33Z"
              : "M13 53L9 25 28 10 54 5 83 15 92 37 83 55 72 34 62 42 47 29 20 45Z"
          }
        />
        {alex && (
          <path
            fill={color}
            d="M16 23L44 20 48 26H52L57 20 84 23 78 37 55 37 50 31 45 37 22 37Z"
          />
        )}
        {h && <path fill="#ff89bf" d="M61 17L75 24 88 16 87 35 74 30 62 37Z" />}
        <path
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          d={cry ? "M27 54L38 51 29 47M73 54L62 51 71 47" : "M33 49v5M67 49v5"}
        />
        <path
          strokeLinecap="round"
          fill={cry ? "#ac4876" : "#ff83a1"}
          d={cry ? "M40 70Q48 49 60 70Z" : "M42 61Q50 75 58 61Z"}
        />
        <path
          stroke="#ed867c"
          strokeWidth="5"
          strokeLinecap="round"
          d="M25 59h6M69 59h6"
        />
        {cry && (
          <g className="tears" fill="#72faff" stroke="#4079b3" strokeWidth="2">
            <path d="M29 53L13 72 3 94 19 89 34 54ZM71 53L87 72 97 94 81 89 66 54Z" />
            <circle cx="9" cy="63" r="4" />
            <circle cx="90" cy="66" r="5" />
          </g>
        )}
      </g>
    </svg>
  );
}
export function Club({ label = "Rivalry Club" }: { label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [data, refresh] = useState(() => standings([]));
  return (
    <>
      <button
        className="club-trigger"
        aria-label={label}
        title={label}
        onClick={() => {
          refresh(standings(history()));
          dialog.current?.showModal();
          dialog.current?.scrollTo(0, 0);
        }}
      >
        <Trophy size={19} />
        <span>{label}</span>
      </button>
      <dialog
        ref={dialog}
        className="town-dialog club-book"
        aria-label="JIL Rivalry Club"
        onClick={(e) => {
          e.stopPropagation();
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onCancel={(e) => e.stopPropagation()}
      >
        <div className="sheet">
          <div className="sheet-nav">
            <strong>★ JIL • Trophy cabinet</strong>
            <button
              aria-label="Close club"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <h2>JIL Rivalry Club</h2>
          <div className={"club-crown" + (data.grand ? " unlocked" : "")}>
            <Trophy />{" "}
            <div>
              <b>Grand Champion</b>
              <br />
              {data.grand
                ? "Both rivals defeated. The town is yours!"
                : data.stats.filter((s) => s.wins).length +
                  " / " +
                  data.stats.length +
                  " rivals defeated"}
            </div>
          </div>
          {data.stats.map((s) => (
            <article key={s.id} className="club-member">
              <div className="club-head">
                <Portrait id={s.id} />
                <div>
                  <h3>
                    {s.profile.name} · {s.profile.sport}
                  </h3>
                  <b>{s.profile.difficulty}</b>
                  <div>“{s.profile.intro}”</div>
                </div>
              </div>
              <div className="club-numbers">
                {Object.entries({
                  Matches: s.played,
                  Wins: s.wins,
                  Losses: s.losses,
                  Draws: s.draws,
                  Best:
                    s.best === null
                      ? "—"
                      : s.profile.lower
                        ? s.best.toFixed(2) + "s"
                        : s.best,
                  Streak: s.streak,
                  Longest: s.longest,
                  Titles: s.championships,
                }).map(([key, n]) => (
                  <div key={key}>
                    <b>{n}</b>
                    {key}
                  </div>
                ))}
              </div>
              {s.achievements.map((a) => (
                <div className="club-goal" key={a.label}>
                  <Star size={16} fill={a.earned ? "#ffca35" : "none"} />
                  {a.label}
                  {a.earned ? " ✓" : ""}
                </div>
              ))}
              <div className="club-loot">
                {s.prize ? <Trophy /> : <Lock size={18} />}
                <div>
                  <b>{s.profile.trophy}</b>
                  <br />
                  {s.prize
                    ? "Unlocked • " + s.prize.reward + " badge"
                    : "Win a match to earn this trophy"}
                </div>
                {s.prize && (
                  <svg
                    width="36"
                    height="48"
                    viewBox="0 0 36 48"
                    aria-label={s.prize.reward}
                  >
                    <path
                      stroke="#623164"
                      strokeWidth="2"
                      d={
                        s.id === "alex"
                          ? "M18 3Q50 44 18 45Q-14 44 18 3Z"
                          : "M8 44Q2 34 12 21Q14 17 12 10C9 -1 27 -1 24 10Q22 17 24 21Q34 34 28 44Z"
                      }
                      fill={s.id === "alex" ? "#6ae5ff" : "#ff7ace"}
                    />
                    <path d="M10 28L14 24 17 28 14 33Z" fill="white" />
                  </svg>
                )}
              </div>
            </article>
          ))}
          <small>
            Titles count Expert bowling wins and pool wins under 8 seconds. Swim
            bests use completed crossings. Saved in this browser.
          </small>
        </div>
      </dialog>
    </>
  );
}
