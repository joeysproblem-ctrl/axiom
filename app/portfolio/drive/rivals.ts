import { T, group, mesh, batch, box, ball, cylinder, heart } from "./art";
import type { Rival } from "../rivalry";
import type { Vehicle } from "../places";

// Batch the body separately so only the waving arm needs to move.
function spectator(scene: T.Scene, id: Rival, x: number, z: number) {
  const root = group(scene, x, 0.14, z);
  const alex = id === "alex";
  const shirt = alex ? "#55e7db" : "#ff69af";
  const hair = alex ? "#5861b4" : "#713857";
  const skin = "#ffd4a9",
    navy = "#46224a";
  for (const side of [-1, 1]) {
    cylinder(root, side * 0.16, 0.38, 0, 0.125, 0.59, navy, 7);
    box(root, side * 0.16, 0.12, 0.05, 0.28, 0.22, 0.43, "#fff9de", 0.07);
  }
  cylinder(root, 0, 0.87, 0, 0.28, 0.68, shirt, 8, 0.38);
  heart(root, 0, 0.86, 0.32, 0.26, "#fff9de");
  cylinder(root, -0.37, 0.95, 0, 0.11, 0.39, shirt, 7).rotation.z = -0.3;
  ball(root, -0.45, 0.72, 0, 0.12, 0.14, 0.12, skin, 7);
  mesh(root, new T.IcosahedronGeometry(0.52, 1), skin, 0, 1.64, 0);
  ball(root, 0, 1.88, -0.035, 0.57, 0.41, 0.56, hair, 9);
  for (const side of [-1, 1]) {
    ball(root, side * 0.2, 1.63, 0.46, 0.044, 0.076, 0.044, navy, 7);
    ball(root, side * 0.29, 1.53, 0.404, 0.078, 0.038, 0.036, "#ff9586", 7);
    if (alex) {
      box(root, side * 0.19, 1.88, 0.5, 0.36, 0.19, 0.1, shirt, 0.04);
    } else {
      ball(root, side * 0.49, 1.57, -0.16, 0.22, 0.48, 0.32, hair, 7);
      cylinder(
        root,
        0.27 + side * 0.11,
        2.06,
        0.39,
        0.038,
        0.22,
        shirt,
        5,
        0.15,
      ).rotation.z = (side * Math.PI) / 2;
    }
  }
  ball(root, 0, 1.48, 0.476, 0.074, 0.043, 0.025, navy, 6);
  batch(root);
  const arm = group(root, 0.31, 1.1, 0);
  cylinder(arm, 0, 0.19, 0, 0.107, 0.36, shirt, 7);
  ball(arm, 0, 0.44, 0, 0.12, 0.15, 0.12, skin, 7);
  batch(arm);
  root.traverse((o) => (o.castShadow = false));
  root.visible = false;
  let nearby = false,
    greeted = false;
  return (car: Vehicle, clock: number, greet: (id: Rival) => void) => {
    const distance = Math.hypot(car.x - x, car.z - z);
    if (distance > 21) {
      nearby = root.visible = false;
    } else if (!nearby && distance < 17) {
      nearby = true;
      greeted = false;
      root.visible = Math.random() < 0.38;
    }
    if (!root.visible) return;
    root.rotation.y = Math.atan2(car.x - x, car.z - z);
    arm.rotation.z = -0.85 + 0.4 * Math.sin(clock * 6);
    if (!greeted && distance < 10 && Math.abs(car.speed) > 1) {
      greeted = true;
      greet(id);
    }
  };
}

export function rivals(scene: T.Scene, greet: (id: Rival) => void) {
  const hannah = spectator(scene, "hannah", 7.6, -34.8);
  const alex = spectator(scene, "alex", -7.6, 23.8);
  return (car: Vehicle, clock: number) => {
    hannah(car, clock, greet);
    alex(car, clock, greet);
  };
}
