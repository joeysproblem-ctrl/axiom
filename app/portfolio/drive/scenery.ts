import {
  T,
  pi,
  texture,
  mesh,
  box,
  group,
  ball,
  cylinder,
  panel,
  ink,
  random,
  heart,
  sign,
  tube,
  ring,
  glossy,
  shade,
  batch,
} from "./art";
import { marquee } from "./marquee";
import { mall } from "./mall";
import { poolDeck } from "./pool";
import { stops, hearts } from "../places";
const cream = "#ffe5bc",
  berry = "#9d3867",
  purple = "#55355f",
  mint = "#54caab";
function palm(
  g: T.Object3D,
  x: number,
  z: number,
  height: number,
  seed: number,
) {
  const rand = random(seed * 935 + 29);
  const base = group(g, x, 0.12, z, rand() * pi * 2);
  const bend = ((0.36 + 0.11 * rand()) * height) / 4;
  const trunk = group(base);
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const seg = cylinder(
      trunk,
      bend * t * t,
      height * t,
      0,
      0.173 + 0.144 * (1 - t),
      height / 11 + 0.06,
      i % 3 === 1 ? "#a65969" : "#bc776b",
      9,
      0.201 + 0.152 * (1 - t),
    );
    seg.rotation.z = -Math.atan((2 * t * bend) / height);
  }
  const head = group(base, bend, height, 0);
  for (let j = 0; j < 13; j++) {
    const a = j * pi * 0.7639,
      length = height * (0.33 + 0.1 * rand()),
      slope = (j < 8 ? 0.25 : 0.77) + rand() * 0.32;
    const w = length * 0.135;
    const pos: number[] = [],
      idx: number[] = [];
    const leaf = (u: number, side: number, extra: number) => {
      const f = Math.max(0, Math.sin(pi * (u * 0.89 + 0.06)));
      const q = u * length + extra * 0.16;
      return [
        q,
        length * (u * slope - u * u * 0.735) - Math.abs(side) * w * f * 0.69,
        side * w * f,
      ];
    };
    for (let i = 0; i < 14; i++) {
      const t = i / 14,
        t2 = (i + 1) / 14;
      for (const k of [1, -1]) {
        const n = pos.length / 3;
        pos.push(
          ...leaf(t, 0, 0),
          ...leaf(t2, 0, 0),
          ...leaf(t + 0.061, k, rand()),
          ...leaf(t2 + 0.049, k, rand()),
        );
        idx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    mesh(
      head,
      geo,
      new T.MeshLambertMaterial({
        color: [
          "#246f70",
          "#4c9c7a",
          "#408b7e",
          "#216b71",
          "#73b075",
          "#5fb571",
        ][j % 6],
        side: T.DoubleSide,
      }),
    ).rotation.y = a;
  }
  for (let i = -1; i <= 1; i++)
    ball(head, 0.24 * i, -0.2, 0.23, 0.23, 0.31, 0.23, "#713c56", 8);
  return base;
}
function plants(g: T.Object3D, x: number, z: number, w: number, seed: number) {
  const rnd = random(101 * seed);
  for (let i = 0; i < Math.round(w * 4); i++) {
    const r = 0.25 + rnd() * 0.44,
      u = x + (rnd() - 0.5) * w,
      v = z + (rnd() - 0.5) * 1.6;
    ball(
      g,
      u,
      0.26 + r * 0.34,
      v,
      r,
      r * (0.67 + rnd() * 0.7),
      r,
      ["#35917b", "#88c26b", "#4caa82", "#449563"][i % 4],
      7,
    );
    if (i % 2 === 0)
      ball(
        g,
        u,
        0.26 + r,
        v + 0.15,
        0.18,
        0.14,
        0.19,
        i % 4 === 0 ? "#ff749c" : "#ffe579",
        7,
      );
  }
}
function lamp(g: T.Object3D, x: number, z: number, dir: number) {
  const o = group(g, x, 0, z);
  cylinder(o, 0, 0.5, 0, 0.156, 1, "#785275", 8, 0.28);
  cylinder(o, 0, 2.85, 0, 0.083, 4.3, "#704875", 9, 0.116);
  tube(
    o,
    [
      [0, 4.71, 0],
      [0.14 * dir, 5.41, 0],
      [0.66 * dir, 5.72, 0],
      [1.1 * dir, 5.72, 0],
    ],
    0.092,
    "#704875",
  );
  ball(o, 1.2 * dir, 5.685, 0, 0.56, 0.16, 0.32, "#6a375f");
  ball(o, 1.2 * dir, 5.56, 0, 0.43, 0.12, 0.274, ink("#fffdb2"));
}
function shop(
  parent: T.Group,
  s: Exclude<(typeof stops)[number], { id: "pool" }>,
  galleries: ReturnType<typeof mall>,
) {
  const g = group(parent, s.x, 0.16, s.z, s.yaw);
  const bowling = s.id === "bowling";
  const research = s.id === "intelligence",
    compact = bowling || research || s.id === "cartwheel";
  if (compact) g.scale.x = 0.695;
  galleries.storefront(g, s.id, s.color, s.ink);
  const gym = s.id === "gym",
    arcade = s.id === "arcade",
    home = s.id === "joey",
    lab = s.id === "axiom";
  const a = s.color,
    b = s.ink;
  const border = gym
    ? "#ffcd78"
    : home
      ? "#fff3ba"
      : arcade
        ? "#fb7fd4"
        : "#b1f1ef";
  const facade = bowling
    ? "#cf9aff"
    : gym
      ? "#ffa063"
      : home
        ? "#ffd2b5"
        : arcade
          ? "#884ca5"
          : "#88cbe0";
  box(g, 0, 2.47, 0, 12.5, 4.98, 9, facade, 0.35);
  box(g, 0, 0.46, 0, 12.79, 0.88, 9.24, b, 0.16);
  box(g, 0, 0.87, 0, 12.92, 0.19, 9.37, cream, 0.08);
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.65;
    const shade = i === 0 ? b : arcade ? "#4e2776" : "#544663";
    box(g, x, 2.22, 4.52, 1.56, 2.78, 0.11, shade);
    box(
      g,
      x,
      2.23,
      4.59,
      1.41,
      2.62,
      0.051,
      i === 0 ? "#6d486a" : arcade ? "#743da2" : "#74568a",
    );
    box(g, x, 3.39, 4.63, 1.43, 0.085, 0.062, border);
    box(g, x, 3.066, 4.63, 1.43, 0.05, 0.061, cream);
    if (i !== 0) {
      if (arcade) {
        box(g, x, 1.47, 4.762, 1.13, 1.73, 0.44, "#362655", 0.08);
        box(g, x, 1.65, 5, 1, 0.615, 0.04, i % 2 ? "#3bbfe8" : "#f97acb");
        box(g, x, 2.287, 4.956, 1.22, 0.246, 0.23, border);
        box(g, x, 1.24, 5, 0.92, 0.11, 0.151, "#ea76c5");
        heart(g, x, 1.66, 5.04, 0.44, cream);
      }
      if (gym) {
        cylinder(g, x, 1.697, 4.858, 0.05, 1.36, cream).rotation.z = pi / 2;
        for (const j of [-1, 1])
          cylinder(
            g,
            x + j * 0.49,
            1.697,
            4.858,
            0.31,
            0.286,
            purple,
          ).rotation.z = pi / 2;
        box(g, x, 1, 4.81, 0.126, 1.32, 0.16, purple);
      }
    }
  }
  box(g, 0, 1.62, 4.683, 2.36, 3.37, 0.188, cream, 0.09);
  for (const j of [-1, 1]) {
    box(g, j * 0.524, 1.625, 4.804, 0.96, 3.11, 0.094, "#3f3464");
    box(g, j * 0.534, 1.92, 4.86, 0.787, 2.217, 0.041, "#796099");
    box(g, j * 0.148, 1.441, 4.953, 0.059, 0.609, 0.138, cream);
    cylinder(g, j * 5.84, 2.2, 4.695, 0.317, 4.25, border, 16);
    box(g, j * 5.681, 0.583, 5.286, 1.34, 1.016, 1.14, "#f4ab94", 0.184);
    for (let i = -2; i <= 2; i++)
      ball(
        g,
        j * 5.656 + i * 0.255,
        1.281,
        5.28,
        0.319,
        0.74 - Math.abs(i) * 0.124,
        0.294,
        i % 2 ? mint : "#448c77",
        10,
      ).rotation.z = -0.33 * i;
  }
  box(g, 0, 0.124, 5, 3.14, 0.24, 1.19, cream, 0.094);
  box(g, 0, 3.865, 4.61, 13.1, 0.53, 1.966, b, 0.19);
  box(g, 0, 3.98, 4.689, 13.33, 0.171, 1.966, border, 0.074);
  for (let j = -8; j <= 8; j++) {
    ball(g, j * 0.733, 3.644, 5.39, 0.08, 0.072, 0.08, ink("#fffdbc"), 6);
  }
  box(g, 0, 4.86, 0, 13.2, 0.78, 9.71, b, 0.24);
  box(g, 0, 5.22, 0, 13.31, 0.224, 9.832, cream, 0.09);
  box(g, 0, 4.729, 0, 13.256, 0.117, 9.885, border);
  box(g, 0, 5.985, 4.641, gym ? 8.407 : 10.712, 2.486, 0.847, a, 0.402);
  box(g, 0, 5.985, 4.987, gym ? 8.084 : 10.312, 2.262, 0.386, b, 0.19);
  box(
    g,
    0,
    5.985,
    5.161,
    gym ? 7.862 : 10.08,
    2.04,
    0.204,
    gym ? "#ff6855" : arcade ? "#542b77" : b,
    0.099,
  );
  for (let j = 0; j < 2; j++)
    for (let i = -6; i <= 6; i++)
      ball(
        g,
        i * (gym ? 0.565 : 0.735),
        5.047 + j * 1.882,
        5.32,
        0.058,
        0.058,
        0.058,
        ink("#fff8a1"),
        6,
      );
  sign(
    g,
    s.sign,
    0,
    6.03,
    5.359,
    gym ? 5.67 : 8.65,
    1.865,
    arcade ? "#ffb6ea" : "#fff3c4",
    arcade ? "#c633ac" : b,
  );
  if (bowling) {
    box(g, 0, 3.93, 5.73, 13, 0.18, 0.12, ink("#ff98ec"));
  } else if (s.id === "cartwheel") {
    box(g, 0, -0.42, 0, 16.2, 1.24, 12.1, "#bb95e7", 0.32);
    box(g, 0, 0.12, 0, 16.24, 0.26, 12.2, "#fbe8d7", 0.09);
    for (const side of [-1, 1]) {
      cylinder(g, side * 5.8, 3, 4.8, 0.37, 5.8, ink("#9afbe5"));
      box(g, side * 4.3, 4.05, 5.69, 4.48, 0.2, 0.1, ink("#fff0ad"));
      ring(g, side * 5.48, 6, 4.63, 1, 0.14, ink("#8ffff1"));
    }
  } else if (research) {
    box(g, 0, -0.05, 0, 15.4, 0.31, 12.2, "#91ebde", 0.14);
    const bot = group(g, 0, 8.8, 2.8);
    box(bot, 0, 0, 0, 5.4, 3.55, 3.1, "#fff4ea", 0.68);
    box(bot, 0, 0, 1.46, 4.71, 2.57, 0.42, "#38266d", 0.2);
    for (const side of [-1, 1]) {
      box(bot, side * 1.03, 0.14, 1.72, 0.43, 1, 0.12, ink("#88fff4"), 0.05);
      box(bot, side * 2.79, 0, 0, 0.7, 1.56, 1.31, "#fc90c7", 0.2);
    }
    cylinder(bot, 0, 2.19, 0, 0.096, 1.12, cream);
    heart(bot, 0, 2.95, 0, 1.06, ink("#ff739b"));
  } else if (gym) {
    const w = group(g, 0, 8.2, 4.517);
    w.rotation.z = 0.16;
    cylinder(w, 0, 0, 0, 0.196, 5.956, cream, 14).rotation.z = pi / 2;
    for (const k of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        cylinder(
          w,
          k * (1.53 + i * 0.47),
          0,
          0,
          1.05 - i * 0.235,
          0.445,
          i === 1 ? "#673575" : "#4e315f",
          18,
        ).rotation.z = pi / 2;
      cylinder(w, k * 1.5, 0, 0, 1.075, 0.102, "#ffadb8", 18).rotation.z =
        pi / 2;
    }
  } else if (arcade) {
    const stick = group(g, 0, 7.107, 4.5);
    box(stick, 0, 0.21, 0, 4.182, 0.584, 1.81, "#59376b", 0.27);
    cylinder(stick, -0.687, 1.081, 0, 0.182, 1.656, "#fff7b6").rotation.z =
      0.283;
    ball(stick, -0.9, 1.981, 0, 0.929, 0.924, 0.929, glossy("#ff3a86"), 22);
    ball(stick, -1.18, 2.36, 0.77, 0.211, 0.188, 0.112, cream);
    cylinder(stick, 1, 0.485, 0.159, 0.593, 0.428, "#f9ac5e");
    for (const k of [-1, 1])
      heart(g, 3.523 * k, 7.938, 4.85, 0.919, "#ff6596").rotation.z =
        -k * 0.267;
  } else if (lab) {
    ball(g, 0, 5.248, -0.427, 4.227, 4.072, 4.227, glossy("#5e97b6"), 28);
    for (let i = -1; i <= 1; i++)
      ring(g, 0, 9.597, 1.66, 2.327, 0.115, cream).rotation.set(
        0.73,
        i * 0.97,
        i * 0.75,
      );
    ball(g, 0, 9.591, 1.666, 0.846, 0.846, 0.846, ink("#fff4a7"));
  } else if (home) {
    heart(g, 0, 8.991, 4.05, 3.8, "#ff5083");
    heart(g, 0, 9.01, 4.448, 2.491, cream);
  } else {
    box(g, 0, 8.676, 3.27, 5.54, 3.127, 1.1, purple, 0.412);
    for (let k = -1; k <= 1; k += 2)
      box(
        g,
        -1.445,
        8.864,
        3.902,
        k === 1 ? 1.45 : 0.47,
        k === 1 ? 0.47 : 1.45,
        0.204,
        cream,
      );
    for (let k = 0; k <= 1; k++)
      cylinder(
        g,
        1.04 + k * 0.904,
        8.472 + k * 0.625,
        3.91,
        0.393,
        0.212,
        k ? mint : "#ff74aa",
      ).rotation.x = pi / 2;
  }
  if (!arcade && !gym && !bowling)
    for (const j of [-1, 1])
      box(g, j * 4.78, 6.625, -2.931, 1.303, 3.411, 2.65, s.color, 0.24);
  const hit = box(
    g,
    0,
    compact ? 5.6 : 3.82,
    0,
    13.28,
    compact ? 11.6 : 7.68,
    10.49,
    new T.MeshBasicMaterial({ visible: false }),
  );
  hit.castShadow = false;
  hit.userData.stop = s.id;
  return hit;
}
export function scenery(scene: T.Scene) {
  const town = group(scene),
    rnd = random(846),
    ao = shade();
  const galleries = mall(town, scene);
  const roadTex = texture(512, 512, (c, w, h) => {
    c.fillStyle = "#817fae";
    c.fillRect(0, 0, w, h);
    // Inlaid terrazzo, with the same diamond corners as the plaza.
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = i * 128,
          y = j * 128;
        c.fillStyle = (i + j) % 2 ? "#5338760e" : "#ffe1d913";
        c.fillRect(x, y, 128, 128);
        c.strokeStyle = "#46366549";
        c.strokeRect(x, y, 128, 128);
        c.strokeStyle = "#ffebe736";
        c.strokeRect(x + 1, y + 1, 126, 126);
        c.save();
        c.translate(x + 64, y + 64);
        c.rotate(pi / 4);
        c.fillStyle = "#ffecd221";
        c.fillRect(-3, -3, 6, 6);
        c.restore();
      }
    for (let i = 0; i < 79044; i++) {
      c.fillStyle = i % 2 ? "#301b4a11" : "#fdfbe516";
      c.fillRect(rnd() * w, rnd() * h, 1.768, 0.883);
    }
  });
  roadTex.wrapS = roadTex.wrapT = T.RepeatWrapping;
  roadTex.repeat.set(10, 12);
  const road = panel(
    town,
    0,
    0,
    0,
    70,
    88,
    new T.MeshPhongMaterial({
      map: roadTex,
      shininess: 11,
      specular: "#945676",
    }),
  );
  road.rotation.x = -pi / 2;
  const land = "#6ecdc8",
    sidewalk = "#ffd4c0",
    pavement = "#e2a99f";
  const tiles = texture(128, 128, (c) => {
    c.fillStyle = "#73c6ce";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        c.fillStyle = i === j ? "#c5f2e2" : "#95e1df";
        c.fillRect(i * 64 + 1, j * 64 + 1, 62, 62);
      }
    c.translate(64, 64);
    c.rotate(pi / 4);
    c.fillStyle = "#fff7be";
    c.fillRect(-9, -9, 18, 18);
  });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;
  tiles.repeat.set(8, 8);
  const concourse = new T.MeshPhongMaterial({
    map: tiles,
    specular: "#b89899",
    shininess: 18,
  });
  box(town, 0, -0.63, 0, 71, 1.23, 89, "#ca8c97", 0.48);
  const ocean = panel(
    town,
    0,
    -0.744,
    0,
    600,
    600,
    new T.MeshPhongMaterial({
      color: "#70c5d7",
      specular: "#ffc88c",
      shininess: 8,
    }),
  );
  ocean.rotation.x = -pi / 2;
  for (let i = 0; i < 185; i++) {
    const x = rnd() * 235 - 117,
      z = rnd() * 222 - 111;
    if (Math.abs(x) < 36 && Math.abs(z) < 46) continue;
    box(town, x, -0.718, z, rnd() * 5 + 0.75, 0.021, 0.12, cream);
  }
  // A central boulevard, two cross streets and a perimeter road.
  for (const side of [-1, 1]) {
    for (const [z, d] of [
      [-22, 15.4],
      [1, 15.4],
      [26.3, 15.6],
    ]) {
      const x = side * 15.28;
      box(town, x, 0.069, z, 16.6, 0.143, d, pavement, 0.069);
      box(town, x, 0.14, z, 16.52, 0.083, d - 0.07, sidewalk, 0.041);
      box(town, x, 0.184, z, 14.12, 0.06, d - 2.26, land, 0.027);
      panel(town, x, 0.219, z, 14.08, d - 2.3, concourse).rotation.x = -pi / 2;
      box(town, side * 7.15, 0.185, z, 0.065, 0.013, d - 0.18, ink("#fff7c5"));
      box(town, side * 6.05, 0.016, z, 0.052, 0.018, d - 0.12, "#ff9bb6");
      for (let i = -3; i <= 3; i++) {
        box(
          town,
          side * 7.589,
          0.186,
          z + i * 2.066,
          1.19,
          0.011,
          0.031,
          pavement,
        );
        box(
          town,
          side * 6.98,
          0.081,
          z + i * 2.066,
          0.175,
          0.163,
          2.066,
          i % 2 ? "#fff4c3" : "#ff8185",
        );
      }
      for (const a of [-1, 1])
        plants(
          town,
          side * 19.727,
          z + a * 5.78,
          5.287,
          Math.round(z + a * 46),
        );
    }
    for (let i = -5; i <= 5; i++) {
      const z = i * 7.663;
      if (i % 2 === 1) lamp(town, side * 33.8, z, -side);
      box(town, side * 34.36, 0.395, z, 0.35, 0.822, 7.65, "#eea79e");
      box(town, side * 34.36, 0.84, z, 0.38, 0.113, 7.66, cream);
    }
    for (let j = 0; j < 12; j++) {
      const x = (j - 5.5) * 5.62;
      if (side < 0 && Math.abs(x) > 9 && Math.abs(x) < 21) continue;
      box(town, x, 0.347, side * 43.28, 5.597, 0.69, 0.36, "#ffbda4");
      box(town, x, 0.77, side * 43.28, 5.62, 0.22, 0.47, cream);
    }
    for (let i = -10; i <= 10; i++) {
      box(town, side * 28, 0.025, i * 4, 0.148, 0.027, 1.81, cream);
      if (Math.abs(i * 4 + 11) < 3.3 || Math.abs(i * 4 - 14) < 4) continue;
      box(town, side * 6.21, 0.016, i * 4, 0.131, 0.018, 3.981, cream);
    }
    for (const z of [-11.5, 13.44, 38.6, -36.2])
      for (let j = -5; j <= 5; j++) {
        box(town, side * (16 + j * 2), 0.025, z, 1.06, 0.02, 0.126, cream);
      }
    for (const [z, h] of [
      [17.9, 11],
      [8.224, 12.45],
      [-6.19, 8],
      [-14.909, 10.5],
      [-29.389, 9],
      [33.08, 10],
    ]) {
      const x = side * (Math.abs(z - 8) < 1 ? 15.48 : 7.961);
      palm(town, x, z, h + rnd() * 1.4, Math.round(100 * x + z));
      plants(town, x, z, 2.936, Math.round(z + x));
    }
    for (let i = 0; i < 9; i++)
      palm(
        town,
        side * (22.8 + rnd()),
        i * 9.4 - 37,
        7 + rnd() * 7,
        25 + i + side,
      );
    for (const z of [20.54, -5.185, -25.325])
      lamp(town, side * 7.336, z, -side);
  }
  for (let i = -10; i <= 10; i++) {
    if ([3, 4, -3].includes(i)) continue;
    box(town, 0, 0.022, i * 4, 0.173, 0.025, 1.92, "#ffe497");
  }
  for (const z of [-8.99, 10.965]) {
    for (let j = -5; j <= 5; j++)
      box(town, j * 1.126, 0.022, z, 0.641, 0.023, 1.812, "#fff3d9");
  }
  const pool = poolDeck(scene);
  const pin = marquee(scene);
  const pier = stops.find((s) => s.id === "cartwheel")!;
  const spinner = group(scene, pier.x - 3.5, 9.52, pier.z, pier.yaw);
  ring(spinner, 0, 0, 0, 2.38, 0.21, "#ce86ff");
  ring(spinner, 0, 0, 0.18, 2.38, 0.085, ink("#ffefae"));
  for (const k of [-1, 1]) {
    box(spinner, k * 0.78, 1.12, 0, 0.31, 1.94, 0.3, cream, 0.12).rotation.z =
      -k * 0.63;
    box(spinner, k * 0.87, -1.04, 0, 0.4, 2, 0.34, mint, 0.13).rotation.z =
      k * 0.81;
    ball(spinner, k * 1.56, -1.72, 0, 0.38, 0.26, 0.33, "#fe76a9");
  }
  box(spinner, 0, 0, 0, 0.94, 1.22, 0.74, cream, 0.26);
  box(spinner, 0, 1, 0.16, 1.28, 0.97, 0.89, cream, 0.26);
  box(spinner, 0, 1, 0.62, 1.02, 0.62, 0.15, purple, 0.07);
  for (const side of [-1, 1])
    ball(spinner, 0.23 * side, 1, 0.73, 0.076, 0.163, 0.06, ink("#9effff"));
  heart(spinner, 0, 0.06, 0.43, 0.52, ink("#ff6597"));
  batch(spinner);
  const hits = stops.map((s) => {
    if (s.id === "pool") return pool.hit;
    panel(
      town,
      s.x,
      0.227,
      s.z,
      s.id === "bowling" || s.id === "intelligence" || s.id === "cartwheel"
        ? 15
        : 20,
      s.id === "bowling" || s.id === "intelligence" || s.id === "cartwheel"
        ? 11
        : 18.731,
      ao,
    ).rotation.x = -pi / 2;
    return shop(town, s, galleries);
  });
  // A tiny seafront funfair with a turning wheel.
  const wheel = group(scene, -37, 7.37, 25.976, 2.124);
  for (const i of [-1, 1]) {
    tube(
      town,
      [
        [-37 + i * 3, -1, 26],
        [-37, 7.37, 25.976],
        [-37, -1, 26 + i * 3],
      ],
      0.233,
      berry,
    );
    ring(wheel, 0, 0, i * 0.46, 6, 0.153, cream);
  }
  ball(wheel, 0, 0, 0, 0.958, 0.958, 0.945, "#f2779e");
  const cabins = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    box(wheel, 0, 0, 0, 0.102, 11.827, 0.1, cream).rotation.z = a;
    const cart = group(wheel, 6 * Math.cos(a), 6 * Math.sin(a), 0);
    box(
      cart,
      0,
      -0.28,
      0,
      1.418,
      0.677,
      1.25,
      i % 2 ? "#f57897" : "#5dbaa9",
      0.214,
    );
    box(cart, 0, 0.26, 0, 1.19, 0.47, 1.029, cream, 0.124);
    cabins.push(cart);
  }
  // Distant art deco silhouettes on the far shore keep the sunset clear.
  for (let i = 0; i < 84; i++) {
    const angle = i * 0.776,
      d = 76 + rnd() * 42,
      x = d * Math.cos(angle),
      z = d * Math.sin(angle);
    if (z < 0 && Math.abs(x) < 11) continue;
    const h = 4 + rnd() * rnd() * 20;
    const tower = group(town, x, 0, z, -angle);
    const c = ["#ce8ab4", "#ed9aa6", "#b28bcd", "#ba8bbb"][i % 4];
    box(tower, 0, h * 0.5 - 1, 0, 5, h + 1, 7, c);
    box(tower, 0, h, 0, 4, 1.42, 5, c);
    for (let j = 2; j < h - 2; j += 2.136)
      box(tower, -2.518, j, 0, 0.043, 0.301, 5.935, "#f5b5aa");
  }
  const pickups = hearts.map(([x, z]) => {
    const o = group(scene, x, 1.24, z);
    heart(o, 0, 0, 0, 1.05, glossy("#ff286f", 42));
    heart(o, 0, 0.032, 0.118, 0.75, ink("#ff96b8"));
    heart(o, 0, 0.032, -0.04, 0.75, ink("#ff96b8"));
    ball(o, -0.211, 0.202, 0.25, 0.081, 0.067, 0.044, ink("#ffffca"));
    const disk = ring(o, 0, -1.167, 0, 0.66, 0.046, ink("#ffefb5"));
    disk.rotation.x = pi / 2;
    return o;
  });
  batch(town);
  return { hits, pickups, wheel, cabins, pool, pin, galleries, spinner };
}
