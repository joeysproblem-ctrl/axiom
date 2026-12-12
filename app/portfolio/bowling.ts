export type Mode = "practice" | "standard" | "expert";
export type Shot = { aim: number; power: number; hook: number };
export const opening: Shot = { aim: 0, power: 72, hook: 0 };
export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
export const pins = Array.from({ length: 10 }, (_, i) => {
  const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2);
  return { x: i - (row * (row + 1)) / 2 - row / 2, z: row * 0.866 };
});
export const rack = pins.map((_, i) => i);
export type Card = number[][];
export function frameDone(f: number[], index: number) {
  if (index !== 9) return f[0] === 10 || f.length === 2;
  return f.length === 3 || (f.length === 2 && f[0] + f[1] < 10);
}
export function fresh(f: number[]) {
  return (
    !f.length ||
    f.at(-1) === 10 ||
    (f.length === 2 && f[0] + f[1] === 10 && f[0] !== 10)
  );
}
export function marks(f: number[]) {
  return f.map((n, i) =>
    (i === 1 || (i === 2 && f[0] === 10)) &&
    f[i - 1] !== 10 &&
    f[i - 1] + n === 10
      ? "/"
      : n === 10
        ? "X"
        : n || "–",
  );
}
// Scores stay blank until the bonus rolls actually exist.
export function scores(card: Card) {
  let total = 0;
  return card.map((f, i) => {
    if (!frameDone(f, i)) return null;
    const bonus = i === 9 ? 0 : f[0] === 10 ? 2 : f[0] + f[1] === 10 ? 1 : 0;
    const next = card.slice(i + 1, i + 3).flat();
    if (next.length < bonus) return null;
    total += [...f, ...next.slice(0, bonus)].reduce((a, b) => a + b, 0);
    return total;
  });
}
export function total(card: Card) {
  return (
    scores(card)
      .filter((n) => n !== null)
      .at(-1) ?? 0
  );
}
export function isSplit(ids: number[]) {
  if (ids.includes(0) || ids.length < 2) return false;
  // A missing pin between two standing pins, or immediately ahead of a pair.
  return ids.some((a) =>
    ids.some((b) => {
      const p = pins[a],
        q = pins[b];
      if (p.x >= q.x) return false;
      return pins.some(
        (m, i) =>
          !ids.includes(i) &&
          m.x > p.x &&
          m.x < q.x &&
          (Math.abs((m.x - p.x) * (q.z - p.z) - (m.z - p.z) * (q.x - p.x)) <
            0.001 ||
            (p.z === q.z &&
              q.x - p.x === 1 &&
              Math.abs(p.z - m.z - 0.866) < 0.001)),
      );
    }),
  );
}
export function pathX(s: Shot, t: number) {
  return s.aim * 0.022 * t + s.hook * 0.011 * t ** 3 * (1.48 - s.power * 0.006);
}
export function gutterAt(s: Shot) {
  for (let i = 1; i <= 100; i++)
    if (Math.abs(pathX(s, i / 100)) > 1.94) return i / 100;
  return Infinity;
}
// Positions in pin spacings. Integrate the short trip through the rack at
// fixed steps, transferring momentum along the contact normal.
export function deliver(ids: number[], s: Shot, variation = 0) {
  const shot = { ...s, aim: s.aim + variation };
  const gutter = gutterAt(shot);
  const bodies = ids.map((id) => ({ ...pins[id], id, vx: 0, vz: 0, hit: -1 }));
  const speed = 5 + s.power * 0.072;
  const ball = {
    x: pathX(shot, 0.95),
    z: -0.85,
    vx: ((pathX(shot, 1) - pathX(shot, 0.95)) * speed) / 0.85,
    vz: speed,
  };
  const frames = [];
  for (let step = 0; step <= 80; step++) {
    for (const p of [ball, ...bodies]) {
      p.x += p.vx / 80;
      p.z += p.vz / 80;
    }
    for (const [i, p] of bodies.entries()) {
      p.vx *= 0.963;
      p.vz *= 0.963;
      for (let j = -1; j < i; j++) {
        if (j < 0 && gutter !== Infinity) continue;
        const other = j < 0 ? ball : bodies[j];
        const dx = p.x - other.x,
          dz = p.z - other.z,
          d = Math.hypot(dx, dz) || 0.001;
        const radius =
          j < 0 ? 0.574 : p.hit >= 0 || bodies[j].hit >= 0 ? 0.63 : 0.395;
        if (d > radius) continue;
        const approach = ((other.vx - p.vx) * dx + (other.vz - p.vz) * dz) / d;
        if (approach < 1.55) continue;
        const impulse = approach * (j < 0 ? 1.27 : 0.83);
        if (p.hit < 0) p.hit = step;
        if (j >= 0 && bodies[j].hit < 0) bodies[j].hit = step;
        p.vx += (impulse * dx) / d;
        p.vz += (impulse * dz) / d;
        other.vx -= ((impulse * dx) / d) * (j < 0 ? 0.19 : 1);
        other.vz -= ((impulse * dz) / d) * (j < 0 ? 0.19 : 1);
      }
    }
    if (step % 2 === 0)
      frames.push({ ball: { ...ball }, pins: bodies.map((p) => ({ ...p })) });
  }
  const left = bodies.filter((p) => p.hit < 0).map((p) => p.id);
  return { shot, gutter, frames, left, n: ids.length - left.length };
}
export type Delivery = ReturnType<typeof deliver>;
// Hannah selects a line, never changes the pin count. Even her misses
// are actual deliveries through the same rack.
export function hannah(ids: number[], expert: boolean, rng = Math.random) {
  const full = ids.length === 10;
  const good = rng() < (full ? (expert ? 0.61 : 0.295) : expert ? 0.95 : 0.68);
  const target = full
    ? good
      ? 10
      : rng() < 0.14
        ? 6
        : rng() < 0.5
          ? 8
          : 9
    : good
      ? ids.length
      : Math.floor(rng() * ids.length);
  let best: Delivery | undefined;
  for (let k = 0; k < 28; k++) {
    const hook = Math.round(rng() * 68 - 34),
      power = Math.round(57 + rng() * 43);
    const x = full
      ? (rng() > 0.5 ? 1 : -1) * (good ? 0.12 + rng() * 0.3 : rng() * 1.13)
      : pins[ids[Math.floor(rng() * ids.length)]].x +
        (rng() - 0.5) * (good ? 0.52 : 2.25);
    const aim = clamp(
      Math.round((x - pathX({ aim: 0, hook, power }, 1)) / 0.022),
      -100,
      100,
    );
    const d = deliver(ids, { aim, power, hook });
    if (!best || Math.abs(d.n - target) < Math.abs(best.n - target)) best = d;
    if (d.n === target) break;
  }
  return best!;
}
export type Game = {
  mode: Mode;
  player: 0 | 1;
  frame: number;
  cards: [Card, Card];
  standing: number[];
  done: boolean;
  id: string;
};
export function startGame(mode: Mode, id: string): Game {
  return {
    mode,
    id,
    player: 0,
    frame: 0,
    cards: [[], []],
    standing: rack,
    done: false,
  };
}
export function applyRoll(g: Game, d: Pick<Delivery, "n" | "left">): Game {
  if (g.done) return g;
  const { player, frame } = g;
  const cards: [Card, Card] = [g.cards[0].slice(), g.cards[1].slice()];
  const f = [...(cards[player][frame] ?? []), d.n];
  cards[player][frame] = f;
  if (!frameDone(f, frame))
    return { ...g, cards, standing: fresh(f) ? rack : d.left };
  const practice = g.mode === "practice";
  return {
    ...g,
    cards,
    standing: rack,
    player: practice || player === 1 ? 0 : 1,
    frame: Math.min(9, frame + (practice || player === 1 ? 1 : 0)),
    done: frame === 9 && (practice || player === 1),
  };
}
