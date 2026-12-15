import { LockKeyhole, Trophy } from "lucide-react";
import { awards, privateAwards } from "./analytics";
import { joey } from "./profile";
import type { Entry } from "./storage";
import type { Go } from "./stations";
export function Cabinet({ rows, go }: { rows?: Entry[]; go: Go }) {
  const badges = rows ? privateAwards(rows) : awards(joey.lifts);
  return (
    <>
      <div className="fit-banner">
        <div>
          <b>
            {rows ? "My journal" : "Joey’s public records"} ·{" "}
            {badges.filter((b) => b.earned).length} of {badges.length}
          </b>
          <p>
            Plate awards count 45 lb plates per side on a 45 lb bar. Totals sum
            individual bench press, squat and deadlift singles. Only measured
            lifts count.
          </p>
        </div>
        <button onClick={() => go(rows ? "trophy" : "earned")}>
          {rows ? "Joey’s case" : "My awards"}
        </button>
      </div>
      <div className="fit-awards">
        {badges.map((b) => (
          <section key={b.name} data-earned={b.earned}>
            {b.earned ? <Trophy size={44} /> : <LockKeyhole size={38} />}
            <small>{b.earned ? "Earned" : "Locked"}</small>
            <h3>{b.name}</h3>
            <p>{b.rule}</p>
          </section>
        ))}
      </div>
      {rows && (
        <small>
          For single-lift badges, use the exercise names Bench press, Squat and
          Deadlift. Statistician sets require positive loads and 1–12 reps.
        </small>
      )}
    </>
  );
}
export const jerseys = [
  { name: "House pink", color: "#ff91bb", ink: "#913c74", need: -1 },
  { name: "Barbell club", color: "#7de8da", ink: "#286064", need: 3 },
  { name: "Regression team", color: "#c2adff", ink: "#54367e", need: 5 },
  { name: "Mile crew", color: "#9bd9ff", ink: "#2e5885", need: 6 },
];
export function Locker({
  rows,
  index,
  equip,
  go,
}: {
  rows?: Entry[];
  index: number;
  equip: (i: number) => void;
  go: Go;
}) {
  const badges = rows ? privateAwards(rows) : undefined;
  return (
    <>
      <section className="fit-card">
        <h2>Locker 07</h2>
        <p>
          Wear a sweater to change the gym’s header and accent colors for this
          visit. Journal rewards are local to you.
        </p>
        {!rows && (
          <button className="fit-primary" onClick={() => go("closet")}>
            Check private awards
          </button>
        )}
      </section>
      <div className="fit-awards">
        {jerseys.map((j, i) => {
          const badge = badges?.[j.need],
            enabled = i === 0 || badge?.earned;
          return (
            <section key={j.name}>
              <svg viewBox="0 0 160 130" aria-hidden="true">
                <path
                  d="M55 12Q80 27 105 12L130 28L157 84L135 96L116 65L119 118Q80 128 41 118L44 65L25 96L3 84L30 28Z"
                  fill={j.color}
                  stroke="#50315f"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
                <path
                  d="M54 14Q80 53 106 14M25 47L11 73M135 47L149 73M44 108Q80 114 116 108"
                  fill="none"
                  stroke="white"
                  strokeWidth="5"
                />
                <text
                  x="80"
                  y="78"
                  fill={j.ink}
                  fontFamily="Lilita"
                  textAnchor="middle"
                  fontSize="28"
                >
                  JIL
                </text>
              </svg>
              <h3>{j.name}</h3>
              <button disabled={!enabled} onClick={() => equip(i)}>
                {index === i
                  ? "Wearing"
                  : enabled
                    ? "Wear in gym"
                    : (badge?.name ?? "Check awards")}
              </button>
            </section>
          );
        })}
      </div>
    </>
  );
}
