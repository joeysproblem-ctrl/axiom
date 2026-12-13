import {
  T,
  pi,
  ink,
  ball,
  box,
  batch,
  group,
  cylinder,
  mesh,
  ring,
  sign,
  glossy,
  tube,
  heart,
} from "./art";
import { byId } from "../places";

function swimmer(g: T.Group, lane: number, cap: string) {
  const o = group(g, -5, 0.738, lane);
  ball(o, 0, 0, 0, 0.687, 0.427, 0.45, "#ffbf40", 18);
  ball(o, 0.309, 0.426, 0, 0.462, 0.462, 0.442, "#ffcf58", 20);
  ball(o, 0.743, 0.332, 0, 0.261, 0.094, 0.247, "#ff832f", 14);
  ball(o, 0.29, 0.674, 0, 0.486, 0.298, 0.456, cap, 20);
  cylinder(o, 0.302, 0.476, 0, 0.485, 0.124, "#442a51", 22);
  ball(o, -0.498, 0.19, 0, 0.29, 0.174, 0.17, "#ffdb7b").rotation.z = -0.427;
  const wings = [];
  for (const k of [-1, 1]) {
    ball(o, 0.644, 0.495, 0.287 * k, 0.173, 0.194, 0.155, "#fff9c9");
    ball(o, 0.688, 0.502, 0.326 * k, 0.169, 0.141, 0.145, "#303854");
    ball(o, 0.743, 0.567, 0.434 * k, 0.045, 0.048, 0.041, "#fffcee");
    wings.push(ball(o, 0, 0.041, k * 0.422, 0.361, 0.124, 0.18, "#ffed8a"));
  }
  const spray = Array.from({ length: 8 }, (_, i) =>
    ball(o, -1, 0, 0, 0.083, 0.083, 0.083, i % 2 ? "#fffde0" : "#aeffff", 7),
  );
  return { o, wings, spray };
}
export function poolDeck(scene: T.Scene) {
  const stop = byId("pool");
  const stage = group(scene, stop.x, 0, stop.z);
  const g = group(stage),
    coral = "#ff5982",
    white = "#fff2cd",
    teal = "#1687a5";
  box(g, 0, 0.257, 0, 15.19, 0.199, 13.691, "#ffefd8", 0.098);
  for (let i = -7; i <= 7; i++)
    box(g, i, 0.361, 0, 0.029, 0.01, 13.679, "#dfa1a4");
  for (let i = -6; i <= 6; i++)
    box(g, 0, 0.361, i, 15.19, 0.01, 0.031, "#dfa1a4");
  box(g, 0, 0.391, 0, 13.31, 0.14, 8.617, "#49a2be", 0.062);
  const time = { value: 0 };
  const water = mesh(
    stage,
    new T.PlaneGeometry(12.95, 8.26, 69, 47),
    new T.ShaderMaterial({
      uniforms: { time },
      vertexShader: `uniform float time;varying vec2 coord;
 void main(){coord=uv;vec3 p=position;p.z+=.043*sin(3.*p.x+time*1.5)*sin(2.*p.y+time);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 coord;uniform float time;
 void main(){
 vec2 p=coord*vec2(24.,16.);
 vec2 q=p+.31*sin(p.yx*1.9+time*.8)+.18*cos(p.xy*2.7-time);
 float spec=abs(sin(q.x+time*.34)+sin(q.y*.93-time*.4));
 vec3 col=mix(vec3(.235,.48,.86),vec3(.26,.94,.91),coord.y+.12*cos(p.x*.6));
 vec2 rim=min(coord,1.-coord);
 col+=vec3(.29,.13,.18)*exp(-min(rim.x,rim.y)*31.);
 col+=vec3(.26,.12,.16)*smoothstep(.82,.98,sin(q.y*1.6))*exp(-abs(coord.x-.58)*9.);
 col+=vec3(.58,.37,.28)*pow(1.-clamp(spec,0.,1.),8.);
 col+=.12*smoothstep(.935,1.,max(fract(p.x),fract(p.y)));
 gl_FragColor=vec4(col,1.);
 }`,
    }),
    0,
    0.553,
    0,
  );
  water.rotation.x = -pi / 2;
  water.castShadow = false;
  for (const side of [-1, 1]) {
    for (let i = -7; i <= 7; i++) {
      box(
        g,
        i,
        0.37,
        side * 5,
        0.22,
        0.016,
        0.22,
        i % 2 ? "#f48ba8" : "#52c9cf",
      ).rotation.y = pi / 4;
    }
    box(g, 0, 0.74, side * 4.29, 13.35, 0.03, 0.078, ink("#aaffff"));
    box(g, side * 6.689, 0.567, 0, 0.443, 0.33, 8.799, white, 0.09);
    box(g, 0, 0.567, side * 4.282, 13.707, 0.33, 0.371, white, 0.094);
    const x = side * 5.09;
    cylinder(g, x, 1.957, -5.55, 0.082, 3.29, white);
    for (let i = 0; i < 12; i++) {
      const shade = new T.CylinderGeometry(
        0.041,
        1.798,
        0.82,
        3,
        1,
        true,
        (i * pi) / 6,
        pi / 6,
      );
      mesh(
        g,
        shade,
        new T.MeshLambertMaterial({
          color: i % 2 ? white : coral,
          side: T.DoubleSide,
        }),
        x,
        3.55,
        -5.55,
      );
    }
    ball(g, x, 4, -5.55, 0.151, 0.173, 0.16, coral);
    for (const j of [-1, 1]) {
      const chair = group(g, x + j * 0.88, 0.46, -5.38, 0.08 * j);
      box(chair, 0, 0.15, 0, 1, 0.224, 2.14, white, 0.085);
      box(chair, 0, 0.52, -0.542, 0.961, 0.17, 1.36, teal, 0.07).rotation.x =
        0.523;
      for (let i = -1; i <= 1; i++)
        box(
          chair,
          i * 0.32,
          0.596,
          -0.542,
          0.137,
          0.053,
          1.36,
          white,
        ).rotation.x = 0.523;
    }
    cylinder(g, side * 2.836, 2.345, -6, 0.097, 4.22, coral);
    const tubeFloat = ring(
      g,
      side * 4.34,
      0.865,
      5.437,
      0.757,
      0.208,
      side === 1 ? coral : teal,
    );
    tubeFloat.rotation.x = pi / 2;
    for (const k of [-1, 1])
      tube(
        g,
        [
          [side * 2.11 + k * 0.401, 0.441, 4.876],
          [side * 2.11 + k * 0.401, 1.07, 4.358],
          [side * 2.11 + k * 0.401, 1.008, 3.83],
          [side * 2.11 + k * 0.401, 0.408, 3.711],
        ],
        0.066,
        white,
      );
  }
  box(g, 0, 3.849, -6, 6.97, 1.946, 0.422, teal, 0.18);
  sign(g, "JIL POOL", 0, 3.9, -5.757, 6.21, 1.56, "#fff5ce", "#ad3270");
  heart(g, 0, 5.32, -6, 1.21, coral);
  for (let i = -23; i <= 23; i++)
    cylinder(
      g,
      i * 0.273,
      0.646,
      0,
      0.12,
      0.266,
      i % 4 < 2 && i % 4 >= 0 ? coral : white,
      10,
    ).rotation.z = pi / 2;
  for (let i = 0; i < 14; i++)
    box(
      g,
      5.917,
      0.614,
      -3.725 + 0.57 * i,
      0.326,
      0.018,
      0.566,
      i % 2 ? "#ffffff" : "#29224d",
    );
  const hit = box(
    g,
    0,
    2.16,
    0,
    14,
    4.221,
    11.4,
    new T.MeshBasicMaterial({ visible: false }),
  );
  hit.castShadow = false;
  hit.userData.stop = "pool";
  batch(g);
  const racers = [
    swimmer(stage, 1.92, coral),
    swimmer(stage, -1.92, "#8364f8"),
  ];
  function update(t: number, progress: number[]) {
    time.value = t;
    racers.forEach(({ o, wings, spray }, index) => {
      const p = progress[index] || 0;
      const moving = p > 0 && p < 1;
      o.position.x = -5.21 + 10.79 * p;
      o.position.y = 0.77 + 0.061 * Math.sin(t * 4 + index);
      o.rotation.z =
        Math.sin(t * (moving ? 12 : 2) + index) * (moving ? 0.155 : 0.052);
      wings.forEach(
        (m, i) =>
          (m.rotation.z =
            0.23 +
            Math.sin(t * (moving ? 16 : 2) + i * pi) * (moving ? 0.85 : 0.21)),
      );
      spray.forEach((s, i) => {
        const age = (t * 2.2 + i * 0.132) % 1;
        s.visible = moving;
        s.position.set(
          -0.38 - age * 1.37,
          0.74 * Math.sin(age * pi),
          (0.31 + 0.23 * age) * (i % 2 ? 1 : -1),
        );
      });
    });
  }
  return { hit, update };
}
