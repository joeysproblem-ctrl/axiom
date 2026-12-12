import * as T from "three";
import { useEffect, useRef } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
export default function Surface({ x }: { x: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const div = ref.current!;
    if (!document.createElement("canvas").getContext("webgl2")) {
      div.textContent = "3D requires WebGL 2.";
      return;
    }
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true }),
      scene = new T.Scene(),
      camera = new T.PerspectiveCamera(48, 1, 0.01, 100);
    camera.position.set(6, 8, 9);
    renderer.setSize(280, 280);
    div.appendChild(renderer.domElement);
    const ctrl = new OrbitControls(camera, renderer.domElement);
    ctrl.target.set(0, 2, 0);
    ctrl.update();
    const plane = new T.PlaneGeometry(5, 5, 24, 24),
      p = plane.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, (p.getX(i) ** 2 + p.getY(i) ** 2) / 2);
    const mesh = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({ color: 0x7955bb, wireframe: true }),
    );
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);
    const dot = new T.Mesh(
      new T.SphereGeometry(0.19),
      new T.MeshBasicMaterial({ color: 0xf15476 }),
    );
    dot.position.set(x, (x * x) / 2, 0);
    scene.add(dot);
    const draw = () => renderer.render(scene, camera);
    draw();
    ctrl.addEventListener("change", draw);
    return () => {
      ctrl.dispose();
      mesh.material.dispose();
      dot.material.dispose();
      plane.dispose();
      dot.geometry.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [x]);
  return (
    <>
      <div ref={ref} />
      <small>Drag to rotate x² + y² at half vertical scale.</small>
    </>
  );
}
