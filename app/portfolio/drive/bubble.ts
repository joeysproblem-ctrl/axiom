import {
  T,
  pi,
  box,
  mesh,
  heart,
  ball,
  cylinder,
  ring,
  group,
  glossy,
  ink,
  panel,
  shade,
  texture,
  sign,
  tube,
} from "./art";

// Each section defines height, half width, half length and distance from the axles' midpoint.
function shell(rows: number[][], power: number) {
  const positions = [],
    indices = [],
    segments = 64;
  function oval(t: number) {
    return Math.sign(t) * Math.pow(Math.abs(t), power);
  }
  for (let k = 0; k < rows.length; k++) {
    const [y, w, l, z] = rows[k];
    for (let i = 0; i < segments; i++) {
      const angle = (i * 2 * pi) / segments;
      positions.push(
        w * oval(Math.cos(angle)),
        y,
        z + l * oval(Math.sin(angle)),
      );
      const a = k * segments + i,
        b = k * segments + ((i + 1) % segments);
      if (k) indices.push(a - segments, a, b, b, b - segments, a - segments);
    }
  }
  const s = new T.BufferGeometry();
  s.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  s.setIndex(indices);
  s.computeVertexNormals();
  return s;
}
// A striped horizon reflected in the smoked glass, with a soft peach rim.
function windows() {
  return new T.ShaderMaterial({
    vertexShader: `
 varying vec3 N;varying vec3 P;
 void main(){
  N=normalize(mat3(modelMatrix)*normal);
  P=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
    fragmentShader: `
 varying vec3 N;varying vec3 P;
 void main(){
  vec3 n=normalize(N),v=normalize(P-cameraPosition);
  vec3 r=reflect(v,n);
  float edge=pow(1.-clamp(dot(-v,n),0.,1.),2.);
  float h=r.y+.11*r.x;
  vec3 col=mix(vec3(.24,.12,.28),vec3(.49,.30,.57),smoothstep(-.55,.5,h));
  col=mix(col,vec3(.95,.54,.64),.67*exp(-abs(h-.15)*6.));
  col+=vec3(.26,.22,.22)*smoothstep(.47,.88,h);
  float stripe=r.x*.6-r.z*.5+r.y*.15;
  col+=.26*smoothstep(.15,.16,stripe)*(1.-smoothstep(.16,.34,stripe));
  col+=.16*smoothstep(.08,.09,stripe)*(1.-smoothstep(.11,.12,stripe));
  gl_FragColor=vec4(mix(col,vec3(1.,.72,.72),edge*.81),1.);
 }`,
  });
}
export function bubbleCar(scene: T.Scene) {
  const root = group(scene),
    body = group(root);
  const pink = glossy("#ff62ad", 40, "#ffd0d4"),
    blush = glossy("#ff9bbd", 60),
    glaze = glossy("#ffdbb6", 38),
    plum = "#782960";
  const white = "#fff7da",
    dark = "#391f49",
    tire = "#2c203e";
  const glass = windows(),
    trim = glossy("#c33878", 35),
    chrome = glossy("#ffc2ae", 12);
  const shadeMat = shade();
  panel(root, 0, 0.24, 0, 4.8, 6.3, shadeMat).rotation.x = -pi / 2;
  panel(root, 0, 0.25, 0.05, 3.6, 5, shadeMat).rotation.x = -pi / 2;
  box(body, 0, 0.64, 0, 2.45, 0.62, 3.53, dark, 0.28);
  mesh(
    body,
    shell(
      [
        [0.48, 0, 0, 0],
        [0.5, 1.03, 1.66, 0],
        [0.61, 1.25, 1.97, 0],
        [0.83, 1.36, 2.04, 0],
        [1.14, 1.37, 2, 0],
        [1.34, 1.33, 1.94, 0.02],
        [1.47, 1.22, 1.81, 0.08],
        [1.53, 1.04, 1.63, 0.1],
        [1.55, 0, 0, 0],
      ],
      0.62,
    ),
    pink,
  );
  mesh(
    body,
    shell(
      [
        [1.46, 1.21, 1.45, 0.18],
        [1.54, 1.22, 1.46, 0.18],
        [1.59, 1.19, 1.44, 0.18],
      ],
      0.71,
    ),
    trim,
  );
  mesh(
    body,
    shell(
      [
        [1.55, 1.197, 1.44, 0.18],
        [1.79, 1.17, 1.39, 0.2],
        [2.08, 1.09, 1.275, 0.23],
        [2.27, 0.99, 1.13, 0.24],
        [2.35, 0.91, 0.98, 0.24],
      ],
      0.71,
    ),
    glass,
  );
  mesh(
    body,
    shell(
      [
        [2.255, 1.0, 1.155, 0.24],
        [2.29, 1.019, 1.15, 0.24],
        [2.39, 0.974, 1.04, 0.23],
        [2.475, 0.83, 0.88, 0.23],
        [2.53, 0.57, 0.66, 0.23],
        [2.55, 0, 0, 0.23],
      ],
      0.74,
    ),
    glossy("#fff1d4"),
  );
  box(body, 0, 0.695, 1.947, 2.27, 0.24, 0.28, chrome, 0.112);
  box(body, 0, 0.717, 2.04, 2.08, 0.145, 0.17, white, 0.07);
  box(body, 0, 0.7, -1.99, 2.19, 0.18, 0.24, white, 0.08);
  box(body, 0, 1.04, 2.032, 1.03, 0.535, 0.106, plum, 0.08);
  box(body, 0, 1.055, 2.094, 0.95, 0.44, 0.052, white, 0.055);
  sign(body, "JIL", 0, 1.055, 2.126, 0.55, 0.315, "#662549", "#ffefe6");
  heart(body, 0, 1.45, 1.879, 0.243, white).rotation.x = -0.65;
  const lamps = ink("#ff245e");
  const wheels: T.Group[] = [],
    pivots: T.Group[] = [];
  for (const side of [-1, 1]) {
    tube(
      body,
      [
        [side * 0.996, 1.497, 1.26],
        [side * 0.939, 1.91, 1.199],
        [side * 0.783, 2.314, 1.039],
      ],
      0.112,
      pink,
    );
    tube(
      body,
      [
        [side * 1.11, 1.5, -0.782],
        [side * 1.039, 1.95, -0.64],
        [side * 0.841, 2.307, -0.55],
      ],
      0.063,
      pink,
    );
    tube(
      body,
      [
        [side * 1.195, 1.515, 0.216],
        [side * 1.174, 1.779, 0.216],
        [side * 1, 2.34, 0.216],
      ],
      0.045,
      trim,
    );
    box(body, side * 1.35, 1.26, 0, 0.075, 0.075, 0.34, chrome, 0.037);
    ball(body, side * 1.45, 1.7, -0.59, 0.22, 0.162, 0.125, blush, 25);
    ball(body, side * 1.45, 1.7, -0.52, 0.18, 0.13, 0.067, glass, 25);
    tube(
      body,
      [
        [side * 1.17, 1.54, -0.72],
        [side * 1.32, 1.58, -0.65],
        [side * 1.45, 1.68, -0.62],
      ],
      0.043,
      plum,
    );
    const mount = group(body, side * 0.916, 1.19, 1.875, side * 0.423);
    heart(mount, 0, 0, 0, 0.633, plum);
    heart(mount, 0, 0, 0.068, 0.552, white);
    heart(mount, 0, 0, 0.129, 0.457, lamps);
    heart(mount, 0, 0.015, 0.18, 0.266, ink("#ffb596"));
    ball(mount, -0.084, 0.098, 0.25, 0.047, 0.03, 0.02, ink("#ffeedb"));
    const head = group(body, side * 0.9, 1.175, -1.812, pi - side * 0.4);
    ball(head, 0, 0, 0, 0.338, 0.33, 0.2, chrome, 22);
    ball(head, 0, 0, 0.077, 0.28, 0.28, 0.171, ink("#fff8b1"), 22);
    for (const k of [-1, 1]) {
      const z = k * 1.232;
      ball(body, side * 1.125, 1.02, z, 0.328, 0.393, 0.704, pink, 24);
      const hub = group(root, side * 1.255, 0.588, z, (side * pi) / 2);
      if (k === -1) pivots.push(hub);
      const wheel = group(hub);
      wheels.push(wheel);
      cylinder(wheel, 0, 0, 0, 0.51, 0.324, tire, 32).rotation.x = pi / 2;
      ring(wheel, 0, 0, 0.094, 0.425, 0.134, tire);
      ring(wheel, 0, 0, 0.201, 0.35, 0.057, white);
      cylinder(wheel, 0, 0, 0.21, 0.29, 0.076, blush, 32).rotation.x = pi / 2;
      ring(wheel, 0, 0, 0.25, 0.269, 0.024, chrome);
      for (let l = 0; l < 5; l++)
        ball(
          wheel,
          0.143 * Math.sin(l * 1.257),
          0.143 * Math.cos(l * 1.257),
          0.251,
          0.064,
          0.064,
          0.02,
          plum,
        );
      ball(wheel, 0, 0, 0.258, 0.096, 0.096, 0.06, glaze, 18);
      panel(root, side * 1.25, 0.238, z, 1.36, 1.5, shadeMat).rotation.x =
        -pi / 2;
    }
  }
  const tail = group(body, 0.763, 0.496, 1.934);
  cylinder(tail, 0, 0, 0, 0.113, 0.448, glaze, 24).rotation.x = pi / 2;
  cylinder(tail, 0, 0, 0.225, 0.08, 0.015, dark, 24).rotation.x = pi / 2;
  const aerial = group(body, -0.71, 2.31, 0.6);
  tube(
    aerial,
    [
      [0, 0, 0],
      [-0.057, 0.426, 0.2],
      [-0.112, 0.91, 0.3],
    ],
    0.023,
    plum,
  );
  heart(aerial, -0.112, 0.94, 0.3, 0.426, pink).rotation.z = 0.21;
  heart(aerial, -0.112, 0.945, 0.35, 0.286, ink("#ffddf4")).rotation.z = 0.21;
  for (let j = 0; j < 3; j++)
    box(
      body,
      0,
      1.327 + j * 0.051,
      1.988 - j * 0.041,
      0.46,
      0.018,
      0.025,
      plum,
      0.006,
    );
  const wings = group(body, 0, 2.54, -0.39);
  wings.visible = false;
  cylinder(wings, 0, 0, 0, 0.206, 0.146, glaze, 22);
  cylinder(wings, 0, 0.14, 0, 0.071, 0.22, glaze, 18);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const feather = ball(
        wings,
        side * (0.56 - 0.066 * i),
        0.61 - 0.134 * i,
        0,
        0.43 - 0.059 * i,
        0.113,
        0.087,
        glossy(white, 78),
        18,
      );
      feather.rotation.z = side * (0.57 - 0.218 * i);
    }
  }
  heart(wings, 0, 0.469, 0, 0.863, glossy("#ffd06e", 72));
  const aura = new T.MeshBasicMaterial({
    map: texture(128, 128, (c) => {
      const light = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      light.addColorStop(0, "#ffaeba96");
      light.addColorStop(0.44, "#ff589c69");
      light.addColorStop(1, "#f8818c00");
      c.fillStyle = light;
      c.fillRect(0, 0, 128, 128);
    }),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  for (const dir of [-1, 1]) {
    const face = group(wings, 0, 0.469, dir * 0.127, dir > 0 ? 0 : pi);
    panel(face, 0, 0, 0.199, 1.48, 1.46, aura);
    heart(face, 0, 0, 0, 0.717, ink("#ff297a"));
    heart(face, 0, 0, 0.103, 0.464, ink("#ffbbce"));
    ball(
      face,
      -0.131,
      0.133,
      0.164,
      0.069,
      0.035,
      0.024,
      ink("#fff8d6"),
    ).rotation.z = 0.54;
  }
  return { root, body, wheels, pivots, aerial, lamps, pink, blush, wings };
}
