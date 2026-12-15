// Reduced planar dynamics. SI units, clockwise angle from upright in degrees.
export const version = "jil-cartwheel-v1",
  dt = 0.04,
  ticks = 60,
  stride = 10,
  knots = ticks / stride + 1;
export const rad = Math.PI / 180,
  clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export type Config = {
  gravity: number;
  noise: boolean;
  curriculum: boolean;
  rotation: number;
  contact: number;
  pose: number;
  symmetry: number;
  landing: number;
};
export const standard: Config = {
  gravity: 9.81,
  noise: true,
  curriculum: true,
  rotation: 4,
  contact: 3,
  pose: 6,
  symmetry: 1.5,
  landing: 6,
};
export const components = [
  "rotation",
  "contact",
  "pose",
  "symmetry",
  "landing",
  "cost",
] as const;
export type Terms = Record<(typeof components)[number], number>;
export const feet = [
  "Right hand",
  "Left hand",
  "Left foot",
  "Right foot",
] as const;
export type Controller = number[] | "random";
export type Joint = { x: number; y: number };
export type Frame = {
  tick: number;
  angle: number;
  speed: number;
  x: number;
  y: number;
  arm: number;
  left: number;
  right: number;
  support: number;
  contacts: number;
  mid: Joint;
};
export const failures = [
  "Landed",
  "Head contact",
  "Overshot",
  "Short rotation",
  "Missed support",
  "Narrow split",
  "Unsteady",
] as const;
export type Result = {
  frames: Frame[];
  terms: Terms;
  reward: number;
  outcome: (typeof failures)[number];
  success: boolean;
  full: boolean;
  stable: boolean;
  stability: number;
  symmetry: number;
  split: number;
  rotation: number;
  sequence: number;
  seed: number;
};
export function random(seed: number) {
  let state = seed | 0;
  return () => {
    let x = (state = (state + 0x6d2b79f5) | 0);
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
// Relative to the pelvis. Equal-radius pads on hand and foot tips.
export function endpoints(arm: number, left: number, right: number) {
  const ax = 0.19 + 0.9 * Math.sin(arm * rad),
    ay = 0.55 + 0.9 * Math.cos(arm * rad);
  return [
    { x: ax, y: ay },
    { x: -ax, y: ay },
    { x: -0.14 - Math.sin(left * rad), y: -Math.cos(left * rad) },
    { x: 0.14 + Math.sin(right * rad), y: -Math.cos(right * rad) },
  ];
}
export function rotate(p: Joint, angle: number) {
  const a = angle * rad;
  return {
    x: p.x * Math.cos(a) + p.y * Math.sin(a),
    y: p.y * Math.cos(a) - p.x * Math.sin(a),
  };
}
export function globalPoint(f: Frame, p: Joint) {
  const v = rotate(p, f.angle);
  return { x: v.x + f.x, y: v.y + f.y };
}
export const ranges: [number, number][] = [
  [-2, 7],
  [7, 110],
  [7, 80],
  [7, 80],
];
export const dimensions = knots * 4 + 2;
export const boundsAt = (i: number): [number, number] =>
  i < knots * 4 ? ranges[i % 4] : i === knots * 4 ? [0, 70] : [0, 14];
// The final two gains are proportional and derivative feedback on approach.
// A policy specifies seven knots of [target rad/s, arm opening, left hip, right hip].
export function command(policy: number[], t: number, j: number) {
  const i = Math.min(knots - 2, Math.floor(t / stride)),
    k = 4 * i + j;
  return policy[k] + (policy[k + 4] - policy[k]) * (t / stride - i);
}
export function simulate(
  policy: Controller,
  c: Config,
  seed: number,
  record = true,
  level = 1,
): Result {
  const rng = random(seed),
    noise = () => (c.noise ? (rng() * 2 - 1) * level : 0);
  const motor = 1 + 0.045 * noise(),
    bias = 0.085 * noise();
  const actions = random(seed ^ 0x5149);
  const plan =
    policy === "random"
      ? Array.from({ length: dimensions }, (_, i) => {
          const [lo, hi] = boundsAt(i);
          return lo + actions() * (hi - lo);
        })
      : policy;
  let angle = 0,
    w = 0,
    x = 0,
    y = 0,
    arm = 36,
    left = 13,
    right = 13;
  let lastX = 0,
    anchor = 3,
    peak = 0,
    split = 0,
    asym = 0,
    inverted = 0,
    sequence = 0,
    effort = 0,
    impact = false,
    settled = 0;
  const frames: Frame[] = [];
  for (let t = 0; t <= ticks; t++) {
    if (t) {
      const drive = command(plan, t - 1, 0);
      const feedback =
        clamp((angle - 285) / 55) *
        clamp(
          plan[4 * knots] * (360 - angle) * rad - plan[4 * knots + 1] * w,
          -18,
          18,
        );
      const accel =
        feedback +
        5 * (drive * motor - w) +
        0.36 * c.gravity * Math.sin(angle * rad) +
        bias +
        0.48 * noise();
      w += dt * accel;
      angle += (w * dt) / rad;
      const servo = (v: number, j: number) =>
        clamp((command(plan, t, j) - v) * 0.34, -10, 10);
      const da = servo(arm, 1),
        dl = servo(left, 2),
        dr = servo(right, 3);
      arm += da;
      left += dl;
      right += dr;
      effort += 0.00013 * accel ** 2 + 0.00015 * (da ** 2 + dl ** 2 + dr ** 2);
    }
    const tips = endpoints(arm, left, right).map((p) => rotate(p, angle));
    let support = 0;
    for (let i = 1; i < 4; i++) if (tips[i].y < tips[support].y) support = i;
    // Keep the former pivot fixed horizontally, then transfer to the lowest pad.
    if (t) x += lastX - tips[anchor].x;
    anchor = support;
    lastX = tips[anchor].x;
    y = 0.1 - tips[anchor].y;
    const head = rotate({ x: 0, y: 0.88 }, angle);
    impact = head.y + y < 0.284;
    let contacts = 0;
    for (let i = 0; i < 4; i++) if (tips[i].y + y <= 0.127) contacts |= 1 << i;
    if (sequence < 3 && support === sequence && angle > 60 && angle < 345)
      sequence++;
    peak = Math.max(peak, angle);
    if (angle >= 145 && angle <= 215) {
      inverted++;
      split += left + right;
      asym += Math.abs(left - right);
    }
    if (
      Math.abs(angle - 360) <= 13 &&
      Math.abs(w) < 0.88 &&
      Math.max(left, right) < 31 &&
      Math.abs(left - right) < 12
    )
      settled++;
    else settled = 0;
    if (record) {
      // Pelvis 30%, trunk 30%, head 16%, limb midpoints 6% each.
      const bodyMid = rotate(
        { x: 0, y: 0.3 * 0.3 + 0.16 * 0.88 + 0.06 * 0.55 },
        angle,
      );
      const mid = {
        x: x + bodyMid.x + 0.03 * tips.reduce((s, p) => s + p.x, 0),
        y: y + bodyMid.y + 0.03 * tips.reduce((s, p) => s + p.y, 0),
      };
      frames.push({
        tick: t,
        angle,
        speed: w,
        x,
        y,
        arm,
        left,
        right,
        support,
        contacts,
        mid,
      });
    }
    if (impact || angle > 409 || angle < -70) break;
  }
  const full = peak >= 350,
    stable = settled >= 3;
  const symmetry = inverted ? clamp(1 - asym / inverted / 50) : 0;
  split = inverted ? split / inverted : 0;
  const stability = impact
    ? 0
    : Math.exp(
        -Math.abs(360 - angle) / 24 -
          Math.abs(w) / 2 -
          Math.abs(left - right) / 25 -
          Math.max(0, Math.max(left, right) - 22) / 38,
      );
  const outcome = impact
    ? "Head contact"
    : peak > 409
      ? "Overshot"
      : !full
        ? "Short rotation"
        : sequence < 3
          ? "Missed support"
          : split < 85
            ? "Narrow split"
            : !stable
              ? "Unsteady"
              : "Landed";
  const terms: Terms = {
    rotation: c.rotation * clamp(peak / 360),
    contact: (c.contact * sequence) / 3,
    pose: c.pose * (0.78 * clamp(split / 120) + 0.22 * Number(split >= 85)),
    symmetry: c.symmetry * symmetry,
    landing: c.landing * (0.75 * stability + 0.25 * Number(stable)),
    cost: -effort - (impact || peak > 409 ? 2 : 0),
  };
  return {
    frames,
    terms,
    reward: Object.values(terms).reduce((a, b) => a + b, 0),
    outcome,
    success: outcome === "Landed",
    full,
    stable,
    stability,
    symmetry,
    split,
    rotation: peak,
    sequence,
    seed,
  };
}
