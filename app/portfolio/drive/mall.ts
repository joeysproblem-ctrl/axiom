import {
  T,
  batch,
  box,
  cylinder,
  group,
  ink,
  panel,
  pi,
  random,
  texture,
} from "./art";
import { stops, type Place } from "../places";

// The same gallery seen through different shop windows. Bake its depth and
// reflected lights into one small texture instead of rendering extra rooms.
function gallery() {
  return texture(512, 288, (c, w, h) => {
    const wall = c.createLinearGradient(0, 0, 0, h);
    for (const [p, color] of [
      [0, "#39255f"],
      [0.29, "#7761b5"],
      [0.56, "#ffa8dc"],
      [0.69, "#ffefbd"],
      [0.7, "#bc80cf"],
      [1, "#543b84"],
    ] as const)
      wall.addColorStop(p, color);
    c.fillStyle = wall;
    c.fillRect(0, 0, w, h);
    for (let i = -5; i <= 5; i++) {
      c.strokeStyle = "#fffbda8c";
      c.beginPath();
      c.moveTo(256 + i * 35, 200);
      c.lineTo(256 + i * 170, 288);
      c.stroke();
      c.lineWidth = 2;
    }
    c.fillStyle = "#ffe2da7a";
    for (const y of [207, 219, 237, 267]) c.fillRect(0, y, w, 1);
    for (let i = 0; i < 6; i++) {
      const x = 16 + i * 94;
      c.fillStyle = "#7952a1";
      c.beginPath();
      c.arc(x, 144, 35, pi, 2 * pi);
      c.lineTo(x + 35, 200);
      c.lineTo(x - 35, 200);
      c.fill();
      c.fillStyle = "#a1fdf4";
      c.fillRect(x - 23, 147, 46, 46);
      c.fillStyle = "#fff7c8";
      c.fillRect(x - 21, 128, 42, 6);
    }
    c.fillStyle = "#482866";
    for (const x of [80, 420]) {
      c.fillRect(x, 62, 19, 167);
      c.fillRect(x - 5, 73, 29, 14);
      c.fillRect(x - 4, 214, 27, 15);
    }
    c.fillRect(0, 54, w, 29);
    c.fillStyle = "#ffd3eb";
    c.shadowColor = "#ff84ff";
    c.shadowBlur = 12;
    c.fillRect(0, 79, w, 5);
    for (let i = 0; i < 16; i++) c.fillRect(i * 34, 66, 12, 4);
    c.shadowBlur = 0;
    c.transform(1, 0, -0.42, 1, 0, 0);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "#fff7fd27";
      c.fillRect(i * 165 + 20, 0, 44, h);
      c.fillRect(i * 165 + 73, 0, 9, h);
    }
    c.resetTransform();
    c.fillStyle = "#463164";
    for (const x of [170, 342]) c.fillRect(x - 7, 0, 14, h);
  });
}

const echoes: Record<Exclude<Place, "pool">, string> = {
  joey: "LOVE LETTERS",
  arcade: "LAST TOKEN",
  gym: "LOST & FOUND",
  axiom: "INFINITY",
  battle: "LEVEL 00",
  intelligence: "LATENT SPACE",
  bowling: "LANE 11",
  cartwheel: "ZERO G",
};

function elevator(label: string) {
  return texture(256, 256, (c, w, h) => {
    const glow = c.createLinearGradient(0, 0, 0, h);
    glow.addColorStop(0, "#43336c");
    glow.addColorStop(0.28, "#7677d9");
    glow.addColorStop(0.62, "#fab3de");
    glow.addColorStop(1, "#fff2b3");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fffaca";
    c.shadowBlur = 16;
    c.shadowColor = "#fff0b3";
    c.beginPath();
    c.arc(128, 135, 47, 0, pi * 2);
    c.fill();
    c.shadowBlur = 0;
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 2 ? "#ffcff5" : "#ffc5d5";
      c.beginPath();
      c.arc(22 * i, 201 + 19 * Math.sin(i * 1.42), 32, 0, pi * 2);
      c.fill();
    }
    c.fillStyle = "#412d64";
    c.fillRect(0, 0, w, 45);
    c.fillStyle = "#fff3be";
    c.font = "26px Lilita, sans-serif";
    c.textAlign = "center";
    c.fillText(label, 128, 32, w - 12);
  });
}

export function mall(town: T.Group, scene: T.Scene) {
  // Repeated glass and additive glows can share a plane and a draw call.
  // Keep these separate from the town's untextured geometry batch.
  function layer(material: T.MeshBasicMaterial, capacity: number) {
    const planes = new T.InstancedMesh(
      new T.PlaneGeometry(),
      material,
      capacity,
    );
    planes.count = 0;
    town.add(planes);
    return (
      parent: T.Group,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      tint: T.ColorRepresentation = "#fff",
      floor = false,
    ) => {
      parent.updateWorldMatrix(true, false);
      const transform = new T.Matrix4().makeRotationX(floor ? -pi / 2 : 0);
      transform.scale(new T.Vector3(w, h, 1)).setPosition(x, y, z);
      planes.setMatrixAt(
        planes.count,
        transform.premultiply(parent.matrixWorld),
      );
      planes.setColorAt(planes.count++, new T.Color(tint));
    };
  }
  const windowPane = layer(
    new T.MeshBasicMaterial({ map: gallery() }),
    stops.length * 4,
  );
  const directory = new T.MeshBasicMaterial({
    map: texture(256, 54 + stops.length * 33, (c, w, h) => {
      c.fillStyle = "#402959";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffcee3";
      c.font = "33px Lilita, sans-serif";
      c.fillText("JIL  /  Directory", 15, 40, 226);
      c.font = "23px Lilita, sans-serif";
      stops.forEach((stop, i) => {
        const y = 54 + i * 33;
        c.fillStyle = stop.color;
        c.fillRect(15, y, 31, 30);
        c.fillStyle = "#311449";
        c.fillText(String(i + 1), 24, y + 23);
        c.fillStyle = "#fff7d6";
        c.fillText(
          stop.id === "intelligence" ? "AI Lab" : stop.name,
          57,
          y + 23,
          188,
        );
      });
    }),
  });
  const bloom = texture(128, 128, (c) => {
    const glow = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    glow.addColorStop(0, "#ffffffdf");
    glow.addColorStop(0.25, "#ffffff75");
    glow.addColorStop(1, "#ffffff00");
    c.fillStyle = glow;
    c.fillRect(0, 0, 128, 128);
  });
  const directoryPanel = layer(directory, stops.length);
  function halo(color: string, opacity: number) {
    return new T.MeshBasicMaterial({
      color,
      map: bloom,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
  }
  const awningGlow = layer(halo("#fff", 0.48), stops.length * 2);
  const signGlow = layer(halo("#fff", 0.26), stops.length);
  const lifts: { doors: T.Group[]; center: T.Vector3 }[] = [];
  function storefront(
    g: T.Group,
    id: Exclude<Place, "pool">,
    color: string,
    trim: string,
  ) {
    const accent =
      id === "gym" || id === "joey"
        ? "#fff3a8"
        : id === "arcade" || id === "bowling"
          ? "#ffa7fd"
          : "#92ffff";
    const neon = ink(accent);
    const tint = new T.Color(color).lerp(new T.Color("#ffffff"), 0.48);
    for (const k of [-1, 1]) {
      windowPane(g, k * 3.3, 2.23, 4.62, 4.93, 2.61, tint);
      // Chamfered end bays and a pair of glazed, recessed side arcades.
      const end = group(g, k * 6.26, 0, 0, (k * pi) / 2);
      windowPane(end, 0, 2.52, 0.01, 7.8, 2.96, tint);
      if (k === 1) {
        box(end, 0, 2.44, 0.13, 2.29, 2.83, 0.16, neon);
        directoryPanel(end, 0, 2.44, 0.22, 2.16, 2.7);
      }
      for (const x of [-3.95, -1.31, 1.31, 3.95]) {
        box(end, x, 2.48, 0.044, 0.23, 3.18, 0.22, trim);
        box(end, x, 2.48, 0.17, 0.075, 2.92, 0.04, neon);
      }
      box(end, 0, 4, 0.04, 9.08, 0.29, 0.38, trim);
      box(end, 0, 3.94, 0.24, 9, 0.065, 0.036, neon);
      box(g, k * 5.84, 2.36, 5.014, 0.077, 2.43, 0.035, neon);
      box(g, k * 0.534, 2.88, 4.89, 0.77, 0.047, 0.025, neon);
    }
    box(g, 0, 3.867, 5.68, 12.98, 0.067, 0.034, neon);
    awningGlow(g, 0, 3.88, 5.71, 18, 1.62, accent);
    signGlow(g, 0, 5.99, 5.38, 13, 3.84, color);
    awningGlow(g, 0, 0.078, 5.75, 14, 2.65, accent, true);

    // On the service side, an elevator to a sunset that can't be inside.
    // Its doors respond to proximity only. No hit targets or saved state.
    const back = group(g, 0, 0, -4.52, pi);
    const sliding = group(scene);
    sliding.position.copy(g.position);
    sliding.rotation.copy(g.rotation);
    sliding.scale.copy(g.scale);
    const doors = [];
    box(back, 0, 2.33, 0, 11.82, 3.86, 0.27, trim);
    panel(
      back,
      0,
      2.16,
      0.17,
      3.24,
      3.97,
      new T.MeshBasicMaterial({ map: elevator(echoes[id]) }),
    );
    for (const k of [-1, 1]) {
      for (let i = 0; i < 16; i++)
        box(
          back,
          3.8 * k,
          0.97 + i * 0.18,
          0.17,
          3.91,
          0.155,
          0.11,
          i % 2 ? "#907ca7" : "#aa9abf",
        );
      box(back, 1.75 * k, 2.1, 0.23, 0.14, 4.1, 0.17, neon);
      const door = group(sliding, k * 0.79, 1.88, -4.84);
      // The back wall already casts the building's static shadow.
      box(door, 0, 0, 0, 1.57, 3.27, 0.13, "#ae9ac7").castShadow = false;
      box(door, -k * 0.65, 0, -0.07, 0.042, 3.22, 0.025, neon).castShadow =
        false;
      doors.push(door);
    }
    box(back, 0, 4.19, 0.24, 11.9, 0.076, 0.21, neon);
    lifts.push({ doors, center: back.localToWorld(new T.Vector3(0, 0, 0)) });
  }

  // The opposite shore: empty walkways, no railings, no way across.
  for (let i = 0; i < 4; i++) {
    const gallery = group(town, 0, 0, 0, (i * pi) / 2);
    gallery.translateZ(i % 2 ? -57 : -63);
    for (const k of [-1, 1]) {
      const wing = group(gallery, 31 * k, 0, 0);
      box(wing, 0, 6.8, 0, 44, 1.1, 4.2, "#c69cde");
      box(wing, 0, 7.23, 2.14, 44, 0.17, 0.14, ink("#ffe7bb"));
      box(wing, 0, 0.57, 0, 44, 0.74, 4.2, "#ecbcd0");
      for (let j = -3; j <= 3; j++) {
        const x = j * 7;
        cylinder(wing, x, 2.56, 0, 0.59, 8, "#ffeee3", 10);
        cylinder(wing, x, 5.97, 0, 1.48, 1.3, "#edc1da", 10, 0.63);
        box(wing, x, 7.53, 0, 0.24, 0.69, 0.24, "#fff1cf");
      }
    }
    if (i === 0) {
      // The boulevard ends at the water. A second set of steps continues
      // on the far side, leading straight into the gap between the wings.
      for (let j = 0; j < 11; j++)
        box(
          gallery,
          0,
          j * 0.23 - 0.4,
          16 - j * 0.94,
          15 - j * 0.63,
          0.26,
          1.04,
          "#ffe9d4",
        );
      continue;
    }
    // Floating staircases end at a single glowing door.
    for (let j = 0; j < 25; j++)
      box(gallery, j * 0.66 - 7, 1.4 + j * 0.41, 1, 1, 0.23, 3.5, "#fff1d9");
    box(gallery, 8.73, 13.52, 1, 3.13, 4.51, 0.67, "#b381c8");
    panel(gallery, 8.73, 13.41, 1.35, 2.64, 4.31, ink("#fff8cb"));
    panel(gallery, 8.73, 13.41, 1.39, 9, 11, halo("#ffc59f", 0.86));
  }
  const bulb = halo("#ffcc86", 0.49);
  bulb.side = T.DoubleSide;
  const streetGlow = layer(bulb, 6);
  for (const side of [-1, 1])
    for (const z of [20.54, -5.185, -25.325])
      streetGlow(town, side * 6.136, 5.56, z + 0.28, 3.2, 3.2);

  // Soft pools of reflected light baked into one strip below the road markings.
  const spill = texture(256, 1024, (c, w, h) => {
    function sheen(
      x: number,
      z: number,
      width: number,
      length: number,
      color: string,
    ) {
      c.save();
      c.translate((0.5 + x / 14) * w, (0.5 + z / 86) * h);
      c.scale((width * w) / 14, (length * h) / 86);
      const glow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      glow.addColorStop(0, color);
      glow.addColorStop(1, "#ffffff00");
      c.fillStyle = glow;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    for (const side of [-1, 1]) {
      for (const z of [20.54, -5.185, -25.325]) {
        sheen(side * 5.5, z, 2.2, 4, "#ffcb8166");
        sheen(side * 5.5, z, 0.68, 2.7, "#fffeb743");
      }
      for (const z of [24, 4, -19])
        sheen(side * 6.9, z, 3.6, 6, side > 0 ? "#ff7bff74" : "#ffb78568");
    }
    sheen(0, -26, 3.2, 31, "#ffcc9957");
  });
  panel(
    town,
    0,
    0.004,
    0,
    14,
    86,
    new T.MeshBasicMaterial({
      map: spill,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  ).rotation.x = -pi / 2;

  // One batched layer of motes adrift above the water and streets.
  const rnd = random(181);
  const motes = group(scene);
  for (let i = 0; i < 230; i++) {
    const star = panel(
      motes,
      rnd() * 68 - 34,
      1.12 + rnd() * 10,
      rnd() * 84 - 42,
      0.046,
      0.083,
      ink("#fff9ce"),
    );
    star.rotation.z = pi / 4;
    star.rotation.y = rnd() * pi;
    star.material.side = T.DoubleSide;
  }
  batch(motes);
  function update(clock: number, x: number, z: number) {
    motes.position.y = Math.sin(clock * 0.83) * 0.35;
    motes.position.x = Math.cos(clock * 0.34) * 0.73;
    for (const { doors, center } of lifts) {
      const distance = Math.hypot(center.x - x, center.z - z);
      const gap = 0.79 + 1.57 * (1 - T.MathUtils.smoothstep(distance, 4, 10));
      doors[0].position.x = -gap;
      doors[1].position.x = gap;
    }
  }
  return { storefront, update };
}
