import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export { T };
export const pi = Math.PI;
type Paint = string | T.Material;
export const group = (p: T.Object3D, x = 0, y = 0, z = 0, ry = 0) => {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  g.rotation.y = ry;
  return g;
};
export function texture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function panel(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  mat: Paint,
) {
  const m = mesh(g, new T.PlaneGeometry(w, h), mat, x, y, z);
  m.castShadow = false;
  return m;
}
export function ink(color: string) {
  return new T.MeshBasicMaterial({ color });
}
export function glossy(color: string, shine = 55, specular = "#ffcfb4") {
  return new T.MeshPhongMaterial({ color, shininess: shine, specular });
}
export function mesh(
  p: T.Object3D,
  geo: T.BufferGeometry,
  paint: Paint,
  x = 0,
  y = 0,
  z = 0,
) {
  const mat =
    typeof paint === "string"
      ? new T.MeshLambertMaterial({ color: paint })
      : paint;
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = !mat.transparent;
  m.receiveShadow = true;
  p.add(m);
  return m;
}
export function box(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  paint: Paint,
  r = 0,
) {
  const geo = r
    ? new RoundedBoxGeometry(w, h, d, 2, r)
    : new T.BoxGeometry(w, h, d);
  return mesh(g, geo, paint, x, y, z);
}
export function ball(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  mat: Paint,
  n = 12,
) {
  const m = mesh(
    g,
    new T.SphereGeometry(1, n, Math.ceil(n * 0.68)),
    mat,
    x,
    y,
    z,
  );
  m.scale.set(rx, ry, rz);
  return m;
}
export function cylinder(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  mat: Paint,
  n = 14,
  b = r,
) {
  return mesh(g, new T.CylinderGeometry(r, b, h, n), mat, x, y, z);
}
export function tube(
  g: T.Object3D,
  points: number[][],
  r: number,
  mat: Paint,
  n = 8,
) {
  const curve = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  return mesh(g, new T.TubeGeometry(curve, points.length * 4, r, n), mat);
}
export function ring(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  r: number,
  thick: number,
  mat: Paint,
) {
  return mesh(g, new T.TorusGeometry(r, thick, 10, 44), mat, x, y, z);
}
export function heart(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  size: number,
  mat: Paint,
) {
  const s = new T.Shape();
  s.moveTo(0, -0.45);
  s.bezierCurveTo(-0.85, 0.1, -0.35, 0.69, 0, 0.29);
  s.bezierCurveTo(0.35, 0.69, 0.85, 0.1, 0, -0.45);
  const m = mesh(
    g,
    new T.ExtrudeGeometry(s, {
      depth: 0.105,
      bevelEnabled: true,
      bevelSize: 0.049,
      bevelThickness: 0.051,
      bevelSegments: 3,
      curveSegments: 14,
    }),
    mat,
    x,
    y,
    z,
  );
  m.scale.setScalar(size);
  return m;
}
export function decal(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  map: T.Texture,
) {
  return panel(
    g,
    x,
    y,
    z,
    w,
    h,
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
}
export function sign(
  g: T.Object3D,
  label: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  color: string,
  stroke: string,
  script = false,
) {
  const map = texture(1024, 384, (c, W, H) => {
    c.font = "260px " + (script ? "JilScript" : "Lilita") + ", sans-serif";
    const {
      width,
      actualBoundingBoxAscent: a,
      actualBoundingBoxDescent: d,
    } = c.measureText(label);
    c.translate(W / 2, H / 2);
    c.scale(W / (width + 55), H / (a + d + 53));
    c.textAlign = "center";
    c.lineJoin = "round";
    c.strokeStyle = stroke;
    c.lineWidth = 29;
    c.strokeText(label, 0, (a - d) * 0.5 + 8);
    c.fillStyle = color;
    c.fillText(label, 0, (a - d) * 0.5);
  });
  return decal(g, x, y, z, w, h, map);
}
export function shade() {
  return new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: texture(128, 128, (c) => {
      const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "#301243a0");
      grad.addColorStop(0.56, "#35133c74");
      grad.addColorStop(0.82, "#41154235");
      grad.addColorStop(1, "#4b185300");
      c.fillStyle = grad;
      c.fillRect(0, 0, 128, 128);
    }),
  });
}
export function random(seed = 100) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// Flatten the town's painted static geometry into a handful of draws.
export function batch(parent: T.Group) {
  parent.updateWorldMatrix(true, true);
  const inv = parent.matrixWorld.clone().invert();
  const sets = new Map<
    string,
    T.Mesh<T.BufferGeometry, T.MeshLambertMaterial | T.MeshBasicMaterial>[]
  >();
  parent.traverse((obj) => {
    if (
      !(obj instanceof T.Mesh) ||
      !(
        obj.material instanceof T.MeshLambertMaterial ||
        obj.material instanceof T.MeshBasicMaterial
      ) ||
      !obj.material.visible ||
      obj.material.map ||
      obj.material.transparent
    )
      return;
    const key = obj.material.type + String(obj.castShadow) + obj.material.side;
    if (!sets.has(key)) sets.set(key, []);
    sets.get(key)!.push(obj);
  });
  for (const list of sets.values()) {
    const pos: number[] = [],
      norm: number[] = [],
      color: number[] = [],
      ix: number[] = [];
    for (const obj of list) {
      const geo = obj.geometry.applyMatrix4(
        inv.clone().multiply(obj.matrixWorld),
      );
      const offset = pos.length / 3,
        { r, g, b } = obj.material.color;
      const p = geo.attributes.position,
        n = geo.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i), p.getY(i), p.getZ(i));
        norm.push(n.getX(i), n.getY(i), n.getZ(i));
        color.push(r, g, b);
      }
      if (geo.index) for (const j of geo.index.array) ix.push(j + offset);
      else for (let i = 0; i < p.count; i++) ix.push(i + offset);
      obj.removeFromParent();
      geo.dispose();
      obj.material.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(color, 3));
    geo.setIndex(ix);
    const Material =
      list[0].material instanceof T.MeshLambertMaterial
        ? T.MeshLambertMaterial
        : T.MeshBasicMaterial;
    const m = mesh(
      parent,
      geo,
      new Material({ vertexColors: true, side: list[0].material.side }),
    );
    m.castShadow = list[0].castShadow;
  }
}
