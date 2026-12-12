export const countdown = 3,
  alexTime = 10.8;
export type Race = {
  phase: "ready" | "count" | "swim" | "finished";
  start: number;
  elapsed: number;
  joey: number;
  alex: number;
  last: number;
  combo: number;
  strokes: number;
};
export function readyRace(): Race {
  return {
    phase: "ready",
    start: 0,
    elapsed: 0,
    joey: 0,
    alex: 0,
    last: -1,
    combo: 0,
    strokes: 0,
  };
}
export function advance(r: Race, now: number): Race {
  if (r.phase === "ready" || r.phase === "finished") return r;
  const elapsed = (now - r.start) / 1000 - countdown;
  if (elapsed < 0) return { ...r, elapsed };
  const alex = Math.min(1, elapsed / alexTime);
  return {
    ...r,
    elapsed: Math.min(elapsed, alexTime),
    alex,
    phase: alex === 1 ? "finished" : "swim",
  };
}
export function stroke(r: Race, now: number): Race {
  const current = advance(r, now);
  const gap = current.elapsed - r.last;
  if (current.phase !== "swim" || gap < 0.18) return current;
  const combo = gap >= 0.34 && gap <= 0.81 ? r.combo + 1 : 0;
  const joey = Math.min(1, r.joey + (combo ? 0.067 : 0.039));
  return {
    ...current,
    joey,
    phase: joey === 1 ? "finished" : "swim",
    combo,
    strokes: r.strokes + 1,
    last: current.elapsed,
  };
}
