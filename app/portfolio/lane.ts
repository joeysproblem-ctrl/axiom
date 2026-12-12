import {
  pins,
  pathX,
  gutterAt,
  clamp,
  total,
  type Game,
  type Delivery,
  type Shot,
} from "./bowling";
type C = CanvasRenderingContext2D;
const tau = Math.PI * 2;
function ellipse(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string | CanvasGradient,
) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function rect(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  col: string | CanvasGradient,
) {
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function poly(c: C, col: string, ...p: number[]) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  c.fillStyle = col;
  c.fill();
}
function grad(
  c: C,
  x: number,
  y: number,
  X: number,
  Y: number,
  ...colors: string[]
) {
  const g = c.createLinearGradient(x, y, X, Y);
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
  return g;
}
function pin(c: C, x: number, y: number, u: number, fall = 0, dir = 1) {
  c.save();
  c.translate(x, y);
  c.scale(u, u);
  ellipse(c, 0, 0, 0.28, 0.052, "#58265062");
  c.rotate(fall * dir * 1.64);
  const body = grad(
    c,
    -0.21,
    0,
    0.21,
    0,
    "#ab93ff",
    "#fff9ec",
    "#fffdf2",
    "#ffb7dc",
  );
  c.beginPath();
  c.moveTo(-0.14, 0);
  c.bezierCurveTo(-0.36, -0.38, -0.04, -0.54, -0.106, -0.83);
  c.bezierCurveTo(-0.25, -1.24, 0.25, -1.24, 0.106, -0.83);
  c.bezierCurveTo(0.04, -0.54, 0.36, -0.38, 0.14, 0);
  c.closePath();
  c.lineWidth = 0.024;
  c.strokeStyle = "#672a65";
  c.stroke();
  c.fillStyle = body;
  c.fill();
  c.fillStyle = "#fa235c";
  c.fillRect(-0.095, -0.794, 0.19, 0.065);
  c.fillRect(-0.105, -0.697, 0.21, 0.059);
  c.restore();
}
function ball(
  c: C,
  x: number,
  y: number,
  r: number,
  angle: number,
  color: string,
) {
  ellipse(c, x, y, r * 1.33, r * 0.28, "#58225055");
  c.save();
  c.translate(x, y - r);
  ellipse(c, 0, 0, r, r, "#461f5b");
  const g = c.createRadialGradient(-r * 0.36, -r * 0.6, 0, 0, 0, r);
  ["#fff3e7", color, color, "#8f328b", "#5e245e"].forEach((s, i) =>
    g.addColorStop(i / 4, s),
  );
  ellipse(c, 0, 0, r * 0.98, r * 0.98, g);
  c.rotate(angle);
  for (const [dx, dy] of [
    [0.06, -0.34],
    [0.39, -0.28],
    [0.14, 0.06],
  ])
    ellipse(c, r * dx, r * dy, r * 0.11, r * 0.127, "#361637");
  c.restore();
  ellipse(c, x - r * 0.49, y - r * 1.51, r * 0.177, r * 0.11, "#fff5dfde");
}
export function drawLane(
  c: C,
  w: number,
  h: number,
  game: Game,
  s: Shot,
  d: Delivery | null,
  progress: number,
) {
  const mid = w / 2,
    near = Math.min(w * 0.85, h * 1.84),
    far = Math.min(near * 0.47, h * 0.61);
  // The foul line and pin deck are projected on two horizontal planes.
  function point(x: number, t: number, lane = 0) {
    const depth = (1.44 * t) / (1 + 0.44 * t),
      width = near + (far - near) * depth;
    return {
      x: mid + (x / 4.12 + lane * 1.29) * width,
      y: h * (0.9 - 0.47 * depth),
      u: width / 4.12,
    };
  }
  const scene = grad(c, 0, 0, 0, h, "#241443", "#512273", "#ad60b7", "#5a318b");
  rect(c, 0, 0, w, h, 0, scene);
  const horizon = h * 0.365;
  // Fluorescent ceiling, starburst wallpaper and numbered bays.
  for (let k = -12; k <= 12; k++) {
    const x = mid + k * far * 0.83,
      end = mid + k * far * 0.49;
    poly(
      c,
      "#9164ef60",
      x - 4,
      0,
      x + 4,
      0,
      end + 2,
      h * 0.122,
      end - 2,
      h * 0.122,
    );
    if (k % 2) {
      c.shadowBlur = 10;
      c.shadowColor = "#ff99ef";
      poly(
        c,
        "#ffd2e6",
        x - 8,
        0,
        x + 8,
        0,
        end + 4,
        h * 0.101,
        end - 4,
        h * 0.101,
      );
      c.shadowBlur = 0;
    }
  }
  rect(
    c,
    0,
    h * 0.121,
    w,
    h * 0.237,
    0,
    grad(c, 0, h * 0.12, 0, h * 0.36, "#7d3ba8", "#fe8fc9", "#9385fb"),
  );
  for (let i = 0; i < Math.ceil(w / (far * 0.4)) + 2; i++) {
    const x = i * far * 0.4;
    for (const [offset, color] of [
      [0, "#ffd388"],
      [0.025, "#ffa2cc"],
      [0.05, "#7846ab"],
    ] as const) {
      const y = (0.23 + offset) * h;
      poly(
        c,
        color,
        x - far * 0.4,
        y,
        x,
        y - h * 0.076,
        x + far * 0.4,
        y,
        x + far * 0.4,
        y + h * 0.029,
        x,
        y - h * 0.047,
        x - far * 0.4,
        y + h * 0.029,
      );
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = (((i * 97) % 211) / 211) * w,
      y = h * (0.136 + ((i * 31) % 120) / 990);
    c.fillStyle = i % 2 ? "#a7ffff" : "#fff5bc";
    c.font = h * 0.027 + "px serif";
    c.fillText(i % 3 ? "·" : "✦", x, y);
  }
  rect(c, 0, h * 0.292, w, h * 0.085, 0, "#371a56");
  for (const [y, color] of [
    [0.282, "#a5fff2"],
    [0.302, "#ff94cd"],
    [0.36, "#aaffff"],
  ] as const) {
    c.shadowColor = color;
    c.shadowBlur = 12;
    rect(c, 0, h * y, w, h * 0.008, 0, color);
    c.shadowBlur = 0;
  }
  // Patterned carpet between the banks of lanes.
  rect(c, 0, horizon, w, h, 0, "#48216d");
  for (let i = 0; i < 200; i++) {
    const x = (((i * 137) % 211) / 211) * w,
      y = horizon + (h * ((i * 39) % 199)) / 311;
    c.save();
    c.translate(x, y);
    c.rotate(i * 0.79);
    c.scale(0.36 + y / h, 0.36 + y / h);
    if (i % 4 === 0) poly(c, "#a957bd", -6, -5, 9, -1, -2, 8);
    else rect(c, -5, -2, 12, 3, 2, i % 3 ? "#47c5c7" : "#ef6fa4");
    c.restore();
  }
  for (let lane = -3; lane <= 3; lane++) {
    const stripe = (x: number, b: number, col: string) => {
      const a = point(x, -0.135, lane),
        q = point(b, -0.135, lane),
        f = point(b, 1.2, lane),
        e = point(x, 1.2, lane);
      poly(c, col, a.x, h, q.x, h, f.x, horizon, e.x, horizon);
    };
    const bay = point(0, 1.2, lane);
    rect(
      c,
      bay.x - bay.u * 2.55,
      h * 0.307,
      bay.u * 5.1,
      0.069 * h,
      4,
      "#22102f",
    );
    if (lane) {
      c.fillStyle = "#ffe6c4";
      c.textAlign = "center";
      c.font = h * 0.052 + "px Lilita";
      c.fillText("0" + (4 + lane), bay.x, h * 0.352);
    }
    stripe(-2.48, 2.48, "#92fbfc");
    stripe(-2.43, 2.43, "#3c225d");
    stripe(-2.31, 2.31, "#583670");
    stripe(-2.06, 2.06, "#ffbd89");
    for (let i = 0; i < 16; i++)
      stripe(
        -2.06 + i * 0.2575,
        -1.806 + i * 0.2575,
        ["#ffce91", "#f8ae7e", "#ffc68b", "#ffbc83", "#ffda9f"][i % 5],
      );
    for (const side of [1, -1]) {
      stripe(side * 1.71, side * 1.98, "#fff8fc55");
      stripe(side * 1.28, side * 1.43, "#fff4b76e");
      stripe(side * 2.08, side * 2.12, "#ff83ce");
    }
    if (lane) {
      for (const pinPos of pins.slice().reverse()) {
        const pos = point(pinPos.x, 1 + pinPos.z / 17, lane);
        pin(c, pos.x, pos.y, pos.u * 0.78);
      }
      const o = point(0, 0.24, lane);
      ball(c, o.x, o.y, o.u * 0.39, 2 * lane, lane % 2 ? "#3fbbff" : "#ce93ff");
    }
  }
  rect(
    c,
    0,
    horizon,
    w,
    h - horizon,
    0,
    grad(c, 0, horizon, 0, h, "#ff86f047", "#ffeca122", "#81165f42"),
  );
  // CRT monitors with scan lines, curved glass and real cumulative scores.
  const unit = Math.min(w / 3.22, h * 0.59);
  for (let k = -1; k <= 1; k++) {
    const x = mid + k * unit * 1.035,
      y = h * (k === 0 ? 0.115 : 0.098);
    const frame = k === 0 ? "#ff81b8" : "#be8ae3",
      on = k === 0 || game.player === (k < 0 ? 0 : 1);
    rect(
      c,
      x - unit * 0.495,
      y - h * 0.084,
      unit * 0.99,
      h * 0.176,
      unit * 0.049,
      "#34174e",
    );
    rect(
      c,
      x - unit * 0.476,
      y - h * 0.081,
      unit * 0.952,
      h * 0.15,
      unit * 0.05,
      on ? frame : "#9667be",
    );
    rect(
      c,
      x - unit * 0.445,
      y - h * 0.069,
      unit * 0.89,
      h * 0.127,
      unit * 0.043,
      "#241638",
    );
    c.textAlign = "center";
    c.fillStyle = k === 0 ? "#fff3b0" : on ? "#9bfff6" : "#efccff";
    c.shadowColor = c.fillStyle;
    c.shadowBlur = 6;
    c.font = Math.min(unit * 0.17, h * 0.074) + "px Lilita";
    const name = k < 0 ? "JOEY" : game.mode === "practice" ? "SOLO" : "HANNAH";
    const label =
      k === 0 ? "JIL BOWL" : name + " " + total(game.cards[k < 0 ? 0 : 1]);
    c.fillText(label, x, y + h * 0.016, unit * 0.81);
    c.shadowBlur = 0;
    for (let row = -6; row < 6; row++)
      ((c.fillStyle = "#b9afff16"),
        c.fillRect(x - unit * 0.41, y + h * row * 0.009, unit * 0.82, 1));
  }
  for (let a = -3; a <= 3; a++) {
    const m = point(a * 0.47, 0.43 - Math.abs(a) * 0.037);
    poly(
      c,
      "#8b435e",
      m.x,
      m.y - 6,
      m.x + 5,
      m.y + 4,
      m.x,
      m.y + 2,
      m.x - 5,
      m.y + 4,
    );
  }
  const t = progress / 0.69,
    shot = d?.shot ?? s,
    gutter = d?.gutter ?? gutterAt(shot);
  const loc = (t: number) =>
    t >= gutter ? Math.sign(pathX(shot, gutter)) * 2.27 : pathX(shot, t);
  if (!d) {
    for (let i = 1; i <= 22; i++) {
      const p = point(loc(i / 22), (i / 22) * 0.95);
      ellipse(
        c,
        p.x,
        p.y,
        p.u * 0.052,
        p.u * 0.034,
        i / 22 >= gutter ? "#be3a67" : "#fffdf3",
      );
    }
  }
  const f = clamp((progress - 0.69) / 0.31, 0, 1);
  const motion = d?.frames[Math.floor(f * 40)];
  const layout =
    motion?.pins ?? game.standing.map((i) => ({ ...pins[i], hit: -1, vx: 0 }));
  for (const p of layout.slice().reverse()) {
    const pos = point(p.x, 1 + p.z / 17);
    const age = p.hit === -1 ? 0 : clamp((80 * f - p.hit) / 14, 0, 1);
    if (p.z > 4 || Math.abs(p.x) > 2.35) continue;
    c.globalAlpha = 1 - age * 0.64;
    pin(
      c,
      pos.x,
      pos.y - Math.sin(age * Math.PI) * pos.u * 0.31,
      pos.u,
      age,
      Math.sign(p.vx) || 1,
    );
  }
  c.globalAlpha = 1;
  if (progress < 0.95) {
    const pos =
      motion && t >= 1 && gutter === Infinity
        ? point(motion.ball.x, 1 + motion.ball.z / 17)
        : point(loc(Math.min(t, 0.95)), Math.min(t, 0.95));
    if (t < 1 || gutter === Infinity)
      ball(
        c,
        pos.x,
        pos.y,
        pos.u * (t >= gutter ? 0.24 : 0.367),
        progress * 19,
        game.player ? "#6fbcff" : "#ff519d",
      );
  }
}
