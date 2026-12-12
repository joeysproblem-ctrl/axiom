import { texture, pi, random } from "./art";

// An impossible second horizon. A moon, flooded stairs, and one door left open.
export function midnight() {
  return texture(1536, 1152, (c) => {
    c.scale(1.2, 1.2);
    const rand = random(9282);
    const sky = c.createLinearGradient(0, 0, 0, 784);
    ["#0e103c", "#2d276b", "#75469d", "#bd72ca", "#f69fbe", "#ffcfaf"].forEach(
      (k, i) => sky.addColorStop(i / 5, k),
    );
    c.fillStyle = sky;
    c.fillRect(0, 0, 1280, 960);
    function glow(x: number, y: number, r: number, color: string) {
      const fill = c.createRadialGradient(x, y, 1, x, y, r);
      fill.addColorStop(0, color);
      fill.addColorStop(1, color.slice(0, 7) + "00");
      c.fillStyle = fill;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function dot(x: number, y: number, r: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, 2 * pi);
      c.fill();
    }
    for (let i = 0; i < 58; i++)
      glow(
        rand() * 1280,
        rand() * 480,
        rand() * 160 + 78,
        i % 2 ? "#627de328" : "#ce68e126",
      );
    for (let i = 0; i < 1280; i++) {
      const x = rand() * 1280,
        y = rand() * 667;
      dot(
        x,
        y,
        0.35 + rand() * 1.85,
        ["#bdf9ffad", "#ffd9faac", "#fff5bbef"][i % 3],
      );
      if (i % 34 === 0) {
        glow(x, y, 18, "#fffbc385");
        c.fillStyle = "#fffbca";
        c.fillRect(x - 1, y - 9, 2, 18);
        c.fillRect(x - 5, y - 1, 10, 2);
      }
    }
    // A second paper bird, this one stitched into the sky.
    const bird = [
      [291, 171],
      [314, 146],
      [343, 181],
      [364, 95],
      [398, 168],
      [466, 128],
      [386, 206],
      [343, 181],
    ];
    c.beginPath();
    for (const [x, y] of bird) {
      c.lineTo(x, y);
      glow(x, y, 18, "#80eaff99");
    }
    c.strokeStyle = "#b6f5ffac";
    c.lineWidth = 2;
    c.stroke();
    for (const [x, y] of bird) dot(x, y, 4.6, "#fff9c9");
    const skyLight = c.createLinearGradient(195, 57, 675, 219);
    skyLight.addColorStop(0, "#fffdc700");
    skyLight.addColorStop(1, "#fffde9");
    c.strokeStyle = skyLight;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(195, 57);
    c.lineTo(675, 219);
    c.stroke();
    glow(675, 219, 23, "#9af9ff");
    dot(675, 219, 4, "#fffad6");
    glow(832, 291, 246, "#a0dcffb5");
    // A transparent crescent made by cutting two intersecting arcs.
    c.save();
    c.translate(835, 286);
    c.rotate(-0.36);
    c.fillStyle = "#fff7ce";
    c.beginPath();
    c.arc(0, 0, 102, 1.12, pi * 2 - 1.12);
    c.arc(88.88, 0, 102, pi + 1.12, pi - 1.12, true);
    c.fill();
    c.restore();
    function cloud(x: number, y: number, size: number, front: boolean) {
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      for (let i = 0; i < 21; i++) {
        const dx = (rand() - 0.5) * 620,
          dy = rand() * 37 - 29 * Math.cos(dx * 0.011),
          r = 51 + rand() * 66;
        const fill = c.createRadialGradient(
          dx,
          dy - r * 0.85,
          0,
          dx,
          dy - r * 0.56,
          r * 1.68,
        );
        fill.addColorStop(0, front ? "#ffc8de" : "#fcb0e4");
        fill.addColorStop(0.5, front ? "#d594e0" : "#af73bc");
        fill.addColorStop(1, front ? "#6860b1" : "#835397");
        c.fillStyle = fill;
        c.beginPath();
        c.ellipse(dx, dy, r, r * 0.76, 0, 0, 2 * pi);
        c.fill();
      }
      c.restore();
    }
    cloud(128, 502, 1.11, false);
    cloud(1116, 588, 1.19, false);
    cloud(264, 653, 0.98, true);
    cloud(1067, 687, 1, true);
    const sea = c.createLinearGradient(0, 714, 0, 960);
    sea.addColorStop(0, "#ffb5db");
    sea.addColorStop(0.28, "#9064cc");
    sea.addColorStop(1, "#282772");
    c.fillStyle = sea;
    c.fillRect(0, 714, 1280, 246);
    for (let i = 0; i < 700; i++) {
      const x = rand() * 1280,
        y = 714 + rand() * 246;
      c.fillStyle =
        Math.abs(x - 777) < rand() * 132 ? "#fff1b8bd" : "#ecc7ff57";
      c.fillRect(x, y, rand() * 99 + 1, rand() * 5 + 1);
    }
    glow(594, 433, 281, "#fff4c8dc");
    // The stairs recede in perspective and float clear of the water.
    for (let i = 23; i >= 0; i--) {
      const z = Math.pow(1.099, i),
        y = 513 + 46 * (z - 1),
        w = 99 * z * 0.64 + 37;
      const x = 596 + Math.sin(i * 0.271) * i * 3.17;
      c.fillStyle = "#8255b8";
      c.fillRect(x - w, y, w * 2, 2 + 4.5 * z);
      const riser = c.createLinearGradient(x - w, y, x + w, y);
      riser.addColorStop(0, "#f7abd8");
      riser.addColorStop(0.38, "#dda0ef");
      riser.addColorStop(1, "#9967c1");
      c.fillStyle = riser;
      c.fillRect(x - w, y, 2 * w, 2.8 * z);
      c.fillStyle = "#ffeed9";
      c.fillRect(x - w, y, 2 * w, 2.1 * z);
    }
    c.shadowBlur = 25;
    c.shadowColor = "#fff4c2";
    c.fillStyle = "#fffde4";
    c.fillRect(526, 302, 144, 210);
    c.shadowBlur = 0;
    c.fillStyle = "#9c629d";
    c.fillRect(515, 294, 12, 219);
    c.fillRect(671, 294, 9, 219);
    c.fillStyle = "#fff6dc";
    c.fillRect(512, 290, 170, 10);
    c.fillStyle = "#f094c4";
    c.beginPath();
    c.moveTo(525, 301);
    c.lineTo(571, 275);
    c.lineTo(571, 546);
    c.lineTo(525, 513);
    c.fill();
    c.strokeStyle = "#ffe7d3";
    c.lineWidth = 3;
    c.stroke();
    dot(562, 424, 6, "#fff8a9");
    glow(620, 476, 133, "#fffaccac");
    cloud(51, 922, 0.93, false);
    cloud(1251, 829, 0.73, true);
  });
}
