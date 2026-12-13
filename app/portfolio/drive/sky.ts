import { T, pi, texture, random, mesh } from "./art";

// Paint the whole sky once. The changing view samples the same horizon as the car turns.
export function sky(scene: T.Scene) {
  const rnd = random(211);
  const moonlight = { value: 0 };
  const map = texture(4096, 1024, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    for (const [p, col] of [
      [0, "#7562cd"],
      [0.44, "#9c8de6"],
      [0.605, "#9893f6"],
      [0.655, "#be95ef"],
      [0.705, "#fd9fc9"],
      [0.756, "#ffbc9d"],
      [0.81, "#fff0ba"],
      [0.94, "#ffa999"],
      [1, "#ffafcc"],
    ] as const)
      grad.addColorStop(p, col);
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    function haze(x: number, y: number, r: number, base: string) {
      const halo = c.createRadialGradient(x, y, 1, x, y, r);
      halo.addColorStop(0, base);
      halo.addColorStop(1, "rgba(255,195,127,0)");
      c.fillStyle = halo;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    haze(2048, 810, 350, "#ff9662");
    haze(2048, 762, 158, "#fffdbc");
    // Thin, high cirrus catching the last light.
    for (let i = 0; i < 64; i++) {
      c.fillStyle = "#fff6d738";
      c.beginPath();
      c.ellipse(
        rnd() * w,
        515 + rnd() * 275,
        26 + rnd() * 107,
        0.7 + rnd() * 1.6,
        0,
        0,
        2 * pi,
      );
      c.fill();
    }
    // Stacked scalloped banks, each with its sunlit edge and violet shadow.
    for (let i = 0; i < 160; i++) {
      const x = rnd() * w,
        y = 458 + rnd() * 351,
        scale = (0.3 + rnd() * 0.95) * (y > 710 ? 0.53 : 1);
      if (Math.abs(x - 2048) < 138 && y > 650) continue;
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      const width = 37 + rnd() * 83;
      const p = new Path2D();
      for (let j = 0; j < 24; j++) {
        const offset = (rnd() * 2 - 1) * width,
          r = (1 - Math.abs(offset) / width) * 27 * rnd() + 5;
        p.moveTo(offset, 0);
        p.ellipse(offset, -r * 0.64, r * 1.73, r, 0, 0, 2 * pi);
      }
      p.ellipse(0, 0, width * 1.37, 6, 0, 0, 2 * pi);
      c.globalAlpha = 0.34 + rnd() * 0.56;
      c.fillStyle = "#fff3b7";
      c.fill(p);
      c.translate(0, 3);
      const cloud = c.createLinearGradient(0, -46, 0, 3);
      cloud.addColorStop(0, "#fff4bd");
      cloud.addColorStop(0.55, "#ffc2af");
      cloud.addColorStop(1, "#e989bc");
      c.fillStyle = cloud;
      c.fill(p);
      c.restore();
    }
    function glint(x: number, y: number, r: number) {
      c.fillStyle = "#fffef0";
      c.beginPath();
      c.moveTo(x - r, y);
      c.lineTo(x - 0.17 * r, y - 0.18 * r);
      c.lineTo(x, y - r * 1.42);
      c.lineTo(x + 0.17 * r, y - 0.18 * r);
      c.lineTo(x + r, y);
      c.lineTo(x + 0.17 * r, y + 0.18 * r);
      c.lineTo(x, y + r * 1.42);
      c.lineTo(x - 0.17 * r, y + 0.18 * r);
      c.fill();
    }
    for (let i = 0; i < 1100; i++)
      glint(rnd() * w, rnd() * 745, 0.8 + Math.pow(rnd(), 12) * 4);
    for (let i = 0; i < 440; i++) {
      const x = rnd() * w,
        y = 545 + rnd() * 174;
      if (Math.abs(x - 2048) > 73) glint(x, y, 1.1 + rnd() * 1.45);
    }
    // Both halves of the ellipse are painted into the same panorama.
    function orbit(start: number, width: number) {
      c.strokeStyle = "#fffedf";
      c.lineWidth = width;
      c.beginPath();
      c.ellipse(2048, 748, 133, 19, -0.27, start, start + pi);
      c.stroke();
    }
    orbit(pi, 1.5);
    const sun = c.createLinearGradient(0, 681, 0, 810);
    sun.addColorStop(0, "#ffffef");
    sun.addColorStop(0.55, "#fffda9");
    sun.addColorStop(1, "#ffc079");
    c.fillStyle = sun;
    c.shadowColor = "#ffffb4";
    c.shadowBlur = 34;
    c.beginPath();
    c.arc(2048, 748, 67, 0, pi * 2);
    c.fill();
    c.shadowBlur = 0;
    c.save();
    c.clip();
    c.fillStyle = "#ff937954";
    for (let i = 0; i < 5; i++) c.fillRect(1978, 763 + 9 * i, 140, 1 + i);
    c.restore();
    orbit(0, 3);
    for (const [x, y, r] of [
      [1931, 771, 7],
      [2169, 720, 6],
      [1966, 677, 6],
      [2144, 664, 4],
    ]) {
      haze(x, y, r * 3, "#ffffce");
      glint(x, y, r);
    }
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ["#f5a5af", "#d287b1", "#ad76af"][j];
      c.beginPath();
      for (let i = 0; i <= w; i += 4) {
        const a = (2 * pi * i) / w;
        const z =
          Math.sin(5 * a + j) * 34 +
          Math.sin(13 * a + j) * 23 +
          Math.cos(36 * a + j) * 11 +
          Math.sin(87 * a) * 4 +
          Math.sin(140 * a + j) * 2;
        const elevation =
          800 + j * 22 + (z - 32) * Math.min(1, Math.abs(i - 2048) / 200);
        c.lineTo(i, elevation);
      }
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.fill();
    }
  });
  map.wrapS = T.RepeatWrapping;
  const obj = mesh(
    scene,
    new T.SphereGeometry(420, 48, 24),
    new T.ShaderMaterial({
      uniforms: { sky: { value: map }, moonlight },
      depthWrite: false,
      side: T.BackSide,
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D sky;uniform float moonlight;varying vec3 ray;
 void main(){
 vec3 d=normalize(ray);
 vec2 uv=vec2(.5+atan(d.x,-d.z)/6.2831853,.191+asin(d.y)*.637);
 vec3 day=texture2D(sky,uv).rgb;
 // Preserve the bright orbit and stars without a second panoramic texture.
 float horizon=1.-smoothstep(-.05,.26,d.y);
 vec3 night=mix(vec3(.012,.012,.095),vec3(.22,.105,.45),horizon);
 night*=.33+.86*day.g;
 night+=vec3(.085,.07,.21)*day.b*day.r;
 night+=vec3(.62,.9,1.)*smoothstep(.63,1.,day.g);
 gl_FragColor=vec4(mix(day,night,moonlight),1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  obj.castShadow = false;
  obj.renderOrder = -20;
  return { position: obj.position, moonlight };
}
