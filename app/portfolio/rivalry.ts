export const profiles = {
  hannah: {
    name: "Hannah",
    sport: "Bowling",
    difficulty: "Very hard",
    intro:
      "You were awfully confident before we started. I saved you the pink ball!",
    trophy: "Hannah’s Nightmare",
    reward: "Disco pin",
    advanced: "expert",
    achievement: "Beat Hannah on Expert",
    lower: false,
  },
  alex: {
    name: "Alex",
    sport: "Swimming",
    difficulty: "10.8 s pace",
    intro: "Eat my bubbles. I’m the fastest loser in this pool.",
    trophy: "Boss of the pool",
    reward: "Alex’s teardrop",
    advanced: "sprint",
    achievement: "Win in under 8 seconds",
    lower: true,
  },
} as const;
export type Rival = keyof typeof profiles;
export type Result = {
  id: string;
  rival: Rival;
  mode: "standard" | "expert" | "swim";
  outcome: "win" | "loss" | "draw";
  score: number | null;
  at: number;
};
export type Reward = { trophy: string; reward: string };
export type Achievement = { label: string; earned: boolean };
export const clubKey = "jil.rivalry.v1.";
export const matchId = () =>
  globalThis.crypto?.randomUUID?.() ?? Date.now() + "-" + Math.random();
export function cries(r: Pick<Result, "rival" | "outcome">) {
  return r.rival === "alex" && r.outcome === "win";
}
export function swimResult(id: string, won: boolean, seconds: number): Result {
  return {
    id,
    rival: "alex",
    mode: "swim",
    outcome: won ? "win" : "loss",
    score: won ? seconds : null,
    at: Date.now(),
  };
}
const memory = new Map<string, Result>();
export function record(r: Result) {
  const key = clubKey + r.id;
  if (memory.has(key)) return false;
  try {
    if (localStorage.getItem(key) !== null) return false;
    localStorage.setItem(key, JSON.stringify(r));
  } catch {
    memory.set(key, r);
  }
  return true;
}
export function history() {
  const all = new Map(memory);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k?.startsWith(clubKey)) continue;
      try {
        const r = JSON.parse(localStorage.getItem(k) ?? "null");
        if (
          r &&
          clubKey + r.id === k &&
          Object.hasOwn(profiles, r.rival) &&
          Number.isFinite(r.at) &&
          ["win", "loss", "draw"].includes(r.outcome) &&
          ["standard", "expert", "swim"].includes(r.mode) &&
          (r.score === null || Number.isFinite(r.score))
        )
          all.set(k, r);
      } catch {
        /* Ignore only the damaged entry. */
      }
    }
  } catch {
    /* Storage blocked. The current tab still has its cabinet. */
  }
  return [...all.values()];
}
export function standings(results: Result[]) {
  const list = [...new Map(results.map((r) => [r.id, r])).values()].sort(
    (a, b) => a.at - b.at,
  );
  const stats = (Object.keys(profiles) as Rival[]).map((id) => {
    const profile = profiles[id],
      games = list.filter((r) => r.rival === id);
    let best: number | null = null,
      wins = 0,
      losses = 0,
      streak = 0,
      longest = 0,
      championships = 0;
    for (const r of games) {
      if (
        r.score !== null &&
        (best === null || (profile.lower ? r.score < best : r.score > best))
      )
        best = r.score;
      if (r.outcome === "win") {
        wins++;
        streak++;
        longest = Math.max(streak, longest);
        if (
          profile.advanced === "expert"
            ? r.mode === "expert"
            : r.score !== null && r.score < 8
        )
          championships++;
      } else {
        streak = 0;
        if (r.outcome === "loss") losses++;
      }
    }
    const achievements: Achievement[] = [
      { label: profile.achievement, earned: championships > 0 },
      { label: "Win twice in a row", earned: longest >= 2 },
    ];
    const prize: Reward | null = wins
      ? { trophy: profile.trophy, reward: profile.reward }
      : null;
    return {
      id,
      profile,
      played: games.length,
      best,
      wins,
      losses,
      draws: games.length - wins - losses,
      streak,
      longest,
      championships,
      achievements,
      prize,
    };
  });
  return { stats, grand: stats.every((s) => s.wins > 0) };
}
