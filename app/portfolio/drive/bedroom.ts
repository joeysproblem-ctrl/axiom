import type { RoomPage } from "../room";
import { midnight } from "./midnight";
import { bedroomKeepsakes } from "./keepsakes";
import {
  T,
  pi,
  box,
  tube,
  ball,
  panel,
  group,
  shade,
  heart,
  cylinder,
  ring,
  texture,
  decal,
  random,
  ink,
  batch,
} from "./art";

const cream = "#fff0c7",
  candy = "#ff6394",
  violet = "#654575",
  plum = "#482e62",
  gold = "#ffa642",
  aqua = "#63d3c9";
const colors = [candy, cream, aqua, gold, "#9663cb"];
type Parent = T.Object3D;

// Paint the view through the bedroom window on a single unlit plane.
function coast() {
  return texture(1280, 960, (c, w, h) => {
    const rand = random(107);
    const sky = c.createLinearGradient(0, 0, 0, h);
    ["#9974ce", "#f792ba", "#ffb884", "#ffdf88", "#ff937e"].forEach((col, i) =>
      sky.addColorStop(i / 4, col),
    );
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 23; i++) {
      const x = rand() * w,
        y = rand() * 480;
      c.fillStyle = "#ffeaba63";
      for (let k = 0; k < 7; k++) {
        c.beginPath();
        c.ellipse(
          x + rand() * 190,
          y - rand() * 14,
          rand() * 82 + 38,
          rand() * 17 + 8,
          0,
          0,
          pi * 2,
        );
        c.fill();
      }
    }
    const sun = c.createRadialGradient(640, 502, 121, 640, 502, 520);
    sun.addColorStop(0, "#fffaaa99");
    sun.addColorStop(1, "#ffdb6900");
    c.fillStyle = sun;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fffbc9";
    c.beginPath();
    c.arc(640, 502, 142, 0, pi * 2);
    c.fill();
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ["#e884a3", "#bc75aa", "#926497"][j];
      c.beginPath();
      c.moveTo(0, 730);
      for (let i = 0; i <= w; i += 40)
        c.lineTo(
          i,
          631 -
            Math.pow(Math.abs((640 - i) / 640), 1.7) * 210 +
            43 * j +
            Math.sin(i / 60 + j * 27) * 23 +
            rand() * 30,
        );
      c.lineTo(w, 730);
      c.fill();
    }
    const sea = c.createLinearGradient(0, 630, 0, h);
    sea.addColorStop(0, "#ffaf9a");
    sea.addColorStop(0.42, "#bd8cc0");
    sea.addColorStop(1, "#708cc2");
    c.fillStyle = sea;
    c.fillRect(0, 630, w, 330);
    for (let i = 0; i < 650; i++) {
      const x = rand() * w,
        y = 636 + rand() * 315;
      c.fillStyle =
        Math.abs(x - 600) < rand() * 175 + 10 ? "#fff1a4ba" : "#ffdae334";
      c.fillRect(x, y, rand() * 83 + 18, rand() * 6 + 1);
    }
    for (const mirror of [false, true]) {
      c.save();
      if (mirror) {
        c.translate(w, 50);
        c.scale(-0.84, 0.95);
      }
      c.translate(143, 405);
      c.strokeStyle = "#583e78";
      c.lineWidth = 24;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-63, 300, 20, 640);
      c.stroke();
      c.fillStyle = "#583e78";
      for (let i = 0; i < 9; i++) {
        c.rotate(0.72);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(130, -118, 265, 53);
        for (let k = 10; k > 0; k--) {
          c.lineTo(24 * k, 38 - 68 * Math.sin(k * 0.29));
          c.lineTo(24 * k - 5, 53 - 68 * Math.sin(k * 0.29));
        }
        c.fill();
      }
      c.restore();
    }
  });
}

function illustration(
  parent: Parent,
  x: number,
  y: number,
  kind: number,
  angle = 0,
) {
  const g = group(parent, x, y, -2.9);
  g.rotation.z = angle;
  const w = kind === 0 ? 1.19 : 1.26,
    h = 1.57;
  box(g, 0, 0, 0, w + 0.09, h + 0.09, 0.09, cream, 0.045);
  const map = texture(440, 560, (c, W, H) => {
    const grad = c.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, ["#723dab", "#ff8fa3", "#357fa0"][kind]);
    grad.addColorStop(1, ["#fc609b", "#ffcb7e", "#8adecb"][kind]);
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
    c.translate(W / 2, 270);
    c.fillStyle = cream;
    if (kind === 0) {
      c.beginPath();
      c.arc(0, -25, 110, 0, pi * 2);
      c.fill();
      c.strokeStyle = "#ffb556";
      c.lineWidth = 18;
      c.beginPath();
      c.ellipse(0, -25, 184, 35, -0.4, 0, pi * 2);
      c.stroke();
      c.fillStyle = "#ffdfff";
      for (const [a, b] of [
        [-135, -157],
        [125, -136],
        [132, 90],
        [-102, 120],
      ]) {
        c.fillRect(a - 20, b - 5, 40, 10);
        c.fillRect(a - 5, b - 20, 10, 40);
      }
    } else if (kind === 1) {
      for (let i = 0; i < 8; i++) {
        c.rotate(pi / 4);
        c.beginPath();
        c.ellipse(0, -87, 52, 86, 0, 0, pi * 2);
        c.fill();
      }
      c.fillStyle = "#ffbb34";
      c.beginPath();
      c.arc(0, 0, 78, 0, pi * 2);
      c.fill();
      c.fillStyle = plum;
      c.fillRect(-34, -22, 11, 26);
      c.fillRect(23, -22, 11, 26);
      c.strokeStyle = plum;
      c.lineWidth = 8;
      c.beginPath();
      c.arc(0, 4, 41, 0.45, pi - 0.45);
      c.stroke();
    } else {
      for (let i = 0; i < 5; i++) {
        c.strokeStyle = i % 2 ? cream : "#ff7d98";
        c.lineWidth = 14;
        c.beginPath();
        c.arc(0, 0, 145 - i * 23, 0, pi * 2);
        c.stroke();
      }
    }
    c.fillStyle = cream;
    c.textAlign = "center";
    c.font = "69px Lilita";
    c.fillText(["AXIOM", "IN LOVE", "STEREO"][kind], 0, 231);
  });
  const picture = decal(g, 0, 0, 0.05, w, h, map);
  box(g, 0, h * 0.5, 0.054, 0.37, 0.135, 0.025, "#f4bc89").rotation.z = 0.09;
  return picture.material as T.MeshBasicMaterial;
}
function plant(p: Parent, x: number, y: number, z: number, scale: number) {
  const g = group(p, x, y, z);
  g.scale.setScalar(scale);
  cylinder(g, 0, 0.26, 0, 0.36, 0.52, "#f88961", 20, 0.255);
  cylinder(g, 0, 0.514, 0, 0.392, 0.12, cream, 20);
  cylinder(g, 0, 0.58, 0, 0.32, 0.03, plum);
  for (let i = 0; i < 12; i++) {
    const a = group(g, 0, 0.51, 0, i * 2.4);
    const leaf = group(a);
    leaf.rotation.z = 0.16 + 0.19 * (i % 6);
    const len = 0.83 + (i % 5) * 0.17;
    ball(
      leaf,
      0,
      len * 0.51,
      0,
      0.182,
      len * 0.52,
      0.072,
      ["#468977", "#80bc75", "#2da595"][i % 3],
    ).rotation.y = 0.54;
  }
}
function shadow(
  g: Parent,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  mat: T.Material,
) {
  panel(g, x, y, z, w, d, mat).rotation.x = -pi / 2;
}
function screen() {
  return texture(640, 480, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#391c69");
    grad.addColorStop(1, "#8658b2");
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fff2bd";
    c.font = "49px Lilita";
    c.textAlign = "center";
    c.fillText("JOEY.OS", w * 0.5, 389);
    const bits = [
      "01100110",
      "11111111",
      "11111111",
      "01111110",
      "00111100",
      "00011000",
    ];
    bits.forEach((row, i) =>
      row.split("").forEach((v, j) => {
        if (v === "1") {
          c.fillStyle =
            i === 1 && j === 1 ? "#ffefc4" : i < 4 ? "#ff5695" : "#e52b87";
          c.fillRect(192 + j * 32, 98 + i * 32, 32, 32);
        }
      }),
    );
    c.fillStyle = "#fff6ad";
    for (const [x, y] of [
      [90, 126],
      [482, 204],
      [152, 250],
      [530, 75],
    ]) {
      c.fillRect(x - 4, y - 16, 8, 32);
      c.fillRect(x - 16, y - 4, 32, 8);
    }
    c.fillStyle = "#ecaffe1c";
    for (let i = 0; i < h; i += 8) c.fillRect(0, i, w, 3);
  });
}
function desk(g: Parent, ao: T.Material) {
  const d = group(g, -3.83, 0, -1.72, 0.12);
  shadow(d, 0, 0.02, 0, 5.3, 3.15, ao);
  box(d, 0, 1.52, 0, 3.9, 0.17, 1.85, cream, 0.08);
  box(d, 0, 1.39, 0, 3.78, 0.12, 1.71, "#fa945c", 0.04);
  for (const i of [-1, 1]) {
    box(d, i * 1.47, 0.69, 0, 0.71, 1.36, 1.56, "#ffa088", 0.045);
    for (let k = 0; k < 3; k++) {
      box(
        d,
        i * 1.47,
        0.29 + k * 0.43,
        0.79,
        0.68,
        0.4,
        0.079,
        "#ffe0b1",
        0.03,
      );
      ball(d, i * 1.47, 0.32 + k * 0.43, 0.854, 0.07, 0.07, 0.065, candy);
    }
  }
  const pc = group(d, -0.22, 1.61, -0.29);
  shadow(pc, 0, 0.003, 0, 2.7, 1.95, ao);
  box(pc, 0, 0.11, 0, 1.46, 0.2, 1.03, candy, 0.09);
  box(pc, 0, 0.82, 0, 1.78, 1.38, 1.15, "#ff6894", 0.21);
  box(pc, 0, 0.82, 0.405, 1.76, 1.355, 0.496, cream, 0.182);
  box(pc, 0, 0.9, 0.636, 1.492, 1.06, 0.105, plum, 0.05);
  decal(pc, 0, 0.899, 0.693, 1.418, 0.98, screen());
  box(pc, -0.32, 0.279, 0.658, 0.695, 0.045, 0.015, violet);
  ball(pc, 0.63, 0.277, 0.663, 0.055, 0.042, 0.036, ink("#8bffd7"));
  for (const side of [-1, 1]) {
    const x = side * 1.2 - 0.2;
    box(d, x, 2.08, -0.15, 0.448, 0.946, 0.55, aqua, 0.09);
    for (let k = 0; k < 2; k++) {
      cylinder(
        d,
        x,
        1.914 + k * 0.406,
        0.146,
        0.164,
        0.061,
        plum,
        22,
      ).rotation.x = pi / 2;
      cylinder(
        d,
        x,
        1.914 + k * 0.406,
        0.181,
        0.094,
        0.02,
        candy,
        22,
      ).rotation.x = pi / 2;
    }
  }
  box(d, -0.15, 1.661, 0.623, 1.445, 0.095, 0.457, candy, 0.036);
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 13; k++)
      box(
        d,
        -0.761 + 0.102 * k,
        1.725,
        0.48 + j * 0.092,
        0.091,
        0.064,
        0.078,
        k === 12 || j === 3 ? aqua : cream,
        0.013,
      );
  ball(d, 0.862, 1.685, 0.598, 0.145, 0.107, 0.21, cream);
  plant(d, 1.55, 1.61, -0.38, 0.62);
  // A padded swivel chair.
  const chair = group(g, -4.35, 0, 0.21, -0.59);
  shadow(chair, 0, 0.026, 0, 2.35, 2.15, ao);
  cylinder(chair, 0, 0.54, 0, 0.119, 0.91, violet);
  for (let i = 0; i < 5; i++) {
    const arm = group(chair, 0, 0, 0, (i * 2 * pi) / 5);
    box(arm, 0, 0.249, 0.36, 0.119, 0.105, 0.8, cream);
    ball(arm, 0, 0.143, 0.715, 0.14, 0.14, 0.14, violet);
  }
  box(chair, 0, 1.01, 0, 1.5, 0.33, 1.21, "#efa2cf", 0.15);
  box(chair, 0, 1.72, 0.538, 1.48, 1.45, 0.37, "#cc79c4", 0.17).rotation.x =
    0.12;
  heart(chair, 0, 1.852, 0.754, 0.637, cream);
}

// Folded paper sits in front of the glass. Each face has a different paper tone.
function origami(
  parent: Parent,
  x: number,
  y: number,
  z: number,
  kind: "crane" | "heart" | "rose",
  color: string,
) {
  const paper = group(parent, x, y, z);
  const tri = (a: number[], b: number[], c: number[], paint: string) => {
    const shape = new T.BufferGeometry();
    shape.setAttribute(
      "position",
      new T.Float32BufferAttribute([...a, ...b, ...c], 3),
    );
    shape.computeVertexNormals();
    paper.add(
      new T.Mesh(
        shape,
        new T.MeshLambertMaterial({ color: paint, side: T.DoubleSide }),
      ),
    );
  };
  if (kind === "crane") {
    const keel = [0, -0.2, 0],
      top = [0, 0.16, 0.02],
      beak = [-0.61, 0.45, 0.07];
    for (const dir of [-1, 1]) {
      tri([-0.23, 0, 0], keel, [0, 0.085, dir * 0.2], color);
      tri([0.22, 0, 0], keel, [0, 0.085, dir * 0.2], "#ff926d");
      tri([-0.23, 0, 0], [0.22, 0, 0], [0, 0.085, dir * 0.2], cream);
      tri([-0.23, 0, 0], [0.22, 0, 0], top, color);
      const tip = [dir * 0.22, 0.64, dir * 0.73];
      tri([-0.23, 0, 0], [0, 0.085, dir * 0.2], tip, color);
      tri([0.22, 0, 0], [0, 0.085, dir * 0.2], tip, "#ff9d87");
    }
    tri([-0.24, -0.1, 0], [-0.06, 0.02, 0], beak, color);
    tri(beak, [-0.51, 0.32, 0.045], [-0.78, 0.26, 0.085], cream);
    tri([0.08, -0.04, 0], [0.19, -0.12, 0], [0.83, 0.42, 0], color);
    paper.rotation.y = -0.62;
  } else if (kind === "heart") {
    const points = [
      [0, 0.19],
      [0.19, 0.37],
      [0.4, 0.37],
      [0.55, 0.21],
      [0.55, 0],
      [0, -0.51],
      [-0.55, 0],
      [-0.55, 0.21],
      [-0.4, 0.37],
      [-0.19, 0.37],
    ];
    for (let i = 0; i < points.length; i++)
      tri(
        [0, 0, 0.21],
        [...points[i], 0],
        [...points[(i + 1) % points.length], 0],
        i === 4 || i === 6 ? "#ef497f" : color,
      );
  } else {
    for (let i = 0; i < 12; i++) {
      const t = i * 2,
        r = 0.5 - i * 0.028;
      tri(
        [0, -0.34, 0],
        [Math.cos(t) * r, 0.2 + i * 0.024, Math.sin(t) * r],
        [Math.cos(t + 1.75) * r, 0.34 + i * 0.024, Math.sin(t + 1.75) * r],
        i % 2 ? color : "#c62959",
      );
    }
  }
  return paper;
}

function bed(g: Parent, ao: T.Material) {
  const b = group(g, 4.01, 0, -0.3);
  shadow(b, 0, 0.015, 0.1, 5, 6.5, ao);
  box(b, 0, 0.47, 0, 3.46, 0.65, 5.02, "#cb6494", 0.23);
  box(b, 0, 1.434, -2.337, 3.57, 2.6, 0.34, candy, 0.16);
  for (let j = -2; j <= 2; j++)
    box(
      b,
      j * 0.66,
      1.93,
      -2.199,
      0.68,
      1.62 + 0.35 * Math.cos(j * 1.12),
      0.42,
      "#ffacc1",
      0.18,
    );
  box(b, 0, 0.872, 0, 3.47, 0.49, 4.93, cream, 0.21);
  for (const d of [-1, 1]) {
    const pillow = box(
      b,
      d * 0.766,
      1.426,
      -1.638,
      1.47,
      0.61,
      0.966,
      cream,
      0.287,
    );
    pillow.rotation.x = 0.31;
    pillow.rotation.z = d * 0.06;
  }
  const duvet = group(b, 0, 1.18, 0.671);
  box(duvet, 0, 0, 0, 3.604, 0.425, 3.76, "#ac91e8", 0.194);
  box(duvet, 0, 0.182, -1.586, 3.62, 0.313, 0.699, "#eaa9e5", 0.156);
  for (let k = 0; k < 6; k++)
    for (let i = 0; i < 7; i++) {
      if ((i + k) % 2 === 0)
        box(
          duvet,
          (i - 3) * 0.46,
          0.215,
          (k - 2) * 0.46,
          0.46,
          0.012,
          0.46,
          "#d7b8f3",
        );
    }
  for (let i = 0; i < 7; i++)
    box(duvet, (i - 3) * 0.46, 0.221, 1.632, 0.459, 0.05, 0.105, cream, 0.02);
  heart(b, -0.77, 1.853, -1.23, 1.084, candy).rotation.x = -0.26;
  // Little bear at the foot of the bed.
  const bear = group(b, -0.77, 1.427, 0.912, -0.35);
  ball(bear, 0, 0.39, 0, 0.442, 0.491, 0.378, "#f5a96d");
  ball(bear, 0, 1.008, 0, 0.529, 0.47, 0.456, "#ffbe82", 22);
  for (const side of [-1, 1]) {
    ball(bear, side * 0.361, 1.363, 0, 0.217, 0.21, 0.123, "#ffb572");
    ball(bear, side * 0.361, 1.368, 0.095, 0.141, 0.138, 0.04, "#f88776");
    ball(bear, side * 0.184, 1.062, 0.43, 0.045, 0.058, 0.032, plum);
    ball(bear, side * 0.358, 0.164, 0.28, 0.188, 0.182, 0.237, "#ffb572");
    if (side === -1)
      ball(
        bear,
        side * 0.407,
        0.543,
        0.132,
        0.14,
        0.281,
        0.16,
        "#ffb572",
      ).rotation.z = side * 0.55;
  }
  ball(bear, 0, 0.906, 0.432, 0.189, 0.139, 0.049, cream);
  ball(bear, 0, 0.978, 0.486, 0.078, 0.045, 0.031, plum);
  heart(bear, 0, 0.51, 0.375, 0.48, candy);
  const shoulder = group(bear, 0.358, 0.705, 0.135);
  ball(
    shoulder,
    0.028,
    -0.18,
    0.044,
    0.144,
    0.298,
    0.157,
    "#ffb572",
  ).rotation.z = 0.08;
  shoulder.rotation.z = 0.45;
  const blush = group(bear);
  for (const side of [-1, 1])
    ball(
      blush,
      side * 0.279,
      0.947,
      0.386,
      0.092,
      0.045,
      0.042,
      ink("#ff82a4"),
    );
  blush.visible = false;
  // Bedside table and mushroom lamp.
  const table = group(g, 1.816, 0, -1.929);
  shadow(table, 0, 0.025, 0, 2.36, 2.59, ao);
  box(table, 0, 0.65, 0, 1.172, 1.24, 1.23, "#cf6d91", 0.1);
  box(table, 0, 1.32, 0, 1.276, 0.151, 1.287, cream, 0.065);
  for (let k = 0; k < 2; k++) {
    box(table, 0, 0.38 + 0.56 * k, 0.597, 1.046, 0.472, 0.11, "#ff9979", 0.055);
    ball(table, 0, 0.38 + 0.56 * k, 0.701, 0.088, 0.086, 0.067, cream);
  }
  ball(table, 0, 1.759, 0, 0.25, 0.457, 0.254, "#fff6c7");
  ball(table, 0, 2.18, 0, 0.522, 0.333, 0.513, ink("#ffae68"), 24);
  cylinder(table, 0, 2.067, 0, 0.51, 0.064, ink("#fff2ad"), 24);
  return { bear, shoulder, blush };
}

function stereo(g: Parent, ao: T.Material) {
  const t = group(g, 0, 0, -1.146);
  shadow(t, 0, 0.025, 0, 3.78, 2.36, ao);
  for (const s of [-1, 1])
    box(t, s * 1.136, 0.484, 0, 0.121, 0.938, 1.214, "#e08162", 0.04);
  box(t, 0, 0.952, 0, 2.757, 0.136, 1.354, cream, 0.059);
  box(t, 0, 0.256, 0, 2.53, 0.115, 1.232, "#faad7f", 0.051);
  for (let i = 0; i < 11; i++)
    box(
      t,
      -0.994 + i * 0.155,
      0.557,
      0.158,
      0.134,
      0.449 - (i % 3) * 0.05,
      0.728,
      colors[i % 5],
      0.013,
    );
  for (let i = 0; i < 3; i++)
    box(
      t,
      0.794,
      0.337 + i * 0.143,
      0.136,
      0.52,
      0.129,
      0.89,
      colors[4 - i],
      0.027,
    );
  const radio = group(t, -0.316, 1.062, 0.006);
  shadow(radio, 0, -0.032, 0, 2.69, 1.35, ao);
  box(radio, 0, 0.456, 0, 1.76, 0.926, 0.643, aqua, 0.145);
  box(radio, 0, 0.446, 0.267, 1.69, 0.813, 0.193, "#ffecaf", 0.088);
  tube(
    radio,
    [
      [-0.495, 0.859, -0.041],
      [-0.464, 1.154, -0.041],
      [0, 1.202, -0.041],
      [0.464, 1.154, -0.041],
      [0.495, 0.859, -0.041],
    ],
    0.052,
    plum,
  );
  for (const s of [-1, 1]) {
    for (const [r, d, col] of [
      [0.297, 0.366, candy],
      [0.25, 0.401, plum],
      [0.205, 0.423, violet],
      [0.116, 0.451, aqua],
    ] as const)
      cylinder(radio, s * 0.506, 0.403, d, r, 0.045, col, 27).rotation.x =
        pi / 2;
  }
  box(radio, 0, 0.46, 0.368, 0.443, 0.351, 0.058, "#5b3678", 0.02);
  box(radio, 0, 0.43, 0.408, 0.298, 0.168, 0.045, "#fa6590", 0.016);
  for (const s of [-1, 1])
    ball(radio, 0.087 * s, 0.43, 0.435, 0.047, 0.047, 0.012, cream);
  for (let j = 0; j < 5; j++)
    box(
      radio,
      (j - 2) * 0.094,
      0.937,
      0.163,
      0.076,
      0.098,
      0.152,
      j === 0 ? candy : cream,
      0.015,
    );
  // A chunky flip phone propped open beside the stereo.
  const phone = group(t, 0.862, 1.056, 0.091, -0.27);
  box(phone, 0, 0.039, 0.18, 0.376, 0.103, 0.547, candy, 0.05);
  const lid = group(phone, 0, 0.049, -0.067);
  lid.rotation.x = -0.37;
  box(lid, 0, 0.337, 0, 0.39, 0.66, 0.105, "#ff789d", 0.052);
  box(lid, 0, 0.36, 0.056, 0.304, 0.391, 0.016, plum, 0.008);
  heart(lid, 0, 0.356, 0.077, 0.177, cream);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      box(
        phone,
        (i - 1) * 0.094,
        0.102,
        0.08 + j * 0.119,
        0.075,
        0.034,
        0.078,
        cream,
        0.01,
      );
}

function roomShell(g: Parent, ao: T.Material) {
  box(g, 0, 3.393, -3.1, 14, 7, 0.19, "#f8a899");
  for (let i = -19; i <= 19; i++)
    box(g, i * 0.381, 3.2, -2.994, 0.064, 7, 0.015, "#ffc2a3");
  for (let i = 0; i < 21; i++) {
    box(
      g,
      0,
      -0.1,
      -2.761 + i * 0.56,
      14,
      0.2,
      0.552,
      i % 2 ? "#f5997e" : "#fba386",
    );
  }
  box(g, 0, 0.185, -2.952, 14, 0.37, 0.123, cream);
  const view = group(g, 0, 3.54, -2.88);
  box(view, 0, 0, 0, 4.766, 3.8, 0.237, "#f39183", 0.105);
  box(view, 0, 0, 0.108, 4.6, 3.722, 0.223, cream, 0.103);
  const day = decal(view, 0, 0, 0.23, 4.312, 3.481, coast());
  const night = decal(view, 0, 0, 0.23, 4.312, 3.481, midnight());
  night.visible = false;
  for (const i of [-1, 1]) {
    box(view, i * 1.198, 0, 0.256, 0.084, 3.579, 0.096, cream);
    for (let j = 0; j < 4; j++) {
      const x = 1.962 + 0.133 * j;
      tube(
        view,
        [
          [i * (x - 0.2), 1.95, 0.38],
          [i * x, 0.92, 0.3],
          [i * (x + 0.126), -0.47, 0.34],
          [i * (x + 0.031), -1.824, 0.34],
        ],
        0.177,
        j % 2 ? "#ed7397" : "#ff91a9",
      );
    }
    box(view, i * 2.272, -0.46, 0.411, 0.75, 0.161, 0.315, gold, 0.075);
  }
  box(view, 0, -1.881, 0.21, 5.182, 0.167, 0.817, cream, 0.068);
  box(view, 0, 0.87, 0.256, 4.438, 0.075, 0.101, cream);
  box(view, 0, 1.966, 0.377, 5.611, 0.11, 0.109, plum, 0.042);
  for (const i of [-1, 1])
    ball(view, 2.732 * i, 1.966, 0.37, 0.142, 0.142, 0.142, gold);
  plant(view, -1.279, -1.795, 0.34, 0.64);

  // Collectable paper sculptures and the prize shelf.
  const crane = origami(g, 0.857, 3.22, -2.166, "crane", cream);
  crane.scale.setScalar(0.624);
  tube(
    g,
    [
      [0.857, 5.462, -2.166],
      [0.857, 3.291, -2.166],
    ],
    0.01,
    cream,
  );
  const folded = origami(g, -0.815, 4.07, -2.1, "heart", candy);
  folded.scale.setScalar(0.5);
  tube(
    g,
    [
      [-0.815, 5.462, -2.1],
      [-0.815, 4.06, -2.1],
    ],
    0.01,
    cream,
  );
  const rose = origami(view, 0.86, -1.29, 0.34, "rose", candy);
  rose.scale.setScalar(0.52);
  rose.rotation.x = 0.34;
  cylinder(view, 0.86, -1.61, 0.34, 0.021, 0.391, "#429771");
  cylinder(view, 0.86, -1.71, 0.34, 0.117, 0.231, aqua);
  const decals = [
    illustration(g, -4.812, 4.107, 0, 0.09),
    illustration(g, -3.397, 4.411, 1, -0.054),
    illustration(g, 4.872, 4.123, 2, -0.063),
  ];
  box(g, 3.409, 3.41, -2.673, 1.5, 0.133, 0.615, cream, 0.04);
  const cup = group(g, 3.359, 3.472, -2.574);
  box(cup, 0, 0.083, 0, 0.547, 0.167, 0.4, violet, 0.041);
  cylinder(cup, 0, 0.349, 0, 0.07, 0.533, gold);
  cylinder(cup, 0, 0.677, 0, 0.338, 0.434, "#ffbd41", 20, 0.129);
  for (const i of [-1, 1]) ring(cup, i * 0.247, 0.715, 0, 0.17, 0.04, gold);
  heart(cup, 0, 0.675, 0.261, 0.259, candy);
  for (let j = 0; j < 2; j++) {
    const s = j ? 1 : -1;
    box(g, s * 6.122, 3.25, 1.33, 0.15, 6.5, 9, "#c67596");
    box(g, s * 6.022, 0.147, 1.33, 0.09, 0.296, 9, cream);
    const side = group(g, s * 6.038, 0, -0.85, (-s * pi) / 2);
    for (let k = 0; k < 5; k++) {
      box(side, 0, 0.593 + k * 1.206, 0, 2.22, 0.119, 0.773, "#855380");
      for (let m = 0; m < 8; m++)
        box(
          side,
          -0.89 + 0.218 * m,
          1.029 + k * 1.206,
          0.038,
          0.213,
          0.75 - ((k + m) % 3) * 0.123,
          0.52,
          colors[(m + j + k) % 5],
        );
    }
  }
  // A scalloped wire of fairy lights.
  const wire = [];
  for (let i = 0; i <= 36; i++) {
    const x = (i - 18) * 0.335,
      y = 5.41 + 0.375 * Math.cos(x * 1.094);
    wire.push([x, y, -1.978]);
    if (i % 2 === 0)
      ball(
        g,
        x,
        y - 0.072,
        -1.978,
        0.083,
        0.121,
        0.083,
        ink(i % 4 ? "#ffe99f" : "#fff7c3"),
      );
  }
  tube(g, wire, 0.022, violet);
  // Oval braided rug with a pale heart in the middle.
  for (const [k, r, color] of [
    [0, 1, "#d35180"],
    [1, 0.955, cream],
    [2, 0.921, "#ff839a"],
  ] as const) {
    const rug = cylinder(g, 0, 0.022 + 0.008 * k, 1.13, r, 0.012, color, 64);
    rug.scale.set(2.91, 1, 1.77);
  }
  heart(g, 0, 0.06, 1.247, 1.228, cream).rotation.x = -pi / 2;
  shadow(g, 0, 0.01, -2.708, 14, 2, ao);
  return { day, night, crane, decals };
}

export function makeBedroom() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.045, 45);
  scene.background = new T.Color("#efa196");
  const light = new T.DirectionalLight("#ffdeb1", 1.98);
  light.position.set(-5, 8, 4);
  light.castShadow = true;
  Object.assign(light.shadow.camera, {
    left: -9,
    right: 9,
    top: 9,
    bottom: -9,
    near: 0.1,
    far: 28,
  });
  light.shadow.mapSize.set(1536, 1536);
  light.shadow.normalBias = 0.019;
  light.shadow.bias = -0.0003;
  const ambient = new T.HemisphereLight("#ffe5ef", "#e19fd4", 1.98);
  const monitor = new T.PointLight("#ff56a6", 0, 4.9);
  monitor.position.set(-3.96, 2.48, -0.684);
  scene.add(light, ambient, monitor);
  const glow = new T.PointLight("#ffb553", 6.4, 3.9);
  glow.position.set(1.71, 2.23, -1.58);
  scene.add(glow);
  const sunset = new T.PointLight("#ffc47c", 10, 6);
  sunset.position.set(0.1, 3.4, -1.57);
  scene.add(sunset);
  const g = group(scene),
    ao = shade();
  const { day, night, crane, decals } = roomShell(g, ao);
  desk(g, ao);
  bedroomKeepsakes(g);
  origami(g, -2.82, 2.64, -1.98, "crane", "#ff99bd").scale.setScalar(0.34);
  origami(g, 3.94, 3.56, -2.51, "crane", aqua).scale.setScalar(0.33);
  origami(g, -0.94, 2.04, -2.38, "crane", "#ffb249").scale.setScalar(0.38);
  stereo(g, ao);
  const { bear, shoulder, blush } = bed(g, ao);
  scene.attach(crane);
  scene.attach(bear);
  bear.remove(shoulder, blush);
  batch(bear);
  bear.add(shoulder, blush);
  batch(g);
  let wave = 0,
    seconds = 0;
  const sparkles = group(scene);
  const rnd = random(55);
  const starMap = texture(64, 64, (c, w, h) => {
    c.translate(w / 2, h / 2);
    const glow = c.createRadialGradient(0, 0, 0, 0, 0, 32);
    glow.addColorStop(0, "#ffdca4");
    glow.addColorStop(1, "#ffaaf000");
    c.fillStyle = glow;
    c.fillRect(-32, -32, 64, 64);
    c.fillStyle = "#ffffdf";
    c.fill(new Path2D("M0 -27 Q2 0 20 0 Q1 2 0 27 Q-2 0 -20 0 Q-1 -2 0 -27"));
  });
  const starlight = new T.MeshBasicMaterial({
    map: starMap,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  for (let i = 0; i < 58; i++)
    panel(
      sparkles,
      (rnd() - 0.5) * 11,
      0.36 + rnd() * 5.41,
      -1.67 + rnd() * 4,
      0.14,
      0.14,
      starlight,
    );
  sparkles.visible = false;
  // A soft lens glow belongs to the bulb, not the camera.
  const halo = new T.MeshBasicMaterial({
    map: texture(128, 128, (c) => {
      const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, "#ffd27caa");
      gradient.addColorStop(0.32, "#ffa55059");
      gradient.addColorStop(1, "#ff6a4f00");
      c.fillStyle = gradient;
      c.fillRect(0, 0, 128, 128);
    }),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.67;
    panel(g, x, 5.338 + 0.375 * Math.cos(x * 1.094), -1.825, 0.95, 0.95, halo);
  }
  panel(g, 1.81, 2.17, -1.35, 2.4, 2.4, halo);
  const crt = halo.clone();
  crt.opacity = 0.34;
  panel(g, -3.95, 2.5, -1.18, 2.55, 1.79, crt);
  const hotspots: T.Mesh[] = [];
  function touch(
    page: RoomPage,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const volume = box(
      scene,
      x,
      y,
      z,
      w,
      h,
      d,
      new T.MeshBasicMaterial({ visible: false }),
    );
    volume.castShadow = false;
    volume.userData.page = page;
    hotspots.push(volume);
  }
  touch("pc", -3.88, 2.14, -1.54, 3.65, 2.1, 1.59);
  touch("album", -4.04, 4.25, -2.75, 3.29, 2.08, 0.27);
  touch("album", 3.98, 4.16, -2.62, 3.36, 1.87, 0.58);
  touch("story", 3.93, 1, -0.21, 3.55, 2.4, 4.97);
  touch("story", 0, 3.5, -2.72, 4.19, 3.36, 0.43);
  touch("phone", 0.842, 1.388, -1, 0.68, 1.05, 0.9);
  touch("music", -0.286, 1.6, -1, 1.88, 1.33, 0.993);
  const ray = new T.Raycaster(),
    anchor = new T.Vector3();
  let desired = 0,
    pan = 0;
  let objects: HTMLButtonElement[] = [];
  const anchors: Record<string, [number, number, number]> = {
    lamp: [1.816, 2.109, -1.88],
    bear: [3.18, 2.246, 0.763],
    // Door painted at (598, 405) in the 1280 × 960 midnight panorama.
    door: [-0.142, 3.812, -2.65],
    story: [-2.29, 1.98, -1.42],
    fold: [0.857, 3.33, -2.166],
    hall: [3.359, 3.85, -2.574],
    sweater: [4.55, 1.76, 0.11],
  };
  function setNight(enabled: boolean) {
    night.visible = enabled;
    day.visible = !enabled;
    sparkles.visible = enabled;
    ambient.color.set(enabled ? "#ad94fe" : "#ffe5ef");
    ambient.groundColor.set(enabled ? "#a94dcf" : "#e19fd4");
    ambient.intensity = enabled ? 1.24 : 1.98;
    light.color.set(enabled ? "#9370fc" : "#ffdeb1");
    light.intensity = enabled ? 0.85 : 1.98;
    sunset.color.set(enabled ? "#74bfff" : "#ffc47c");
    sunset.intensity = enabled ? 20 : 10;
    glow.intensity = enabled ? 10 : 6.4;
    monitor.intensity = enabled ? 10 : 1.8;
    halo.opacity = enabled ? 1.4 : 1;
    scene.background = new T.Color(enabled ? "#4c3677" : "#efa196");
    for (const mat of decals) mat.color.set(enabled ? "#cfb5fc" : "#ffffff");
  }
  return {
    scene,
    light,
    reset() {
      desired = pan = 0;
      objects = [];
      setNight(false);
      wave = 0;
    },
    setNight,
    wave() {
      wave = 1.9;
    },
    get night() {
      return night.visible;
    },
    markers(buttons: HTMLButtonElement[]) {
      objects = buttons;
    },
    turn(side: number) {
      desired = side;
    },
    get moving() {
      return wave > 0 || Math.abs(desired - pan) > 0.001;
    },
    pick(x: number, y: number) {
      ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), camera);
      return ray.intersectObjects(hotspots, false)[0]?.object.userData.page as
        RoomPage | undefined;
    },
    render(
      renderer: T.WebGLRenderer,
      aspect: number,
      dt: number,
      reduced: boolean,
      arrival: number,
    ) {
      pan +=
        reduced || Math.abs(desired - pan) < 0.001
          ? desired - pan
          : (desired - pan) * (1 - Math.exp(-dt * 7));
      const close = Math.abs(pan),
        wide = Math.min(1, Math.max(0, (aspect - 0.7) / 0.6));
      const x = pan * 3.56;
      camera.aspect = aspect;
      camera.position.set(
        x * 0.93,
        3.68 + 0.8 * (1 - arrival),
        6.59 + 1.86 * (1 - arrival) - wide * close * 2.2,
      );
      camera.fov =
        Math.min(58, Math.max(37, (2 * Math.atan(0.733 / aspect) * 180) / pi)) -
        wide * close * 4;
      camera.lookAt(x, 2.23, -2);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      objects.forEach((el) => {
        const [x, y, z] = anchors[el.dataset.anchor!];
        anchor.set(x, y, z).project(camera);
        el.style.left = (anchor.x + 1) * 50 + "%";
        el.style.top = (1 - anchor.y) * 50 + "%";
        el.hidden = Math.abs(anchor.x) > 0.917 || Math.abs(anchor.y) > 0.85;
      });
      if (!reduced) seconds += dt;
      wave = Math.max(0, wave - dt);
      const motion =
        wave > 0 && !reduced ? Math.min(1, wave * 3, (1.9 - wave) * 3) : 0;
      shoulder.rotation.z = 0.45 + motion * (1.77 + 0.47 * Math.sin(wave * 13));
      bear.rotation.z = 0.123 * motion;
      bear.rotation.y = -0.35 + 0.22 * motion;
      blush.visible = wave > 0;
      if (night.visible) {
        crane.rotation.y = -0.62 + 0.28 * Math.sin(seconds * 0.55);
        sparkles.position.y = 0.12 * Math.sin(seconds * 0.45);
        sparkles.children.forEach((star, i) =>
          star.scale.setScalar(
            0.19 +
              Math.pow(0.5 + 0.5 * Math.sin(seconds * 1.55 + i * 3.81), 4) *
                1.19,
          ),
        );
      } else crane.rotation.y = -0.62;
      renderer.render(scene, camera);
    },
  };
}
