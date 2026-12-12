import { T, pi, texture, random, mesh } from "./art";

// Paint the whole sky once. The changing view samples the same horizon as the car turns.
export function sky(scene: T.Scene) {
  const rnd = random(211);
  const map = texture(4096, 1024, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    for (const [p, col] of [
      [0, "#7562cd"],
      [0.44, "#9c8de6"],
      [0.61, "#d89ce6"],
      [0.715, "#ffabbc"],
      [0.765, "#ffcc9d"],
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
    haze(2048, 785, 488, "#ffb15b");
    haze(2048, 762, 210, "#fffebe");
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
      cloud.addColorStop(1, "#fa99b5");
      c.fillStyle = cloud;
      c.fill(p);
      c.restore();
    }
    for (let i = 0; i < 380; i++) {
      const x = rnd() * w,
        y = rnd() * 695;
      c.fillStyle = "#fff7d1aa";
      const r = 1 + Math.pow(rnd(), 7) * 4;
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
    const sun = c.createLinearGradient(0, 695, 0, 815);
    sun.addColorStop(0, "#ffffd4");
    sun.addColorStop(1, "#fff595");
    c.fillStyle = sun;
    c.shadowColor = "#ffffb4";
    c.shadowBlur = 34;
    c.beginPath();
    c.arc(2048, 762, 63, 0, pi * 2);
    c.fill();
    c.shadowBlur = 0;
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
      uniforms: { sky: { value: map } },
      depthWrite: false,
      side: T.BackSide,
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D sky;varying vec3 ray;
 void main(){
 vec3 d=normalize(ray);
 vec2 uv=vec2(.5+atan(d.x,-d.z)/6.2831853,.191+asin(d.y)*.637);
 gl_FragColor=texture2D(sky,uv);
 #include <colorspace_fragment>
 }`,
    }),
  );
  obj.castShadow = false;
  obj.renderOrder = -20;
  return obj;
}
