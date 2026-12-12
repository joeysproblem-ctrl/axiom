// A panoramic, hand-painted backdrop shared by the rooftop and its 2D view.
export function paintCloudCity(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  let seed = 99;
  const roll = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const tau = Math.PI * 2;
  const small = w / h < 0.85,
    u = Math.min(w, h);
  const night = c.createLinearGradient(0, 0, 0, h * 0.77);
  ["#0d1348", "#222274", "#5442af", "#975bd2", "#ed90c9", "#ffceb3"].forEach(
    (s, i) => night.addColorStop(i / 5, s),
  );
  c.fillStyle = night;
  c.fillRect(0, 0, w, h);
  const disc = (
    x: number,
    y: number,
    r: number,
    fill: string | CanvasGradient,
  ) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  const glow = (x: number, y: number, r: number, col: string) => {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, col);
    light.addColorStop(1, col.slice(0, 7) + "00");
    disc(x, y, r, light);
  };
  for (let i = 0; i < 38; i++)
    glow(
      w * roll(),
      h * 0.55 * roll(),
      u * 0.32,
      i % 2 ? "#5cb7ff0e" : "#ff8ad918",
    );
  const mx = w * (small ? 0.78 : 0.764),
    my = h * (small ? 0.245 : 0.251),
    mr = u * (small ? 0.107 : 0.094);
  for (let i = 0; i < (w * h) / 870; i++) {
    const x = w * roll(),
      y = h * 0.6 * roll(),
      r = ((roll() ** 3 * 1.6 + 0.35) * u) / 800;
    if (Math.hypot(x - mx, y - my) < mr) continue;
    disc(x, y, r, roll() > 0.5 ? "#ffefbadd" : "#c6f4ffcc");
    if (i % 25 === 1) {
      c.save();
      c.translate(x, y);
      c.rotate(roll() * 0.45);
      glow(0, 0, r * 12, "#bcdfff9f");
      c.fillStyle = "#fffbd9";
      c.beginPath();
      c.moveTo(0, -r * 6);
      c.quadraticCurveTo(0, 0, r * 4, 0);
      c.quadraticCurveTo(0, 0, 0, r * 6);
      c.quadraticCurveTo(0, 0, -r * 4, 0);
      c.quadraticCurveTo(0, 0, 0, -r * 6);
      c.fill();
      c.restore();
    }
  }
  // Slender moon and its orbit.
  glow(mx, my, mr * 3.45, "#ffcbac6b");
  glow(mx, my, mr * 1.9, "#ffe4af73");
  c.save();
  c.translate(mx, my);
  c.rotate(-0.43);
  c.lineWidth = u * 0.0015;
  for (const s of [1.22, 1.3]) {
    c.strokeStyle = "#ffcfdd65";
    c.beginPath();
    c.arc(0, 0, mr * s, 0, tau);
    c.stroke();
  }
  c.shadowColor = "#fff4bc";
  c.shadowBlur = mr * 0.22;
  c.fillStyle = "#fff1be";
  c.beginPath();
  c.arc(0, 0, mr, 1.16, tau - 1.16);
  c.arc(2 * mr * Math.cos(1.16), 0, mr, Math.PI + 1.16, Math.PI - 1.16, true);
  c.fill();
  disc(mr * 0.43, mr * 0.14, mr * 0.086, "#fff7ba");
  disc(mr * 1.25, -mr * 0.34, mr * 0.056, "#fff2b6");
  c.restore();

  // Luminous islands of cloud in three layers, each with a cooler underside.
  function cloud(x: number, y: number, size: number, tone: number) {
    c.save();
    c.translate(x, y);
    c.scale(size, size * 0.7);
    for (let i = 0; i < 19; i++) {
      const dx = (i - 9) * 0.23,
        dy = Math.abs(dx) * 0.27 + roll() * 0.32,
        r = roll() * 0.52 + 0.44;
      const f = c.createRadialGradient(
        dx - 0.11,
        dy - r * 1.04,
        0.03,
        dx,
        dy,
        r * 1.84,
      );
      const colors = [
        ["#ffd9db", "#ffabd5", "#b676cf", "#8967c8"],
        ["#ffc9dd", "#cf99e6", "#9562ce", "#5b51bb"],
        ["#e7caff", "#a897eb", "#6964be", "#424092"],
      ][tone];
      colors.forEach((s, j) => f.addColorStop([0, 0.27, 0.55, 1][j], s));
      disc(dx, dy, r, f);
    }
    c.restore();
  }
  for (let i = 0; i < 9; i++)
    cloud(
      (w * i) / 8,
      h * (0.52 + roll() * 0.082),
      u * (0.091 + roll() * 0.08),
      0,
    );
  // Only the tallest roofs break through the fog.
  for (let i = 0; i < 48; i++) {
    const x = roll() * w,
      y = h * (0.44 + roll() * 0.135),
      b = u * (0.013 + roll() * 0.026);
    c.fillStyle = "#5e55a5";
    c.fillRect(x, y, b, h * 0.2);
    c.fillStyle = "#8372c9";
    c.fillRect(x, y, b * 0.28, h * 0.2);
    c.fillStyle = "#d3a9df";
    c.fillRect(x - b * 0.04, y, b * 1.08, b * 0.09);
    if (i % 3 === 1) {
      c.fillStyle = "#5e55a5";
      c.fillRect(x + b * 0.47, y - b, b * 0.06, b);
      disc(x + b * 0.5, y - b, b * 0.084, "#ffe7ae");
    }
    c.fillStyle = "#ffd5ae";
    for (let k = 0; k < 20; k++)
      if (roll() > 0.38)
        c.fillRect(
          x + b * (0.11 + 0.293 * (k % 3)),
          y + b * (0.23 + Math.floor(k / 3) * 0.34),
          b * 0.13,
          b * 0.16,
        );
  }
  for (let i = 0; i < 7; i++)
    cloud((w * i) / 6, h * (0.56 + roll() * 0.06), u * 0.146, 1);
  // A cluster of impossible little houses floating on their own clouds.
  function island(x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.lineWidth = 0.055;
    c.fillStyle = "#8570d6";
    c.fillRect(-0.64, -1.57, 1.27, 1.58);
    c.fillStyle = "#574bad";
    c.fillRect(0.63, -1.57, 0.75, 1.58);
    c.fillStyle = "#ffaaaf";
    c.beginPath();
    c.moveTo(-0.88, -1.51);
    c.lineTo(0, -2.52);
    c.lineTo(0.88, -1.51);
    c.fill();
    c.fillStyle = "#fc64a7";
    c.beginPath();
    c.moveTo(0.88, -1.51);
    c.lineTo(0, -2.52);
    c.lineTo(0.79, -2.52);
    c.lineTo(1.61, -1.51);
    c.fill();
    c.fillStyle = "#ffeead";
    c.shadowBlur = r * 0.28;
    c.shadowColor = "#ffb848";
    c.fillRect(-0.23, -0.93, 0.46, 0.93);
    disc(0, -1.71, 0.17, "#fff2b1");
    c.fillRect(0.83, -1.19, 0.37, 0.53);
    c.restore();
    cloud(x + r * 0.33, y, r * 0.82, 1);
    glow(x, y - 0.38 * r, r * 1.2, "#ffdb855b");
  }
  island(w * (small ? 0.15 : 0.23), h * (small ? 0.32 : 0.365), u * 0.046);
  if (!small) island(w * 0.9, h * 0.43, u * 0.032);
  for (let i = 0; i < 10; i++)
    cloud((w * i) / 9, h * (0.63 + roll() * 0.06), u * 0.135, 2);
  // Loose strands of warm lights at the top corners.
  for (const dir of [-1, 1]) {
    c.save();
    if (dir === 1) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    const endX = Math.min(w * 0.4, u * 0.64);
    const cable = (x: number) =>
      h * ((small ? 0.16 : 0.124) - 0.155 * x + 0.035 * Math.sin(Math.PI * x));
    c.lineWidth = u * 0.004;
    c.strokeStyle = "#2a204f";
    c.beginPath();
    for (let i = 0; i <= 80; i++) c.lineTo((endX * i) / 80, cable(i / 80));
    c.stroke();
    const n = small ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const f = (i + 0.39) / n,
        x = endX * f,
        y = cable(f),
        r = u * (small ? 0.01 : 0.008);
      c.fillStyle = "#302359";
      c.fillRect(x - r * 0.51, y - r * 0.25, r, r * 1.74);
      glow(x, y + r * 1.92, r * 6.7, "#ffaf6377");
      disc(x, y + r * 1.92, r * 1.15, i % 2 ? "#ffdd93" : "#ffe8c5");
      disc(x, y + r * 1.72, r * 0.72, "#fffad9");
    }
    c.restore();
  }
}
