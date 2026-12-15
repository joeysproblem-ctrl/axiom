import {
  T,
  box,
  ball,
  group,
  cylinder,
  panel,
  texture,
  ink,
  glossy,
} from "../drive/art";
import type { Station } from "./stations";

// A single on-demand render. The town renderer stays paused while the gym is open.
export function buildGym(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(1920, 960, false);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 2, 0.1, 80);
  camera.position.set(0, 6.8, 16);
  camera.lookAt(0, 2.55, 0);
  const pale = "#fff2df",
    metal = "#544d82",
    dk = "#342b62",
    pink = "#ff77ac",
    lilac = "#bca0f7",
    sea = "#51dece",
    honey = "#ffbb55",
    white = "#fffaff";
  const light = new T.DirectionalLight("#ffe5b7", 1.84);
  light.position.set(-7, 12, -4);
  scene.add(light, new T.HemisphereLight("#fff3ff", "#f2b6fa", 1.93));
  const front = new T.DirectionalLight("#e7eaff", 0.74);
  front.position.set(4, 5, 8);
  scene.add(front);
  const mat = (m: T.Texture) => new T.MeshBasicMaterial({ map: m });
  const sky = texture(2048, 910, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    ["#6859c6", "#ae8de9", "#ffabba", "#ffdb95", "#ecb3de"].forEach((s, i) =>
      g.addColorStop(i / 4, s),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const disk = (x: number, y: number, a: number, b: number, col: string) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
      c.fill();
    };
    const halo = c.createRadialGradient(750, 510, 100, 750, 510, 350);
    halo.addColorStop(0, "#fff7aba6");
    halo.addColorStop(1, "#ffef9900");
    c.fillStyle = halo;
    c.fillRect(0, 0, w, h);
    disk(750, 510, 173, 173, "#fff3ac");
    c.save();
    c.translate(1450, 288);
    c.rotate(-0.35);
    disk(0, 0, 83, 83, "#ffc0dd");
    c.beginPath();
    c.ellipse(0, 0, 150, 23, 0, 0, Math.PI * 2);
    c.strokeStyle = "#fff8d4";
    c.lineWidth = 8;
    c.stroke();
    c.restore();
    for (let j = 0; j < 56; j++) {
      const x = (j * 349) % w,
        y = (j * 193) % 540;
      disk(x, y, 1.6, 6, "#fff7e1");
      disk(x, y, 5, 1.5, "#fff7e1");
    }
    for (let i = 0; i < 19; i++) {
      const x = ((i * 461) % 2230) - 80,
        y = 450 + ((i * 103) % 360);
      for (let j = -2; j <= 2; j++)
        disk(
          x + j * 55,
          y + 18 * Math.abs(j),
          84,
          68 - Math.abs(j) * 15,
          i % 2 ? "#ffdfdf" : "#fff0d7",
        );
    }
    for (let i = 0; i < 27; i++) {
      const y = 630 - i * 14;
      c.fillStyle = "#a787d9";
      c.fillRect(1240 + i * 9, y, 88, 11);
      c.fillStyle = "#fff2d8";
      c.fillRect(1240 + i * 9, y, 88, 4);
    }
  });
  panel(scene, 0, 4.75, -5.1, 25, 10, mat(sky));
  const tile = texture(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#f6d4fe");
    g.addColorStop(1, "#ab99dc");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 14; j++) {
        c.fillStyle = (i + j) % 2 ? "#fff5ff30" : "#ffffff07";
        c.fillRect((i * w) / 24, (j * h) / 14, w / 24, h / 14);
        c.strokeStyle = "#8d77b06b";
        c.lineWidth = 1.6;
        c.strokeRect((i * w) / 24, (j * h) / 14, w / 24, h / 14);
      }
    c.fillStyle = "#fff7b85c";
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(300 + i * 76, 0);
      c.lineTo(346 + i * 76, 0);
      c.lineTo(715 + i * 76, h);
      c.lineTo(620 + i * 76, h);
      c.fill();
    }
  });
  panel(scene, 0, 0, 1, 25, 14, mat(tile)).rotation.x = -Math.PI / 2;
  box(scene, 0, 0.55, -4.98, 25, 1.1, 0.28, lilac);
  for (let i = -4; i <= 4; i++) {
    const x = i * 3.05;
    box(scene, x, 4.4, -4.94, 0.16, 9, 0.29, pale);
    box(scene, x - 0.11, 4.4, -4.78, 0.062, 9, 0.1, ink("#fff5c9"));
    if (i % 2 === 0) {
      box(scene, x, 4, -4.5, 0.52, 8, 0.78, lilac, 0.07);
      box(scene, x, 4, -4.08, 0.3, 8, 0.06, ink("#ffddd5"));
    }
  }
  for (const y of [1.1, 5.95, 7.2])
    box(scene, 0, y, -4.77, 25, 0.16, 0.32, pale);
  box(scene, 0, 7.65, 0, 27, 0.3, 14, "#9581d2");
  for (let i = -5; i <= 5; i++) {
    box(scene, i * 2.43, 7.44, 0, 0.11, 0.15, 16, "#d3b6ea");
    box(scene, i * 2.43 + 0.38, 7.34, 0, 0.105, 0.09, 16, ink("#fff5cf"));
  }
  for (const z of [-4, 1.6, 5]) {
    box(scene, 0, 7.16, z, 27, 0.42, 0.45, "#b99be3");
    box(scene, 0, 6.94, z + 0.23, 27, 0.079, 0.11, ink("#a3ffff"));
  }
  function board(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    lines: string[],
    bg: string,
    fg: string,
    size = 80,
  ) {
    const map = texture(768, Math.round((768 * h) / w), (c, W, H) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
      c.lineWidth = 8;
      c.strokeStyle = fg;
      c.strokeRect(14, 14, W - 28, H - 28);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.shadowColor = fg;
      c.shadowBlur = 8;
      lines.forEach((s, i) => {
        c.font = (i ? size * 0.7 : size) + "px Lilita, sans-serif";
        c.fillStyle = fg;
        c.fillText(s, W / 2, (H * (i + 0.56)) / lines.length, W - 75);
      });
    });
    return panel(parent, x, y, z, w, h, mat(map));
  }
  const sign = group(scene, 0, 5.38, -3.18);
  box(sign, 0, 0, 0, 5.66, 1.44, 0.28, pink, 0.18);
  box(sign, 0, 0, 0.11, 5.53, 1.34, 0.18, dk, 0.16);
  board(
    sign,
    0,
    0,
    0.208,
    5.26,
    1.17,
    ["♥   J I L   G Y M   ♥", "THE SCIENCE OF WINNING"],
    dk,
    "#ffdaec",
    81,
  );
  for (const s of [-1, 1]) cylinder(sign, s * 1.97, 1.2, 0, 0.04, 1.6, metal);
  const shade = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#55346f9f");
    g.addColorStop(0.72, "#6534874d");
    g.addColorStop(1, "#53287300");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const soft = new T.MeshBasicMaterial({
    map: shade,
    transparent: true,
    depthWrite: false,
  });
  function spot(
    id: Station,
    x: number,
    z: number,
    w: number,
    d: number,
    yaw = 0,
  ) {
    const g = group(scene, x, 0, z, yaw);
    g.userData.station = id;
    panel(g, 0.14, 0.022, 0.28, w * 1.45, d * 1.55, soft).rotation.x =
      -Math.PI / 2;
    return g;
  }
  const rack = spot("squat", -5.7, -1.65, 4, 3, 0.13),
    bench = spot("bench", -4.65, 2.48, 4, 2.8, -0.15);
  function rod(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    r: number,
    l: number,
    color: string,
  ) {
    cylinder(g, x, y, z, r, l, color, 20).rotation.z = Math.PI / 2;
  }
  function bar(g: T.Object3D, y: number, n: number) {
    rod(g, 0, y, 0, 0.07, 3.8, metal);
    for (const s of [-1, 1]) {
      rod(g, 1.48 * s, y, 0, 0.105, 0.92, pale);
      for (let i = 0; i < n; i++)
        rod(
          g,
          s * (1.18 + i * 0.16),
          y,
          0,
          0.47 - i * 0.025,
          0.14,
          [dk, pink, lilac, sea][i],
        );
      rod(g, s * 1.89, y, 0, 0.11, 0.1, metal);
    }
  }
  for (const g of [rack, bench]) {
    const tall = g === rack,
      h = tall ? 3.42 : 1.58;
    box(g, 0, 0.048, 0.22, 3.92, 0.075, tall ? 2.95 : 3.03, metal, 0.065);
    box(
      g,
      0,
      0.098,
      0.22,
      3.84,
      0.042,
      tall ? 2.84 : 2.95,
      tall ? "#8983c9" : "#ea95c5",
      0.04,
    );
    for (const s of [-1, 1]) {
      box(g, s * 0.94, 0.22, 0.14, 0.21, 0.18, 2.1, pale, 0.04);
      for (const z of tall ? [-0.94, -0.17] : [-0.17]) {
        box(
          g,
          s * 0.94,
          h / 2 + 0.19,
          z,
          0.17,
          h,
          0.16,
          tall ? sea : pale,
          0.04,
        );
        for (let i = 0; i < h * 3; i++)
          box(
            g,
            s * 0.94,
            0.44 + i * 0.288,
            z + 0.087,
            0.054,
            0.054,
            0.012,
            dk,
          );
      }
      box(g, s * 0.94, h * 0.72, 0.01, 0.2, 0.18, 0.61, metal, 0.03);
      if (tall) box(g, s * 0.94, 3.56, -0.57, 0.16, 0.17, 0.96, pale);
    }
    if (tall) {
      box(g, 0, h + 0.12, -0.16, 2, 0.18, 0.18, pale);
      bar(g, 2.62, 4);
    } else {
      for (const z of [-0.55, 1.11]) box(g, 0, 0.45, z, 0.34, 0.73, 0.18, pale);
      box(g, 0, 0.82, 0.33, 0.87, 0.27, 2.45, pink, 0.1);
      box(g, 0, 0.95, 0.3, 0.7, 0.04, 2.34, "#ffc3df", 0.025);
      bar(g, 1.52, 3);
    }
  }
  const db = spot("curl", -0.92, 1.54, 3.84, 1.45, 0.07);
  for (const s of [-1, 1])
    box(db, s * 1.61, 0.68, 0, 0.14, 1.28, 0.61, pale, 0.04);
  for (let i = 0; i < 2; i++) {
    const y = 0.51 + i * 0.57,
      z = 0.25 - i * 0.38;
    box(db, 0, y, z, 3.54, 0.11, 0.5, metal, 0.04);
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.686;
      rod(db, x, y + 0.24, z, 0.052, 0.6, pale);
      for (const s of [-1, 1])
        rod(
          db,
          x + s * 0.213,
          y + 0.24,
          z,
          0.185,
          0.139,
          [sea, lilac, pink, honey, "#73c3f5"][j],
        );
    }
  }
  const stairs = spot("stair", 2.8, -1.65, 3.15, 2.46, -0.18);
  for (let i = 0; i < 2; i++) {
    const x = (i - 0.5) * 1.51;
    box(stairs, x, 0.94, -0.43, 1.26, 1.73, 0.8, lilac, 0.14);
    for (let j = 0; j < 6; j++) {
      box(
        stairs,
        x,
        0.18 + j * 0.235,
        1.15 - j * 0.23,
        1.1,
        0.295,
        0.31,
        metal,
      );
      box(stairs, x, 0.31 + j * 0.235, 1.17 - j * 0.23, 1.14, 0.064, 0.34, sea);
    }
    for (const s of [-1, 1]) {
      box(stairs, x + s * 0.63, 1.29, 0.46, 0.081, 1.93, 0.081, pale);
      box(stairs, x + s * 0.63, 2.14, 0.4, 0.11, 0.1, 1.42, pale).rotation.x =
        0.39;
    }
    box(stairs, x, 2.02, -0.43, 0.19, 1.2, 0.18, metal);
    box(stairs, x, 2.61, -0.38, 1.22, 0.63, 0.34, pale, 0.08);
    board(stairs, x, 2.61, -0.199, 1.03, 0.46, ["♥   ∿∿∿"], dk, "#83ffda", 169);
  }
  const cabinet = spot("trophy", -9, -2.1, 2.64, 1.26, 0.27);
  box(cabinet, 0, 1.78, 0, 2.76, 3.53, 1.17, pink, 0.08);
  box(cabinet, 0, 1.96, 0.61, 2.5, 2.8, 0.15, dk);
  for (let i = 0; i < 2; i++) {
    const y = 0.62 + i * 1.35;
    box(cabinet, 0, y, 0.88, 2.6, 0.12, 0.56, pale);
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.79;
      box(cabinet, x, y + 0.2, 0.88, 0.44, 0.21, 0.35, metal);
      cylinder(cabinet, x, y + 0.4, 0.88, 0.077, 0.41, honey);
      cylinder(
        cabinet,
        x,
        y + 0.745,
        0.88,
        0.34,
        0.51,
        glossy(j === 0 ? honey : "#ffcde1"),
        12,
        0.074,
      );
      cylinder(cabinet, x, y + 0.99, 0.88, 0.36, 0.07, pale);
    }
  }
  panel(
    cabinet,
    0,
    1.97,
    1.13,
    2.55,
    2.7,
    new T.MeshBasicMaterial({
      color: "#cdf7ff",
      transparent: true,
      opacity: 0.16,
    }),
  );
  const locker = spot("locker", 9, -2.01, 2.71, 1.42, -0.32);
  for (let i = -1; i <= 1; i++) {
    box(
      locker,
      i * 0.86,
      1.74,
      0,
      0.85,
      3.42,
      1,
      [pink, sea, lilac][i + 1],
      0.078,
    );
    box(locker, i * 0.86, 2.37, 0.52, 0.36, 0.23, 0.045, pale);
    for (let j = 0; j < 3; j++)
      box(locker, i * 0.86, 2.8 + j * 0.15, 0.515, 0.47, 0.053, 0.04, metal);
    box(locker, i * 0.86 + 0.21, 1.55, 0.54, 0.11, 0.34, 0.09, metal, 0.02);
  }
  const computer = spot("science", 5.1, 2.34, 3.1, 1.57, -0.24);
  const desk = spot("journal", 1.61, 3.74, 2.02, 1.1, -0.14);
  for (const g of [desk, computer]) {
    const h = g === desk ? 0.47 : 1.01,
      w = g === desk ? 2.19 : 3.07;
    box(g, 0, h, 0, w, 0.19, 1.34, pale, 0.05);
    for (const s of [-1, 1])
      box(g, s * (w / 2 - 0.28), h / 2, 0, 0.24, h, 0.93, lilac);
  }
  box(desk, 0, 0.63, 0, 1.48, 0.14, 0.99, dk, 0.05);
  box(desk, 0, 0.714, 0.001, 1.39, 0.046, 0.92, pale);
  for (let j = 0; j < 6; j++)
    box(desk, 0.26, 0.741, -0.28 + j * 0.1, 0.44, 0.009, 0.016, metal);
  box(desk, -0.33, 0.745, 0, 0.44, 0.02, 0.44, pink);
  box(computer, 0, 1.35, -0.18, 1.6, 0.52, 0.74, metal, 0.06);
  box(computer, 0, 2.04, -0.19, 1.9, 1.44, 1, pale, 0.16);
  box(computer, 0, 2.07, 0.32, 1.65, 1.19, 0.13, dk, 0.09);
  board(
    computer,
    0,
    2.07,
    0.393,
    1.52,
    1,
    ["JIL   LAB", "ŷ = a + bx", "▂ ▃ ▅ ▆ ▇"],
    "#2e315d",
    "#78ffce",
    127,
  );
  box(computer, 0, 1.17, 0.36, 1.4, 0.12, 0.45, lilac, 0.03);
  for (let j = 0; j < 9; j++)
    box(computer, (j - 4) * 0.14, 1.24, 0.36, 0.1, 0.02, 0.27, pale);
  const poster = spot("swim", 6.34, -4, 1, 1);
  box(poster, 0, 3.66, 0, 2.43, 3.24, 0.14, pale);
  board(
    poster,
    0,
    3.66,
    0.081,
    2.27,
    3.07,
    [
      "★  TOP SECRET  ★",
      "OPERATION",
      "DEFEAT ALEX",
      "≈ ≈ ≈ ≈",
      "JIL   SWIM   TEAM",
    ],
    "#196795",
    "#9bfff2",
    101,
  );
  for (const s of [-1, 1]) {
    const glass = group(scene, 10.95 * s, 3.4, -0.23, -s * 0.91);
    box(glass, 0, 0, 0, 5.07, 6.69, 0.18, pale);
    panel(
      glass,
      0,
      0,
      0.11,
      4.87,
      6.48,
      mat(
        texture(256, 384, (c, w, h) => {
          const g = c.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, "#8d7bca");
          g.addColorStop(0.48, "#b8e1ff");
          g.addColorStop(1, "#ffafde");
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          for (const i of [0, 39, 172]) {
            c.fillStyle = "#fff7";
            c.beginPath();
            c.moveTo(i, 0);
            c.lineTo(i + 22, 0);
            c.lineTo(i - 90, h);
            c.lineTo(i - 121, h);
            c.fill();
          }
        }),
      ),
    );
  }
  for (let j = 0; j < 2; j++) {
    const plant = group(scene, j ? -2.62 : 7.57, 0, j ? -3.6 : 0.52);
    cylinder(plant, 0, 0.47, 0, 0.49, 0.94, pale, 10, 0.33);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const leaf = ball(
        plant,
        0.41 * Math.sin(a),
        1.27,
        0.41 * Math.cos(a),
        0.22,
        0.92,
        0.19,
        i % 2 ? "#48beab" : "#6feabe",
        7,
      );
      leaf.rotation.set(0.75 * Math.cos(a), 0, -0.75 * Math.sin(a));
    }
  }
  board(
    scene,
    -6.45,
    4.86,
    -4.06,
    3.1,
    1.19,
    ["LINEAR ALGEBRA", "BUILDS CHARACTER", "v · w = ‖v‖ ‖w‖ cos θ"],
    dk,
    "#ffd0f4",
    85,
  );
  renderer.render(scene, camera);
  const ray = new T.Raycaster();
  return {
    pick(x: number, y: number) {
      ray.setFromCamera(new T.Vector2(2 * x - 1, 1 - 2 * y), camera);
      for (const hit of ray.intersectObjects(scene.children)) {
        let o: T.Object3D | null = hit.object;
        while (o) {
          if (o.userData.station) return o.userData.station as Station;
          o = o.parent;
        }
      }
    },
    dispose() {
      const materials = new Set<T.Material>();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          materials.add(o.material);
        }
      });
      for (const m of materials) {
        if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
        m.dispose();
      }
      renderer.dispose();
    },
  };
}
