import { T, pi } from "./art";
import { makeBedroom } from "./bedroom";
import { makeRooftop } from "./rooftop";
import type { RooftopState } from "../hanukkah";
import { scenery } from "./scenery";
import { rivals } from "./rivals";
import type { Rival } from "../rivalry";
import { entrance, follow, routeTo, type Route } from "./navigation";
import { sky } from "./sky";
import { bubbleCar } from "./bubble";
import {
  byId,
  spawn,
  move,
  near,
  stops,
  type Place,
  type Vehicle,
} from "../places";

export type Drive = ReturnType<typeof launch>;
export type Dashboard = Vehicle & { place?: Place; guiding?: boolean };
type Events = {
  status: (p: Dashboard) => void;
  pick: (id: number) => void;
  visit: (id: Place) => void;
  greet: (id: Rival) => void;
  loss: () => void;
};
export function launch(
  canvas: HTMLCanvasElement,
  events: Events,
  owned: number[],
) {
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
  });
  if (!context) throw Error("WebGL unavailable");
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene();
  const haze = new T.FogExp2("#ffbabe", 0.013);
  scene.fog = haze;
  const camera = new T.PerspectiveCamera(57, 1, 0.12, 550);
  const fill = new T.HemisphereLight("#fff1ff", "#e3bdff", 2.15);
  scene.add(fill);
  const sun = new T.DirectionalLight("#ffdaa2", 2.13);
  sun.position.set(-33, 50, -47);
  sun.castShadow = true;
  scene.add(sun);
  Object.assign(sun.shadow.camera, {
    left: -59,
    right: 59,
    top: 59,
    bottom: -59,
    near: 0.1,
    far: 190,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00017;
  const clouds = sky(scene);
  // A single blend also drives the sky. Keep the light direction and baked shadows.
  const lightPairs = [
    [haze.color, "#947bd5"],
    [fill.color, "#97acff"],
    [fill.groundColor, "#d796ff"],
    [sun.color, "#a4d8ff"],
  ] as const;
  const palette = lightPairs.map(([color, night]) => ({
    color,
    day: color.clone(),
    night: new T.Color(night),
  }));
  let targetLight = 0;
  const { hits, pickups, wheel, cabins, pool, pin, galleries, spinner } =
    scenery(scene);
  const model = bubbleCar(scene);
  const waveToCar = rivals(scene, events.greet);
  // Only bake the town. The wheel shadows on the car travel with it.
  for (const obj of [model.root, wheel, pin, spinner, ...pickups])
    obj.traverse((m) => (m.castShadow = false));
  const car: Vehicle = { ...spawn, speed: 0, steer: 0 };
  const keys = new Set<string>();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let angle = 0,
    pose = -0.43,
    look = 0,
    view = 0,
    clock = 0,
    frame = 0,
    last = 0,
    lastHud = 0;
  let active = true,
    mode: "drive" | "pool" | "room" | "pause" = "drive",
    dirty = true;
  let racers = [0, 0],
    progress = [0, 0],
    resolution = 1,
    slow = 0;
  let room: ReturnType<typeof makeBedroom> | undefined;
  let roof: ReturnType<typeof makeRooftop> | undefined;
  let holiday: RooftopState | null = null;
  let arrived = 0,
    roomShadow = false,
    settled = false;
  const saved = new Set(owned);
  const ray = new T.Raycaster();
  let route: Route | undefined;
  let parked: Place | undefined;
  const marker = new T.Group();
  marker.visible = false;
  for (const [inner, outer, color] of [
    [0.82, 1, "#fff9d6"],
    [0.55, 0.84, "#ff337c"],
    [0, 0.26, "#ff337c"],
  ] as const) {
    const circle = new T.Mesh(
      new T.RingGeometry(inner, outer, 40),
      new T.MeshBasicMaterial({ color }),
    );
    circle.rotation.x = -pi / 2;
    marker.add(circle);
  }
  scene.add(marker);
  function cancelRoute() {
    route = undefined;
    marker.visible = false;
  }
  const onLoss = () => {
    active = false;
    events.loss();
  };
  canvas.addEventListener("webglcontextlost", onLoss);
  function resize() {
    const w = canvas.clientWidth || 1,
      h = canvas.clientHeight || 1;
    const ratio =
      Math.min(devicePixelRatio, 1.65, Math.sqrt(1620000 / (w * h))) *
      resolution;
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
    camera.aspect = w / h;
    dirty = true;
  }
  function HUD() {
    events.status({ ...car, place: near(car.x, car.z), guiding: !!route });
  }
  function stop() {
    cancelRoute();
    keys.clear();
    car.speed = 0;
    car.steer = 0;
    dirty = true;
  }
  function reset(id?: Place) {
    stop();
    parked = id;
    if (id) {
      const s = byId(id);
      car.x = s.park[0];
      car.z = s.park[1];
      car.angle = Math.atan2(car.x - s.x, car.z - s.z);
    } else Object.assign(car, spawn);
    look = 0;
    angle = car.angle;
    pose = id ? 0 : -0.43;
    HUD();
  }
  function paint(gold: boolean) {
    model.pink.color.set(gold ? "#ffad23" : "#ff62ad");
    model.blush.color.set(gold ? "#ffdf63" : "#ff9bbd");
    dirty = true;
  }
  function placeCamera() {
    const aspect = camera.aspect;
    if (mode === "pool") {
      const center = byId("pool");
      camera.position.set(center.x, 11.51, center.z + 10.6);
      camera.lookAt(center.x, 0.21, center.z - 0.75);
      camera.fov = Math.max(54, (2 * Math.atan(0.563 / aspect) * 180) / pi);
    } else {
      const high = view === 1,
        close = view === 2;
      const narrow = Math.min(1, Math.max(0, (1.3 - aspect) / 0.84));
      const yaw = angle + look;
      let behind = high ? 18.41 : close ? 6.51 : 8.49;
      let elevation = high ? 21.09 : close ? 3.59 : 4.44;
      let pitch = high ? 0.686 : close ? 0.178 : 0.215;
      behind += narrow * (high ? 3 : 3.4);
      elevation += narrow * (high ? 3 : 1.98);
      pitch += narrow * 0.049;
      const offsetX = Math.sin(yaw),
        offsetZ = Math.cos(yaw);
      // Lift the camera above the car if the regular chase view intersects a shop.
      let wall = 0;
      for (const stop of stops) {
        if (stop.id === "pool") continue;
        const c = Math.cos(stop.yaw),
          s = Math.sin(stop.yaw);
        for (let i = 1; i <= Math.min(behind, 12); i += 1) {
          const x = car.x + i * offsetX - stop.x,
            z = car.z + i * offsetZ - stop.z;
          if (Math.abs(x * c - z * s) < 6.67 && Math.abs(x * s + z * c) < 5.3) {
            wall = Math.max(
              wall,
              Math.min(1, ((behind - i + 1.1) / behind) * 1.32),
            );
            break;
          }
        }
      }
      if (wall > 0) {
        elevation += 9 * wall;
        behind *= 1 - wall * 0.88;
        pitch = Math.atan2(elevation - 1.28, behind) - 0.105;
      }
      camera.position.set(
        car.x + behind * offsetX,
        elevation,
        car.z + behind * offsetZ,
      );
      camera.rotation.set(-pitch, yaw, 0, "YXZ");
      camera.fov = (high ? 46 : close ? 59 : 57) + narrow * (high ? 22 : 19);
    }
    camera.updateProjectionMatrix();
    clouds.position.copy(camera.position);
  }
  // Follow the car into Joey’s storefront, then continue forward inside.
  function inside(now: number, dt: number) {
    if (!room) return;
    const elapsed = (now - arrived) / 1000;
    const ease = (p: number) => T.MathUtils.smoothstep(p, 0, 1);
    if (!reduced.matches && elapsed < 0.64) {
      const house = byId("joey");
      const eye = new T.Vector3(Math.sin(house.yaw), 0, Math.cos(house.yaw));
      const end = eye
        .clone()
        .multiplyScalar(5.74)
        .add(new T.Vector3(house.x, 1.95, house.z));
      model.root.position.set(car.x, 0, car.z);
      model.root.rotation.y = car.angle;
      const start = new T.Vector3(
        car.x + Math.sin(car.angle) * 8.5,
        5.29,
        car.z + Math.cos(car.angle) * 8.5,
      );
      camera.position.lerpVectors(start, end, ease(elapsed / 0.74));
      camera.lookAt(house.x + eye.x * 4.88, 1.86, house.z + eye.z * 4.88);
      camera.fov = 58;
      camera.updateProjectionMatrix();
      clouds.position.copy(camera.position);
      renderer.render(scene, camera);
      return;
    }
    // Freeze just this light's map after the first pass. The town keeps its own.
    if (!roomShadow) {
      renderer.shadowMap.needsUpdate = true;
      roomShadow = true;
    }
    settled = reduced.matches || elapsed >= 1.4;
    room.render(
      renderer,
      camera.aspect,
      dt,
      reduced.matches,
      reduced.matches ? 1 : ease((elapsed - 0.64) / 0.75),
    );
  }
  function render(now: number) {
    if (!active) return;
    frame = requestAnimationFrame(render);
    if (document.hidden || (!dirty && mode === "pause")) {
      last = now;
      return;
    }
    if (mode === "room" && holiday && roof) {
      const elapsed = now - last;
      if (!dirty && (reduced.matches || elapsed < (holiday.spinning ? 15 : 63)))
        return;
      roof.render(
        renderer,
        camera.aspect,
        now,
        Math.min(elapsed / 1000, 0.1),
        reduced.matches,
        holiday,
      );
      dirty = false;
      last = now;
      return;
    }
    if (mode === "room" && !dirty && !room?.moving && settled) {
      if (!room?.night || reduced.matches || now - last < 65) return;
    }
    const moving =
      mode === "room" ||
      !!route ||
      keys.size ||
      Math.abs(car.speed) > 0.01 ||
      Math.abs(angle - car.angle) > 0.001 ||
      mode === "pool";
    const delta = last ? now - last : 16;
    if (!dirty && !moving && (reduced.matches || delta < 65)) return;
    if (!dirty && moving && delta < 14) return;
    if (
      mode !== "room" &&
      moving &&
      delta > 60 &&
      delta < 700 &&
      resolution > 0.61
    ) {
      if (++slow > 9) {
        resolution *= 0.77;
        slow = 0;
        resize();
      }
    }
    last = now;
    dirty = false;
    const dt = Math.min(0.15, delta * 0.001);
    if (mode === "room") {
      inside(now, dt);
      return;
    }
    if (!reduced.matches) clock += dt;
    if (clouds.moonlight.value !== targetLight) {
      const step = reduced.matches ? 1 : dt * 0.8;
      const t = T.MathUtils.clamp(
        clouds.moonlight.value + (targetLight ? step : -step),
        0,
        1,
      );
      clouds.moonlight.value = t;
      for (const { color, day, night } of palette)
        color.lerpColors(day, night, t);
      fill.intensity = 2.15 - 0.72 * t;
      sun.intensity = 2.13 - 0.95 * t;
    }
    if (mode === "drive") {
      let distance = 0;
      if (keys.size) cancelRoute();
      if (route) marker.scale.setScalar(1 + 0.12 * Math.sin(clock * 5));
      for (let left = dt; left > 0; left -= 1 / 90) {
        const step = Math.min(left, 1 / 90);
        distance += route ? follow(car, route, step) : move(car, keys, step);
        const zone = entrance(car);
        // Closing a venue leaves us in its driveway. Only rearm after leaving.
        if (parked && near(car.x, car.z) !== parked) parked = undefined;
        if (route) {
          if (route.steps.length) continue;
          const id = route.id;
          cancelRoute();
          if (id) events.visit(id);
          HUD();
          break;
        }
        if (zone && !parked && Math.abs(car.speed) > 0.01) {
          events.visit(zone);
          break;
        }
      }
      if (moving) {
        look *= Math.exp(-dt * 6);
        pose *= Math.exp(-dt * 6);
      }
      angle += (car.angle - angle) * (1 - Math.exp(-dt * 7.5));
      waveToCar(car, clock);
      model.body.rotation.z = car.steer * car.speed * 0.0032;
      model.wheels.forEach(
        (w, i) => (w.rotation.z += ((i < 2 ? 1 : -1) * distance) / 0.559),
      );
      model.pivots.forEach(
        (w, i) => (w.rotation.y = ((i ? 1 : -1) * pi) / 2 + car.steer * 0.46),
      );
      model.aerial.rotation.z =
        0.115 * Math.sin(clock * 4.2) + car.steer * 0.17;
      model.lamps.color.set(keys.has("brake") ? "#fff392" : "#ff245e");
      if (now - lastHud > 50 || !moving) {
        HUD();
        lastHud = now;
      }
    }
    model.root.position.set(car.x, 0, car.z);
    model.root.rotation.y = car.angle + pose;
    pin.rotation.y = clock * 1.1;
    spinner.rotation.z = 0.35 - clock * 1.32;
    wheel.rotation.z = clock * 0.126;
    cabins.forEach((g) => (g.rotation.z = -wheel.rotation.z));
    pickups.forEach((o, i) => {
      if (
        mode === "drive" &&
        !saved.has(i) &&
        Math.hypot(o.position.x - car.x, o.position.z - car.z) < 2.15
      ) {
        saved.add(i);
        events.pick(i);
      }
      o.visible = !saved.has(i);
      o.children
        .slice(0, 4)
        .forEach(
          (m) =>
            (m.position.y =
              (m.userData.base ??= m.position.y) +
              0.136 * Math.sin(clock * 2 + i)),
        );
      o.rotation.y = 0.51 * Math.sin(clock + i);
    });
    for (let i = 0; i < 2; i++)
      racers[i] +=
        (progress[i] - racers[i]) *
        (reduced.matches || progress[i] === 0 ? 1 : 1 - Math.exp(-dt * 16));
    pool.update(clock, racers);
    galleries.update(clock, car.x, car.z);
    placeCamera();
    renderer.render(scene, camera);
  }
  let drag:
    | { id: number; x: number; y: number; start: number; moved: boolean }
    | undefined;
  function down(e: PointerEvent) {
    if (mode !== "drive" || e.button !== 0 || !e.isPrimary) return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: look,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
  }
  function destination(e: PointerEvent) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        1 - ((e.clientY - b.top) / b.height) * 2,
      ),
      camera,
    );
    const hit = ray.intersectObjects(hits, false)[0];
    // Hearts float above the road, so a tap on one should stop at its base.
    for (const heart of pickups) {
      if (
        heart.visible &&
        ray.ray.distanceToPoint(heart.position) < 0.86 &&
        (!hit || ray.ray.origin.distanceTo(heart.position) < hit.distance)
      ) {
        return routeTo(car, heart.position);
      }
    }
    if (hit) return routeTo(car, hit.point, hit.object.userData.stop);
    const { origin, direction } = ray.ray;
    const t = direction.y < 0 ? Math.min(90, -origin.y / direction.y) : 90;
    return routeTo(car, ray.ray.at(t, new T.Vector3()));
  }
  function pointer(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 8)
      drag.moved = true;
    if (!drag.moved) return;
    look = drag.start - (e.clientX - drag.x) * 0.008;
    canvas.style.cursor = "grabbing";
    dirty = true;
  }
  function up(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const tap =
      !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8;
    cancel(e);
    if (!tap || mode !== "drive" || keys.size) return;
    const next = destination(e);
    if (!next.steps.length) return;
    route = next;
    marker.position.set(route.end.x, 0.26, route.end.z);
    marker.visible = true;
    dirty = true;
    HUD();
  }
  function cancel(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return;
    drag = undefined;
    canvas.style.cursor = "";
  }
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", pointer);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("lostpointercapture", cancel);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  HUD();
  render(performance.now());
  return {
    keys,
    reset,
    stop,
    paint,
    moonlight(on: boolean) {
      targetLight = Number(on);
      dirty = true;
    },
    wings(equipped: boolean) {
      model.wings.visible = equipped;
      dirty = true;
    },
    lights(night: boolean) {
      room?.setNight(night);
      dirty = true;
    },
    rooftop(state: RooftopState | null) {
      if (state) roof ??= makeRooftop();
      holiday = state;
      dirty = true;
    },
    wave() {
      room?.wave();
      dirty = true;
    },
    roomMarkers(els: HTMLButtonElement[]) {
      room?.markers(els);
      dirty = true;
    },
    panRoom(side: number) {
      room?.turn(side);
      dirty = true;
    },
    roomTarget(x: number, y: number) {
      return room?.pick(x, y);
    },
    camera(n: number) {
      view = n;
      look = 0;
      dirty = true;
    },
    race(a: number, b: number) {
      progress = [a, b];
      dirty = true;
    },
    mode(next: typeof mode) {
      if (next === "room") {
        room ??= makeBedroom();
        room.reset();
        settled = false;
        arrived = performance.now();
      }
      mode = next;
      stop();
      last = 0;
      drag = undefined;
      canvas.style.cursor = "";
    },
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLoss);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", pointer);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("lostpointercapture", cancel);
      const disposed = new Set<T.Material>();
      if (roof?.scene.background instanceof T.Texture)
        roof.scene.background.dispose();
      for (const environment of [scene, room?.scene, roof?.scene])
        environment?.traverse((m) => {
          if (!(m instanceof T.Mesh)) return;
          if (m instanceof T.InstancedMesh) m.dispose();
          m.geometry.dispose();
          if (disposed.has(m.material)) return;
          disposed.add(m.material);
          m.material.map?.dispose();
          m.material.uniforms?.sky?.value?.dispose();
          m.material.dispose();
        });
      room?.light.shadow.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
