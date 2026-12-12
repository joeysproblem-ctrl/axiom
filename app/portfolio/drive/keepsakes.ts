import { T, group, box, cylinder, heart, decal, texture, pi } from "./art";

const cream = "#fff3c9",
  mint = "#58c9be",
  coral = "#ff7397";

export function bedroomKeepsakes(room: T.Group) {
  // A ring-bound journal propped up against the planter.
  const book = group(room, -2.29, 1.98, -1.42, -0.18);
  book.rotation.x = -0.28;
  box(book, 0, 0, 0, 0.57, 0.73, 0.11, cream, 0.024);
  for (const side of [-1, 1])
    box(book, 0, 0, side * 0.067, 0.61, 0.76, 0.04, coral, 0.02);
  for (let i = 0; i < 5; i++)
    box(book, -0.28, -0.26 + i * 0.13, 0.06, 0.11, 0.035, 0.106, cream, 0.017);
  heart(book, 0.03, 0.06, 0.095, 0.32, "#ffde62");
  box(book, 0.14, -0.387, 0.02, 0.076, 0.167, 0.02, mint);
  // A sticky note sits on the monitor's lower corner.
  const memo = group(room, -3.25, 2.09, -1.19, 0.12);
  memo.rotation.z = -0.13;
  box(memo, 0, 0, 0, 0.36, 0.33, 0.012, "#ffe877");
  decal(
    memo,
    0,
    0,
    0.009,
    0.36,
    0.33,
    texture(128, 120, (c) => {
      c.font = "italic bold 33px serif";
      c.textAlign = "center";
      c.fillStyle = "#80395a";
      c.fillText("try", 64, 45);
      c.fillText("again!", 64, 84);
      c.fillRect(24, 94, 80, 4);
    }),
  );
  // Lucky knit, folded sleeves and a slip of paper peeking out of the pocket.
  const knit = group(room, 4.55, 1.59, 0.11, -0.21);
  knit.rotation.x = 0.12;
  box(knit, 0, 0, 0, 1.08, 0.28, 1.18, mint, 0.105);
  box(knit, 0, 0, 0.52, 1.06, 0.235, 0.19, cream, 0.058);
  for (let i = -5; i <= 5; i++)
    box(knit, i * 0.09, 0, 0.606, 0.027, 0.17, 0.03, "#ffd2a9", 0.01);
  cylinder(knit, 0, 0.135, -0.465, 0.236, 0.126, cream, 20).scale.z = 0.66;
  cylinder(knit, 0, 0.2, -0.465, 0.17, 0.021, "#308e93", 20).scale.z = 0.64;
  for (const side of [-1, 1]) {
    const arm = group(knit, side * 0.39, 0.119, -0.023, side * -0.35);
    box(arm, 0, 0, 0, 0.29, 0.192, 0.93, "#73dcd2", 0.09);
    box(arm, 0, 0, 0.406, 0.29, 0.19, 0.16, cream, 0.055);
  }
  box(knit, 0, 0.155, -0.031, 0.31, 0.03, 0.341, "#fff7e4", 0.01).rotation.y =
    -0.15;
  box(knit, 0, 0.18, 0.105, 0.35, 0.036, 0.29, "#49afa7", 0.016);
  heart(knit, 0, 0.21, 0.096, 0.227, coral).rotation.x = -pi / 2;
  // Books and a little silver '2' medallion on the prize shelf.
  for (let i = 0; i < 3; i++) {
    const x = 2.79 + i * 0.113;
    box(
      room,
      x,
      3.705 - i * 0.029,
      -2.568,
      0.106,
      0.46 - i * 0.058,
      0.32,
      [mint, coral, "#ad92eb"][i],
    );
    box(room, x, 3.571, -2.401, 0.1, 0.038, 0.014, cream);
  }
  decal(
    room,
    3.362,
    3.56,
    -2.367,
    0.41,
    0.134,
    texture(164, 54, (c) => {
      c.font = "38px Lilita";
      c.textAlign = "center";
      c.fillStyle = "#fff6da";
      c.fillText("★ 2nd ★", 82, 40);
    }),
  );
}
