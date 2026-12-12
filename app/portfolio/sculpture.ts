import * as THREE from "three";

export interface Installation {
  select(index: number): void;
  freeze(still: boolean): void;
  dispose(): void;
}
const { Vector3: V } = THREE;
const tau = Math.PI * 2;

// Parallel-transport frames keep the surface continuous around the closed paths.
function makeForm(index: number) {
  class Path extends THREE.Curve<THREE.Vector3> {
    constructor() {
      super();
    }
    getPoint(f: number, v = new V()) {
      const t = tau * f;
      if (index === 0)
        return v.set(
          Math.sin(t) + 2 * Math.sin(2 * t),
          Math.cos(t) - 2 * Math.cos(2 * t),
          1.18 * Math.sin(3 * t),
        );
      if (index === 1) {
        const r = 2.3 + 0.68 * Math.cos(14 * t);
        return v.set(
          r * Math.cos(t),
          r * Math.sin(t),
          0.7 * Math.sin(t * 14) + 0.6 * Math.sin(t * 2),
        );
      }
      const r = 2.15 + 0.93 * Math.cos(5 * t);
      return v.set(r * Math.cos(t), r * Math.sin(t), 1.22 * Math.sin(5 * t));
    }
  }
  const path = new Path(),
    segments = index === 1 ? 560 : 360,
    sides = index === 1 ? 24 : 56;
  path.arcLengthDivisions = 1500;
  const frames = path.computeFrenetFrames(segments, true);
  const places = path.getSpacedPoints(segments);
  const geo = new THREE.BufferGeometry();
  const data = [],
    triangles = [],
    occlusion = [],
    uv = [];
  const offset = new V();
  for (let i = 0; i < segments; i++) {
    const f = i / segments,
      t = tau * f;
    for (let j = 0; j < sides; j++) {
      const q = (tau * j) / sides;
      const size =
        index === 0
          ? 0.755 + 0.075 * Math.sin(t * 3 + 0.3)
          : index === 1
            ? 0.32
            : 0.65;
      const r =
        size *
        (1 +
          0.073 * Math.cos(q * 3 - t * 3) +
          0.051 * Math.cos(2 * q - 5 * t) +
          0.011 * Math.cos(6 * q + t * 4));
      const pos = places[i]
        .clone()
        .addScaledVector(frames.normals[i], r * Math.cos(q))
        .addScaledVector(frames.binormals[i], r * Math.sin(q));
      data.push(pos.x, pos.y, pos.z);
      uv.push(f, j / sides);
      // Bake soft contact shadows between the strands, independent of pose.
      const outward = pos.clone().sub(places[i]).normalize();
      let shade = 0;
      for (let k = 0; k < segments; k += 5) {
        offset.subVectors(places[k], pos);
        const dist = offset.length();
        shade +=
          (Math.max(0, offset.dot(outward) / dist + 0.08) *
            Math.exp(-dist * 1.05)) /
          (dist + 0.1);
      }
      occlusion.push(Math.max(0.2, 1 / (1 + 0.6 * shade)));
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides),
        c = ((i + 1) % segments) * sides + j,
        d = ((i + 1) % segments) * sides + ((j + 1) % sides);
      triangles.push(a, b, c, c, b, d);
    }
  }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(data, 3));
  geo.setAttribute("shade", new THREE.Float32BufferAttribute(occlusion, 1));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  geo.center();
  return geo;
}
const vertex = `
 attribute float shade;
 varying vec3 vN;
 varying vec3 vP;
 varying float ao;
 uniform float time;
 uniform float drop;
 void main(){
   vec3 p=position;
   vec3 n=normal;
   if(drop<.5){
     float x=1.32*p.x+.84*p.z+time*.45;
     float y=1.55*p.y-.67*p.x-time*.34;
     float s=.068*sin(x)+.06*cos(y);
     p+=s*n;
     vec3 d=.068*cos(x)*vec3(1.32,0.,.84)-.06*sin(y)*vec3(-.67,1.55,0.);
     n=normalize(n-d+n*dot(n,d));
   }
   vN=normalMatrix*n;
   ao=shade;
   vec4 mv=modelViewMatrix*vec4(p,1.);
   vP=mv.xyz;
   gl_Position=projectionMatrix*mv;
 }`;
// Deliberately tinted environment reflections and curved strip lights. All
// directions are evaluated per pixel, so highlights move with a dragged surface.
const fragment = `
 uniform sampler2D panorama;
 uniform float time;
 uniform float phase;
 varying vec3 vN;
 varying vec3 vP;
 varying float ao;
 float band(float x,float width){return exp(-abs(x)/width);}
 vec3 env(vec3 r) {
   float h=r.y+.1*r.x+.05*sin(r.x*6.+r.z*5.);
   vec2 uv=vec2(.52+.45*r.x,.34+.64*r.y);
   vec3 scenery=texture2D(panorama,clamp(uv,.01,.99)).rgb;
   vec3 dark=vec3(.031,.021,.106);
   vec3 sky=mix(vec3(.72,.69,1.),vec3(.115,.07,.34),smoothstep(.15,.72,h));
   vec3 c=mix(dark,sky,smoothstep(.015,.065,h));
   c=mix(c,vec3(.39,.21,.62),1.-smoothstep(-.79,-.67,h));
   c=mix(c,scenery,.36);
   c+=vec3(.62,.38,.84)*band(h+.11,.05);
   c+=vec3(.27,.26,.58)*band(h+.53,.25);
   c+=vec3(.64,.65,1.)*band(h-.08,.046);
   c+=vec3(.6,.25,.16)*band(h+.31+.07*r.x,.05)*smoothstep(-.85,.2,r.x);
   float key=r.y+.38*r.x-.55-.17*r.z;
   c+=vec3(1.4,1.5,1.7)*band(key,.085)*smoothstep(-.7,.05,r.z);
   c+=vec3(.8,.83,1.1)*band(dot(r,vec3(.96,.27,-.2))+.77,.095);
   c+=vec3(1.,.62,.77)*band(r.x+.24*r.z-.86,.105)*smoothstep(-.65,.4,h);
   c+=vec3(.85,.45,.68)*band(dot(r,vec3(.12,.8,-.55))+.81,.08);
   return c;
 }
 void main(){
   vec3 n=normalize(vN);
   vec3 eye=normalize(vec3(-vP.xy*.025,1.));
   float facing=clamp(dot(n,eye),0.,1.);
   vec3 r=reflect(-eye,n);
   float edge=1.-facing;
   vec3 c=env(r);
   float f=7.*facing+2.7*r.x+1.8*r.z+.5*sin(.4*time+vP.y)+phase;
   vec3 film=.5+.5*cos(vec3(0.,2.1,4.3)+f);
   c=c*(vec3(.9,.84,1.1)+.33*film);
   c+=vec3(.13,.13,.23)*film;
   c+=vec3(.09,.15,.47)*band(facing-.6,.18)*(1.-r.x);
   c+=vec3(.53,.22,.17)*band(facing-.35,.13)*(1.+r.x);
   c+=vec3(.06,.2,.21)*band(facing-.44,.05);
   c=mix(c,c*vec3(.7,.67,1.4),.25);
   c*=pow(ao,1.46);
   c+=vec3(.65,.57,1.)*pow(edge,3.3);
   c+=vec3(.8,.58,.67)*pow(edge,6.)*smoothstep(-.1,.7,n.x);
   c+=vec3(1.3,1.12,1.)*pow(max(0.,dot(normalize(vec3(.7,.44,.59)),r)),58.);
   c+=vec3(.94,.98,1.)*pow(max(0.,dot(normalize(vec3(-.65,.55,.29)),r)),90.);
   c*=.83;
   c=min(c,vec3(.76))+.24*(1.-exp(-max(c-.76,vec3(0.))/.24));
   gl_FragColor=vec4(c,1.);
 }`;

function glintTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 61);
  grad.addColorStop(0, "#fff");
  grad.addColorStop(0.12, "#ede1ffbe");
  grad.addColorStop(0.35, "#bea7ff3b");
  grad.addColorStop(1, "#aa88ff00");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(64, 0);
  g.quadraticCurveTo(67, 61, 128, 64);
  g.quadraticCurveTo(67, 67, 64, 128);
  g.quadraticCurveTo(61, 67, 0, 64);
  g.quadraticCurveTo(61, 61, 64, 0);
  g.fill();
  return new THREE.CanvasTexture(canvas);
}

// Mirror only the lower edge of the installation, disrupted by the water's ripples.
const waterFragment = `
 varying vec2 coord;
 uniform sampler2D frame;
 uniform float time;
 uniform float water;
 float hash(float x){return fract(sin(x*87.128)*11342.328);}
 void main(){
   vec2 v=coord;
   vec4 c=texture2D(frame,v);
   if(v.y<water){
    float dy=water-v.y;
    float d=hash(floor(v.y*600.)+.27);
    float w=sin(550.*v.y+8.*v.x+time*1.2);
    v.x+=.016*w+.035*(d-.5);
    v.y=water+dy*1.4+.029*(d-.5)+.01*w;
    vec4 reflection=texture2D(frame,v);
    float power=(.21+.15*d)*smoothstep(0.,.05,dy)*smoothstep(0.,.07,coord.y);
    power*=smoothstep(0.,.1, min(coord.x,1.-coord.x));
    c+=vec4(reflection.rgb*vec3(.88,.68,1.),reflection.a)*power*(1.-c.a);
   }
   // Three blends transparent sprites into a premultiplied offscreen target.
   c.rgb/=max(.001,c.a);
   gl_FragColor=c;
 }`;
export async function createInstallation(
  host: HTMLDivElement,
  src: string,
  failure: () => void,
): Promise<Installation> {
  const canvas = document.createElement("canvas");
  // Retain the last frame while animation is paused or the scene is offscreen.
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: true,
  });
  if (!context) throw new Error("WebGL2 unavailable");
  const background = await new THREE.TextureLoader().loadAsync(src);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    premultipliedAlpha: false,
  });
  renderer.setClearColor(0, 0);
  const clock = { value: 0 };
  const scene = new THREE.Scene(),
    camera = new THREE.OrthographicCamera();
  camera.position.z = 15;
  const surface = new THREE.WebGLRenderTarget(1, 1, { samples: 2 });
  const post = new THREE.Scene();
  const water = { value: 0.23 };
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader:
        "varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: waterFragment,
      uniforms: { time: clock, water, frame: { value: surface.texture } },
      depthWrite: false,
      depthTest: false,
    }),
  );
  post.add(screen);
  const flat = new THREE.Camera();
  const root = new THREE.Group();
  const rotating = new THREE.Group();
  scene.add(root);
  root.add(rotating);
  const geometries = [0, 1, 2].map(makeForm);
  const shader = (drop: number) =>
    new THREE.ShaderMaterial({
      uniforms: {
        panorama: { value: background },
        time: clock,
        phase: { value: 0 },
        drop: { value: drop },
      },
      vertexShader: vertex,
      fragmentShader: fragment,
    });
  const metal = shader(0),
    ballMaterial = shader(1);
  const mesh = new THREE.Mesh(geometries[0], metal);
  rotating.add(mesh);
  const ball = new THREE.SphereGeometry(1, 48, 32);
  ball.setAttribute(
    "shade",
    new THREE.BufferAttribute(
      new Float32Array(ball.attributes.position.count).fill(1),
      1,
    ),
  );
  const satellites = [
    [-3.64, 2.38, 0.31, 0.5],
    [3.96, -1.43, 0.46, 1.4],
    [-2.97, -2.75, 0.2, 2.8],
    [3.05, 3.04, 0.18, 1.4],
    [-4.19, 0.35, 0.11, 0.2],
    [2.34, -3.33, 0.085, 1.5],
  ].map(([x, y, size, z]) => {
    const object = new THREE.Mesh(ball, ballMaterial);
    object.scale.setScalar(size);
    root.add(object);
    return { object, x, y, z };
  });
  const halo = new THREE.Group();
  root.add(halo);
  const ring = new THREE.BufferGeometry().setFromPoints(
    Array.from(
      { length: 221 },
      (_, i) =>
        new V(
          Math.cos((tau * i) / 220) * 5.28,
          Math.sin((tau * i) / 220) * 5.28,
          0,
        ),
    ),
  );
  const ringInk = new THREE.LineBasicMaterial({
    color: 0xd9caff,
    transparent: true,
    opacity: 0.43,
  });
  const line = new THREE.Line(ring, ringInk);
  line.rotation.order = "ZXY";
  line.rotation.x = 1.26;
  line.rotation.z = 0.47;
  halo.add(line);
  const shine = glintTexture();
  const flares = [
    [-4.09, -0.88, 0.28],
    [3.72, 1.72, 0.52],
    [-1.9, 3.74, 0.27],
    [0.2, -3.6, 0.16],
    [4.14, -0.98, 0.22],
  ].map(([x, y, size]) => {
    const light = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shine,
        transparent: true,
        depthWrite: false,
      }),
    );
    light.position.set(x, y, 3.8);
    root.add(light);
    return { light, size };
  });
  const dots = new THREE.BufferGeometry();
  const coords = [];
  let seed = 18;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 185; i++) {
    const angle = tau * random(),
      distance = 2.6 + random() * 2.5;
    coords.push(
      Math.cos(angle) * distance,
      Math.sin(angle) * distance * 0.85,
      (random() - 0.5) * 6,
    );
  }
  dots.setAttribute("position", new THREE.Float32BufferAttribute(coords, 3));
  const dust = new THREE.Points(
    dots,
    new THREE.PointsMaterial({
      color: 0xffedff,
      transparent: true,
      opacity: 0.69,
      size: 1.35,
      sizeAttenuation: false,
      depthWrite: false,
    }),
  );
  root.add(dust);
  host.appendChild(canvas);
  let handle = 0,
    visible = true,
    disposed = false,
    paused = false,
    last = 0,
    lost = false;
  let index = 0,
    target = 0,
    scale = 1;
  let rx = 0,
    ry = 0,
    desiredX = 0,
    desiredY = 0,
    pointerX = 0,
    pointerY = 0,
    sx = 0,
    sy = 0;
  let drag: number | null = null,
    oldX = 0,
    oldY = 0;
  const controllers = new AbortController(),
    options = { signal: controllers.signal };
  const small = matchMedia("(max-width:760px), (max-aspect-ratio:4/5)");
  function resize() {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(
      devicePixelRatio,
      1.85,
      1280 / Math.max(width, height),
    );
    const W = Math.round(width * ratio),
      H = Math.round(height * ratio);
    renderer.setSize(W, H, false);
    surface.setSize(W, H);
    const span = (11.8 * height) / width;
    camera.left = -5.9;
    camera.right = 5.9;
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.near = 0.1;
    camera.far = 35;
    camera.position.y = -(small.matches ? 0.105 : 0.055) * span;
    water.value = small.matches ? 0.355 : 0.231;
    camera.updateProjectionMatrix();
    request();
  }
  function request() {
    if (!handle && !disposed && visible && !document.hidden && !lost)
      handle = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    handle = 0;
    if (disposed || lost) return;
    const dt = last ? Math.min(0.1, (now - last) * 0.001) : 0.016;
    last = now;
    if (!paused) clock.value += dt;
    const t = clock.value;
    const ease = paused ? 1 : 1 - Math.exp(-dt * 7);
    rx += (desiredX - rx) * ease;
    ry += (desiredY - ry) * ease;
    sx += ((paused ? 0 : pointerX) - sx) * ease * 0.8;
    sy += ((paused ? 0 : pointerY) - sy) * ease * 0.8;
    if (index !== target) {
      scale = paused ? 0 : Math.max(0, scale - dt * 3.7);
      if (scale === 0) {
        index = target;
        mesh.geometry = geometries[index];
        metal.uniforms.phase.value = index * 1.8;
        desiredX = desiredY = rx = ry = 0;
      }
    }
    if (index === target) scale = paused ? 1 : Math.min(1, scale + dt * 2.4);
    const zoom = scale * scale * (3 - 2 * scale);
    rotating.scale.setScalar(Math.max(0.001, zoom));
    root.position.set(sx * 0.18, 0.095 * Math.sin(0.65 * t) - sy * 0.16, 0);
    rotating.rotation.set(
      rx + 0.17 + Math.sin(t * 0.39) * 0.21 + sy * 0.21,
      ry - 0.17 + Math.sin(t * 0.34) * 0.29 + sx * 0.3,
      -0.36 + 0.12 * Math.sin(0.28 * t) + (1 - zoom) * 1.8,
      "YXZ",
    );
    mesh.rotation.z = [0.28, 0.36, -0.12][index] + (index === 1 ? t * 0.07 : 0);
    halo.rotation.z = Math.sin(t * 0.5) * 0.051;
    dust.rotation.z = t * 0.012;
    satellites.forEach(({ object, x, y, z }, i) => {
      object.position.set(
        x + Math.sin(0.38 * t + i) * 0.19 + sx * z * 0.165,
        y + Math.sin(0.65 * t + i * 2) * 0.17 - sy * z * 0.15,
        z,
      );
    });
    flares.forEach(({ light, size }, i) =>
      light.scale.setScalar(size * (1 + 0.35 * Math.sin(2 * t + 3 * i))),
    );
    renderer.setRenderTarget(surface);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(post, flat);
    if (!paused || target !== index || scale < 1) request();
  }
  function turn(dx: number, dy: number) {
    desiredY += dx;
    desiredX += dy;
    request();
  }
  canvas.setAttribute("aria-label", "Rotate sculpture with the arrow keys");
  canvas.setAttribute("role", "group");
  canvas.tabIndex = 0;
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (!["ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp"].includes(e.key))
        return;
      e.preventDefault();
      turn(
        e.key === "ArrowLeft" ? -0.24 : e.key === "ArrowRight" ? 0.24 : 0,
        e.key === "ArrowDown" ? 0.24 : e.key === "ArrowUp" ? -0.24 : 0,
      );
    },
    options,
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary) return;
      drag = e.pointerId;
      oldX = e.clientX;
      oldY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    },
    options,
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (drag === e.pointerId) {
        turn((e.clientX - oldX) * 0.01, (e.clientY - oldY) * 0.01);
        oldX = e.clientX;
        oldY = e.clientY;
      } else if (e.pointerType === "mouse") {
        pointerX = (e.clientX / innerWidth) * 2 - 1;
        pointerY = (e.clientY / innerHeight) * 2 - 1;
      }
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      drag = null;
    },
    options,
  );
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      lost = true;
      failure();
    },
    options,
  );
  document.addEventListener("visibilitychange", request, options);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
  });
  observer.observe(host);
  const bounds = new ResizeObserver(resize);
  bounds.observe(host);
  resize();
  return {
    select(n) {
      target = n;
      request();
    },
    freeze(value) {
      paused = value;
      request();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(handle);
      observer.disconnect();
      bounds.disconnect();
      controllers.abort();
      for (const item of [
        ...geometries,
        metal,
        ball,
        ballMaterial,
        ring,
        ringInk,
        shine,
        dots,
        dust.material,
        screen.geometry,
        screen.material,
        background,
        surface,
      ])
        item.dispose();
      flares.forEach((f) => f.light.material.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
