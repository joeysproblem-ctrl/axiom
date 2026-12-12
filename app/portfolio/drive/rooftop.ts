import {
  T,
  ball,
  box,
  cylinder,
  decal,
  glossy,
  group,
  ink,
  mesh,
  panel,
  pi,
  random,
  shade,
  texture,
  tube,
} from "./art";
import { paintCloudCity } from "../cloudCity";
import { faces, isLit, spinTime, type RooftopState } from "../hanukkah";

export function makeRooftop() {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  const gold = glossy("#ffb33e", 42, "#fff6c4"),
    amber = glossy("#b96527", 30, "#ffc67b"),
    rim = glossy("#ffdb72", 62, "#ffffdd");
  const blue = glossy("#2446bd", 46, "#b6faff"),
    skyBlue = glossy("#44cdff", 33, "#abadff");
  const white = ink("#fff7c9"),
    ao = shade();
  scene.add(new T.HemisphereLight("#fff3f4", "#cfa2ff", 1.85));
  const key = new T.DirectionalLight("#fff2d1", 2.02);
  key.position.set(-7, 9, 4);
  scene.add(key);
  const fill = new T.DirectionalLight("#94c9ff", 2.16);
  fill.position.set(4, 4, -7);
  scene.add(fill);
  const candleGlow = new T.PointLight("#ff9040", 5, 11);
  candleGlow.position.set(0, 3.8, 1.4);
  scene.add(candleGlow);
  const halo = new T.MeshBasicMaterial({
    map: texture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#ffe790e0");
      g.addColorStop(0.25, "#ff8a29a1");
      g.addColorStop(0.65, "#ff85232b");
      g.addColorStop(1, "#ffc42200");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const floor = (
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    mat: T.Material,
  ) => {
    const o = panel(parent, x, y, z, w, d, mat);
    o.rotation.x = -pi / 2;
    return o;
  };
  const star = (
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    r: number,
    mat: T.Material,
  ) => {
    for (const direction of [1, -1]) {
      const p = Array.from(
        { length: 4 },
        (_, i) =>
          new T.Vector3(
            x + r * Math.sin((i * 2 * pi) / 3),
            y + direction * r * Math.cos((i * 2 * pi) / 3),
            z,
          ),
      );
      for (let k = 0; k < 3; k++) {
        const edge = new T.LineCurve3(p[k], p[k + 1]);
        mesh(parent, new T.TubeGeometry(edge, 1, r * 0.064, 8), mat);
      }
    }
  };
  const rail = group(scene, 0, 0, -5.5);
  box(rail, 0, -1.69, 0, 90, 1.7, 0.67, "#483678");
  box(rail, 0, -0.84, 0, 90, 0.16, 0.73, "#c099f2", 0.065);
  box(rail, 0, -0.13, 0, 90, 0.086, 0.105, "#463472");
  for (let j = -29; j <= 29; j++) {
    box(rail, j * 0.82, -0.48, 0, 0.061, 0.72, 0.06, "#463472");
    if (j % 3 === 0) ball(rail, j * 0.82, -0.047, 0, 0.09, 0.09, 0.09, rim);
  }
  // Embroidered velvet table runner and two gilt edges.
  const cloth = texture(1024, 512, (c, w, h) => {
    const gradient = c.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "#382577");
    gradient.addColorStop(0.52, "#202475");
    gradient.addColorStop(1, "#604194");
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 20; i++)
      for (let j = 0; j < 10; j++) {
        c.save();
        c.translate(((i + 0.5) * w) / 20, ((j + 0.5) * h) / 10);
        c.fillStyle = (i + j) % 2 ? "#7679ef50" : "#f4b1fb50";
        c.beginPath();
        c.moveTo(0, -11);
        c.lineTo(3, -3);
        c.lineTo(10, 0);
        c.lineTo(3, 3);
        c.lineTo(0, 11);
        c.lineTo(-3, 3);
        c.lineTo(-10, 0);
        c.lineTo(-3, -3);
        c.fill();
        c.restore();
      }
  });
  cloth.wrapS = T.RepeatWrapping;
  cloth.repeat.x = 4;
  floor(
    scene,
    0,
    -0.012,
    1.79,
    72,
    9.86,
    new T.MeshLambertMaterial({ map: cloth }),
  );
  for (const z of [-2.96, -2.72, 4.38, 4.62])
    box(scene, 0, 0.009, z, 72, 0.019, 0.055, rim);
  box(scene, 0, -4.15, 6.66, 72, 8.22, 0.15, "#302368");
  box(scene, 0, -0.11, 6.77, 72, 0.09, 0.08, gold);
  // A hanukkiah has eight level lights and a separate, elevated shamash.
  const stand = group(scene);
  floor(stand, 0, 0.013, 0, 3.8, 2.3, ao);
  for (const [y, r, h, mat] of [
    [0.07, 1.035, 0.13, amber],
    [0.147, 1, 0.099, gold],
    [0.234, 0.89, 0.113, blue],
    [0.303, 0.84, 0.055, rim],
    [0.382, 0.68, 0.13, gold],
    [0.477, 0.42, 0.104, rim],
  ] as const)
    cylinder(stand, 0, y, 0, r, h, mat, 48);
  cylinder(stand, 0, 2.03, 0, 0.113, 3.19, gold, 24, 0.18);
  for (let j = 1; j <= 4; j++) {
    const r = j * 0.765;
    const base = 2.93 - j * 0.487;
    for (const dir of [-1, 1]) {
      tube(
        stand,
        [
          [0, base, 0],
          [dir * r * 0.39, base + 0.029, 0],
          [dir * r * 0.78, base + (3.02 - base) * 0.34, 0],
          [dir * r * 0.97, base + (3.02 - base) * 0.75, 0],
          [dir * r, 3.03, 0],
        ],
        0.088,
        gold,
        12,
      );
    }
    cylinder(stand, 0, base, 0, 0.185, 0.148, rim, 22);
  }
  ball(stand, 0, 1.04, 0.11, 0.411, 0.411, 0.12, blue, 28);
  star(stand, 0, 1.04, 0.248, 0.37, rim);
  const candles = Array.from({ length: 9 }, (_, i) => {
    const x = (i - 4) * 0.765,
      center = i === 4;
    const candle = group(stand, x, center ? 3.68 : 3.04, 0);
    cylinder(candle, 0, 0, 0, 0.231, 0.24, gold, 24, 0.12);
    cylinder(candle, 0, 0.125, 0, 0.249, 0.064, rim, 24);
    cylinder(candle, 0, -0.104, 0, 0.149, 0.071, amber, 24);
    const wax = center
      ? "#fff2c5"
      : ["#79edff", "#8796ff", "#f1acff", "#86d4ff"][Math.abs(4 - i) - 1];
    cylinder(candle, 0, 0.601, 0, 0.133, 0.9, wax, 20);
    cylinder(candle, 0, 1.05, 0, 0.135, 0.038, "#fff5c8", 22);
    for (const y of [0.24, 0.33])
      cylinder(candle, 0, y, 0, 0.139, 0.039, rim, 20);
    cylinder(candle, 0, 1.127, 0, 0.021, 0.142, "#49214c", 10);
    const flame = group(candle, 0, 1.165, 0);
    const body = mesh(
      flame,
      new T.LatheGeometry(
        [
          [0, 0],
          [0.095, 0.038],
          [0.134, 0.136],
          [0.115, 0.249],
          [0.047, 0.383],
          [0, 0.502],
        ].map(([x, y]) => new T.Vector2(x, y)),
        18,
      ),
      ink("#ffb239"),
    );
    body.rotation.z = -0.079;
    ball(flame, 0.013, 0.16, 0.08, 0.076, 0.148, 0.073, white, 14);
    panel(flame, 0, 0.17, 0.21, 1.62, 1.62, halo);
    return flame;
  });
  const dreidel = group(scene),
    toy = group(dreidel, 0, 0.81, 0);
  // The tip meets the table. Its four flat faces rotate through the same angle as the letters.
  const tip = cylinder(toy, 0, -0.515, 0, 0.714, 0.55, gold, 4, 0.035);
  tip.rotation.y = pi / 4;
  box(toy, 0, 0.178, 0, 1.045, 0.946, 1.045, blue, 0.098);
  for (const y of [-0.242, 0.598])
    box(toy, 0, y, 0, 1.073, 0.093, 1.073, rim, 0.043);
  cylinder(toy, 0, 0.715, 0, 0.174, 0.15, gold, 24);
  cylinder(toy, 0, 0.931, 0, 0.105, 0.461, skyBlue, 18);
  ball(toy, 0, 1.17, 0, 0.137, 0.081, 0.137, rim);
  faces.forEach(({ letter }, i) => {
    const face = group(toy, 0, 0, 0, i * pi * 0.5);
    decal(
      face,
      0,
      0.178,
      0.526,
      0.734,
      0.712,
      texture(192, 192, (c) => {
        c.textAlign = "center";
        c.font = "bold 168px Arial, sans-serif";
        c.fillStyle = "#ffe696";
        c.fillText(letter, 96, 148);
        for (const x of [10, 182])
          for (const y of [13, 179]) {
            c.beginPath();
            c.arc(x, y, 6, 0, 2 * pi);
            c.fill();
          }
      }),
    );
  });
  floor(dreidel, 0, 0.021, 0, 2.12, 1.52, ao);
  const treats = group(scene);
  const rand = random(677);
  for (const [x, z, num] of [
    [-0.05, 0, 5],
    [0.64, 0.29, 2],
    [-0.64, 0.31, 1],
    [0.19, 0.92, 1],
    [-0.51, 0.96, 1],
  ]) {
    floor(treats, x, 0.019, z, 1.43, 1.4, ao);
    for (let j = 0; j < num; j++) {
      const coin = group(
        treats,
        x + 0.045 * rand(),
        j * 0.098 + 0.065,
        z + 0.029 * rand(),
        rand() * pi,
      );
      cylinder(coin, 0, 0, 0, 0.361, 0.093, gold, 28);
      cylinder(coin, 0, 0.053, 0, 0.297, 0.021, amber, 26);
      const face = group(coin, 0, 0.07, 0);
      face.rotation.x = -pi / 2;
      star(face, 0, 0, 0, 0.244, rim);
    }
  }

  // Tall rooftop lanterns at the parapet.
  const lanterns = [-1, 1].map(() => {
    const lantern = group(scene, 0, 0, -5.48);
    box(lantern, 0, -0.52, 0, 0.59, 1.4, 0.56, "#624596", 0.035);
    box(lantern, 0, 0.22, 0, 0.75, 0.13, 0.74, "#e2aeed", 0.045);
    box(lantern, 0, 0.662, 0, 0.494, 0.74, 0.49, white, 0.045);
    for (const l of [-1, 1])
      for (const d of [-1, 1])
        box(lantern, l * 0.245, 0.66, d * 0.245, 0.042, 0.74, 0.044, amber);
    cylinder(lantern, 0, 1.195, 0, 0.05, 0.366, gold, 4, 0.568).rotation.y =
      pi / 4;
    ball(lantern, 0, 1.407, 0, 0.078, 0.11, 0.078, rim);
    panel(lantern, 0, 0.67, 0.31, 2.75, 2.75, halo);
    return lantern;
  });
  let previousAspect = 0,
    previousSpin = -1,
    turn = 0,
    goal = 0,
    spinStart = -Infinity,
    seconds = 0;
  return {
    scene,
    render(
      renderer: T.WebGLRenderer,
      aspect: number,
      now: number,
      dt: number,
      reduced: boolean,
      state: RooftopState,
    ) {
      if (aspect !== previousAspect) {
        previousAspect = aspect;
        if (scene.background instanceof T.Texture) scene.background.dispose();
        const height = Math.min(1480, Math.round(1910 / aspect));
        scene.background = texture(
          Math.round(height * aspect),
          height,
          paintCloudCity,
        );
        const H = Math.max(10.48, 7.75 / aspect),
          W = H * aspect;
        const wide = T.MathUtils.smoothstep(aspect, 0.6, 1.19);
        const target = (0.605 + 0.099 * wide - 0.5) * H;
        const pitch = 0.255;
        camera.position.set(0, Math.sin(pitch) * 24, Math.cos(pitch) * 24);
        camera.lookAt(0, 0, 0);
        Object.assign(camera, {
          left: -W * 0.5,
          right: W * 0.5,
          top: H * 0.5 + target,
          bottom: -H * 0.5 + target,
        });
        camera.updateProjectionMatrix();
        dreidel.position.set(Math.min(4.27, W * 0.324), 0, 2.16);
        treats.position.set(-Math.min(4.21, W * 0.321), 0, 1.57);
        treats.scale.setScalar(0.82 + 0.26 * wide);
        lanterns.forEach((m, i) => (m.position.x = (i ? 1 : -1) * W * 0.44));
      }
      if (!reduced) seconds += dt;
      candleGlow.intensity = 4.7 + state.count * 1.24;
      candles.forEach((flame, i) => {
        flame.visible = isLit(i, state.count);
        const flicker = reduced
          ? 0
          : Math.sin(seconds * 6.3 + i * 6.63) + Math.sin(seconds * 4.4 + i);
        flame.scale.y = 1 + flicker * 0.061;
        flame.rotation.z = flicker * 0.06;
      });
      if (state.spin !== previousSpin) {
        previousSpin = state.spin;
        turn = toy.rotation.y;
        const end = -state.face * pi * 0.5 - 0.21;
        goal = end + 2 * pi * (4 + Math.ceil((turn - end) / (2 * pi)));
        spinStart = state.spin && state.spinning ? now : -Infinity;
      }
      const t =
        state.spinning && !reduced
          ? Math.min(1, (now - spinStart) / spinTime)
          : 1;
      toy.rotation.y =
        t === 1
          ? goal % (2 * pi)
          : turn + (goal - turn) * (1 - (1 - t) ** 2.13);
      const wobble = Math.sin(t * pi) * 0.16;
      dreidel.rotation.z = 0.102 + Math.sin(11 * pi * t) * wobble;
      dreidel.rotation.x = -0.041 + Math.cos(11 * pi * t) * wobble;
      renderer.render(scene, camera);
    },
  };
}
