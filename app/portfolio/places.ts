export const stops = [
  {
    id: "gym",
    name: "JIL Gym",
    tag: "Joey’s training journal",
    sign: "GYM",
    x: -15,
    z: 1,
    yaw: 0.73,
    color: "#ff906c",
    ink: "#af395a",
    park: [-3.9, 6],
  },
  {
    id: "arcade",
    name: "The Arcade",
    tag: "Looksmaxxing mini-games",
    sign: "ARCADE",
    x: 15,
    z: 1,
    yaw: -0.73,
    color: "#bc88fc",
    ink: "#6b36a3",
    park: [3.9, 6],
  },
  {
    id: "axiom",
    name: "Axiom",
    tag: "Math & AI learning lab",
    sign: "AXIOM",
    x: -15,
    z: -22,
    yaw: 1.06,
    color: "#84dad4",
    ink: "#235f82",
    park: [-3.9, -18],
  },
  {
    id: "battle",
    name: "Battle Lab",
    tag: "Reinforcement learning",
    sign: "BATTLE LAB",
    x: 15,
    z: -22,
    yaw: -1.06,
    color: "#7baaff",
    ink: "#40469c",
    park: [3.9, -18],
  },
  {
    id: "joey",
    name: "Joey’s Place",
    tag: "Bedroom, projects & love letters",
    sign: "JOEY’S",
    x: 15,
    z: 27,
    yaw: -2.3,
    color: "#ff96bd",
    ink: "#a82662",
    park: [4, 22],
  },
  {
    id: "pool",
    name: "JIL Pool",
    tag: "Race Alex across the pool",
    sign: "POOL",
    x: -15,
    z: 27,
    yaw: 0,
    color: "#58dee0",
    ink: "#136884",
    park: [-4, 22],
  },
  {
    id: "bowling",
    name: "JIL Bowling",
    tag: "Hannah’s Revenge",
    sign: "JIL BOWLING",
    x: 15,
    z: -39,
    yaw: -Math.PI / 2,
    color: "#ffa4db",
    ink: "#653992",
    park: [4, -38],
  },
  {
    id: "intelligence",
    name: "JIL Intelligence Laboratory",
    tag: "Train your own AI",
    sign: "AI LAB",
    x: -15,
    z: -39,
    yaw: Math.PI / 2,
    color: "#95efdf",
    ink: "#514498",
    park: [-4, -38],
  },
  {
    id: "cartwheel",
    name: "The Cartwheel Problem",
    tag: "Teaching AI Acrobatics",
    sign: "CARTWHEEL",
    x: 36.5,
    z: 13.44,
    yaw: -Math.PI / 2,
    color: "#fdaada",
    ink: "#60359b",
    park: [26, 13.44],
  },
] as const;
export type Place = (typeof stops)[number]["id"];
export const github = "https://github.com/joeysproblem-ctrl";
export const hearts = [
  [0, 8],
  [0, -9],
  [0, -27],
  [27, -12],
  [-27, 15],
  [-27, -33],
  [27, 37],
  [-10, 37],
] as const;
export const spawn = { x: 0, z: 19, angle: 0 };
export const bounds = { x: 33, z: 42 };
export type Vehicle = {
  x: number;
  z: number;
  angle: number;
  speed: number;
  steer: number;
};
export function byId(id: Place) {
  return stops.find((s) => s.id === id)!;
}
export function near(x: number, z: number) {
  let best = 15.625,
    id: Place | undefined;
  for (const stop of stops) {
    const distance = Math.hypot(stop.x - x, stop.z - z);
    if (distance < best) {
      best = distance;
      id = stop.id;
    }
  }
  return id;
}
// Keep the open blocks drivable while separating the bumper from solid storefronts.
export const footprint = { width: 7.95, depth: 6.2 };
export function footprintOf(id: Place) {
  return id === "bowling" || id === "intelligence" || id === "cartwheel"
    ? { width: 5.6, depth: 6.2 }
    : footprint;
}
export function move(car: Vehicle, keys: Set<string>, dt: number) {
  const pressed = (name: string) => Number(keys.has(name));
  const steer = pressed("left") - pressed("right"),
    drive = pressed("gas") - pressed("reverse");
  car.steer += (steer - car.steer) * (1 - Math.exp(-dt * 11));
  const brake = keys.has("brake");
  const top = 17;
  if (brake || !drive) {
    car.speed =
      Math.sign(car.speed) *
      Math.max(0, Math.abs(car.speed) - dt * (brake ? 30 : 5.1));
  } else {
    car.speed += drive * dt * (drive * car.speed < 0 ? 24 : 10.5);
    car.speed = Math.min(top, Math.max(-8, car.speed));
  }
  const turn =
    car.steer * Math.min(1, Math.abs(car.speed) / 4) * Math.sign(car.speed);
  car.angle += turn * dt * (brake ? 3 : 1.95);
  const d = car.speed * dt;
  const x = car.x - Math.sin(car.angle) * d,
    z = car.z - Math.cos(car.angle) * d;
  car.x = Math.min(bounds.x, Math.max(-bounds.x, x));
  car.z = Math.min(bounds.z, Math.max(-bounds.z, z));
  if (car.x !== x || car.z !== z) car.speed *= 0.62;
  for (const s of stops) {
    const { width, depth } = footprintOf(s.id);
    const c = Math.cos(s.yaw),
      sn = Math.sin(s.yaw);
    let u = (car.x - s.x) * c - (car.z - s.z) * sn,
      v = (car.z - s.z) * c + (car.x - s.x) * sn;
    if (Math.abs(u) < width && Math.abs(v) < depth) {
      if (width - Math.abs(u) < depth - Math.abs(v)) u = Math.sign(u) * width;
      else v = Math.sign(v) * depth;
      car.x = s.x + u * c + v * sn;
      car.z = s.z + v * c - u * sn;
      car.speed *= 0.55;
    }
  }
  return d;
}
