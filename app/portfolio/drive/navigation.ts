import {
  bounds,
  byId,
  footprintOf,
  stops,
  type Place,
  type Vehicle,
} from "../places";

type Point = Pick<Vehicle, "x" | "z">;
type Stop = (typeof stops)[number];
const blocks = stops.map((s) => ({
  ...s,
  c: Math.cos(s.yaw),
  sin: Math.sin(s.yaw),
}));

function local(p: Point, s: (typeof blocks)[number]) {
  const x = p.x - s.x,
    z = p.z - s.z;
  return { u: x * s.c - z * s.sin, v: z * s.c + x * s.sin };
}

export function entrance(p: Point): Place | undefined {
  for (const s of blocks) {
    const { width: w, depth: h } = footprintOf(s.id);
    if (Math.hypot(p.x - s.park[0], p.z - s.park[1]) < 2.35) return s.id;
    const { u, v } = local(p, s);
    if (Math.abs(u) < w + 0.8 && Math.abs(v) < h + 0.8) return s.id;
  }
}
function parkingSpot(s: Stop) {
  return { x: s.park[0], z: s.park[1] };
}

// The storefronts are rotated rectangles. A segment misses a rectangle
// if their projections are separate on either box axis or the segment normal.
function clear(a: Point, b: Point) {
  return blocks.every((s) => {
    const { width: w, depth: h } = footprintOf(s.id);
    const { u, v } = local(a, s),
      end = local(b, s);
    const dx = end.u - u,
      dz = end.v - v;
    return (
      Math.abs(u + end.u) >= 2 * w + Math.abs(dx) - 1e-6 ||
      Math.abs(v + end.v) >= 2 * h + Math.abs(dz) - 1e-6 ||
      Math.abs(u * dz - v * dx) >= w * Math.abs(dz) + h * Math.abs(dx)
    );
  });
}
const corners = blocks
  .flatMap((s) =>
    [-1, 1].flatMap((i) =>
      [-1, 1].map((j) => {
        const { width: w, depth: h } = footprintOf(s.id);
        const u = i * (w + 0.95),
          v = j * (h + 0.95);
        return { x: s.x + u * s.c + v * s.sin, z: s.z + v * s.c - u * s.sin };
      }),
    ),
  )
  .filter((p) => Math.abs(p.x) <= bounds.x && Math.abs(p.z) <= bounds.z);
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

// Only plan on a tap. Most taps take the direct path. For a blocked
// sightline find the shortest clear path around the shop corners.
function path(start: Point, end: Point): Point[] {
  if (clear(start, end)) return [end];
  const nodes = [start, end, ...corners];
  const costs = nodes.map(() => Infinity),
    prev: number[] = [];
  const visited = new Set<number>();
  costs[0] = 0;
  while (true) {
    let i = -1;
    for (let j = 0; j < nodes.length; j++) {
      if (!visited.has(j) && costs[j] < (costs[i] ?? Infinity)) i = j;
    }
    if (i === -1) return [];
    if (i === 1) break;
    visited.add(i);
    for (let j = 1; j < nodes.length; j++) {
      if (visited.has(j)) continue;
      const cost = costs[i] + distance(nodes[i], nodes[j]);
      if (cost < costs[j] && clear(nodes[i], nodes[j])) {
        costs[j] = cost;
        prev[j] = i;
      }
    }
  }
  const route: Point[] = [];
  for (let i = 1; i !== 0; i = prev[i]) route.unshift(nodes[i]);
  return route;
}

export function routeTo(start: Point, point: Point, place?: Place) {
  const ground = {
    x: Math.max(-bounds.x, Math.min(bounds.x, point.x)),
    z: Math.max(-bounds.z, Math.min(bounds.z, point.z)),
  };
  const id = place ?? entrance(ground);
  const end = id ? parkingSpot(byId(id)) : ground;
  return { id, end, steps: path(start, end) };
}
export type Route = ReturnType<typeof routeTo>;

export function follow(car: Vehicle, route: Route, dt: number) {
  const point = route.steps[0];
  const gap = distance(car, point);
  const turn = Math.atan2(car.x - point.x, car.z - point.z) - car.angle;
  const delta = Math.atan2(Math.sin(turn), Math.cos(turn));
  car.steer = Math.max(-1, Math.min(1, delta * 2));
  car.angle += Math.sign(delta) * Math.min(Math.abs(delta), dt * 4.5);
  // Turn to face each straight section before accelerating along it.
  const speed = Math.min(
    16,
    Math.sqrt(36 * gap),
    Math.max(0, car.speed) + dt * 14,
  );
  car.speed = Math.abs(delta) < 0.2 ? speed : 0;
  const d = Math.min(gap, car.speed * dt);
  if (gap <= d) {
    car.x = point.x;
    car.z = point.z;
    route.steps.shift();
    car.speed = 0;
    car.steer = 0;
  } else {
    car.x += ((point.x - car.x) * d) / gap;
    car.z += ((point.z - car.z) * d) / gap;
  }
  return d;
}
