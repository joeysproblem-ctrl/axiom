import {
  T,
  pi,
  group,
  box,
  mesh,
  glossy,
  ink,
  cylinder,
  ball,
  heart,
  decal,
  texture,
} from "./art";
import { byId } from "../places";

export function marquee(scene: T.Scene) {
  const s = byId("bowling");
  const base = group(scene, s.x, 0.16, s.z, s.yaw);
  box(base, 0, -0.1, 0, 10.94, 0.3, 12.2, "#f49bc3", 0.12);
  const star = texture(128, 128, (c) => {
    c.fillStyle = "#fff6a5";
    c.shadowBlur = 23;
    c.shadowColor = "#ff70bd";
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 20 : 47;
      c.lineTo(
        64 + r * Math.sin((i * pi) / 5),
        64 - r * Math.cos((i * pi) / 5),
      );
    }
    c.closePath();
    c.fill();
    c.fill();
  });
  for (const side of [-1, 1]) {
    decal(base, side * 3.18, 8.39, 4.85, 1.8, 1.8, star);
    decal(base, side * 2.22, 9.48, 4.85, 0.95, 0.95, star);
    for (const y of [1, 3.63, 4.26])
      box(base, side * 2.52, y, 5.62, 3.82, 0.073, 0.058, ink("#85ffff"));
  }
  const turn = group(scene, s.x - 4.46, 9.56, s.z);
  const pin = group(turn, 0, 0, 0);
  pin.rotation.z = 0.32;
  mesh(
    pin,
    new T.LatheGeometry(
      [
        [0, -2.37],
        [0.68, -2.37],
        [0.96, -1.67],
        [0.91, -1.14],
        [0.42, 0.28],
        [0.39, 0.77],
        [0.55, 1.52],
        [0.42, 1.94],
        [0.23, 2.08],
        [0, 2.13],
      ].map((p) => new T.Vector2(...p)),
      24,
    ),
    glossy("#fffce8"),
  );
  for (const y of [0.36, 0.69])
    cylinder(pin, 0, y, 0, 0.438, 0.19, ink("#ff357d"), 24);
  heart(pin, 0, -1.32, 0.91, 0.91, ink("#fe5c97"));
  const orb = ball(base, -1.04, 7.74, 4.3, 0.96, 0.96, 0.96, glossy("#7650e7"));
  for (const [x, y] of [
    [-0.18, 0.21],
    [0.17, 0.23],
    [0.08, -0.1],
  ])
    ball(orb, x, y, 0.955, 0.079, 0.079, 0.039, "#361f56");
  return turn;
}
