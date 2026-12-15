import { test, expect } from "@playwright/test";
import { existsSync } from "node:fs";
test.use({
  launchOptions: {
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  },
  reducedMotion: "reduce",
  viewport: { width: 880, height: 605 },
});
test("Driving, changing cameras, collecting hearts, entering the 3D pool and racing Alex", async ({
  page: p,
}) => {
  test.setTimeout(110000);
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("./portfolio/");
  await expect(p.locator("canvas.running")).toBeVisible({ timeout: 30000 });
  const light = p.getByRole("button", { name: "Town moonlight" });
  await expect(light).toHaveAttribute("aria-pressed", "false");
  await light.press("Enter");
  await expect(light).toHaveAttribute("aria-pressed", "true");
  await p.keyboard.press("c");
  await expect(
    p.getByRole("button", { name: "Change camera, Overhead" }),
  ).toBeVisible({ timeout: 12000 });
  await p.keyboard.press("r");
  await p.keyboard.down("w");
  try {
    await expect(p.locator(".heart-count")).not.toHaveAccessibleName(
      "Garage, 0 of 8 hearts",
      { timeout: 32000 },
    );
  } finally {
    await p.keyboard.up("w");
  }
  await p.keyboard.press("r");
  await p.keyboard.press("m");
  await p.getByRole("button", { name: /JIL Pool/ }).click();
  await expect(p.getByRole("heading", { name: /Joey vs. Alex/ })).toBeVisible();
  await p.getByText("Start race").click();
  await expect(
    p.getByRole("button", { name: "Stroke", exact: true }),
  ).toBeVisible({ timeout: 11000 });
  await p.evaluate(() => {
    const t = setInterval(() => {
      const b = document.querySelector<HTMLButtonElement>(
        ".race-actions button",
      );
      if (!b || b.textContent !== "Stroke") {
        clearInterval(t);
        return;
      }
      b.click();
    }, 475);
  });
  await expect(p.getByRole("button", { name: "Rematch" })).toBeVisible({
    timeout: 20500,
  });
  await expect(p.getByRole("status").last()).toContainText(
    /beat the boss|Alex wins/,
  );
  await p.getByLabel("Leave pool").click();
  await expect(light).toHaveAttribute("aria-pressed", "true");
  await light.click();
  await expect(light).toHaveAttribute("aria-pressed", "false");
  await expect(p.getByText("Enter JIL Pool")).toBeVisible({ timeout: 12000 });
  await p.keyboard.press("e");
  await expect(p.getByText("Start race")).toBeVisible();
  expect(errors).toEqual([]);
});
test("Mobile map, private logs, project demos and both arcade games also work without WebGL", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (kind: string, ...args: unknown[]) {
        if (kind === "webgl2") return null;
        return Reflect.apply(original, this, [kind, ...args]);
      },
    });
  });
  const jump = async (name: RegExp) => {
    if (await p.locator("dialog[open]").count())
      await p
        .locator("dialog[open]")
        .getByRole("button", { name: "Town map", exact: true })
        .click();
    else await p.getByRole("button", { name: "Town map", exact: true }).click();
    await p.getByRole("button", { name }).click();
  };
  await p.goto("./portfolio/");
  await expect(p.getByText("Explore by map")).toBeVisible({ timeout: 12000 });
  await expect(p.getByRole("button", { name: "Town moonlight" })).toHaveCount(
    0,
  );
  await jump(/JIL Gym/);
  await p.getByRole("button", { name: "Squat rack", exact: true }).click();
  await expect(
    p.getByText("485 lb × 1", { exact: true }).first(),
  ).toBeVisible();
  await expect(p.getByRole("heading", { name: "1,325 lb" })).toBeVisible();
  await p.getByText("Device log").click();
  await p.getByLabel("Exercise").fill("Press test");
  await p.getByText("Save set").click();
  await expect(p.getByRole("heading", { name: "Press test" })).toBeVisible();
  await p.reload();
  await p.getByText("Explore by map").click();
  await p.getByRole("button", { name: /JIL Gym/ }).click();
  await expect(p.getByText("Press test")).toHaveCount(0);
  await p.getByText("Device log").click();
  await p.getByLabel("Remove Press test").click();
  await p.getByText("Delete", { exact: true }).click();
  await expect(p.getByText("Press test")).toHaveCount(0);
  await jump(/The Arcade/);
  await expect(p.locator(".cabinet-list button")).toHaveCount(2);
  await p.getByText("Jawbreaker").click();
  await p.getByLabel("Bonk Mogbert").press("Space");
  await expect(p.getByText("100 aura")).toBeVisible();
  for (let i = 0; i < 11; i++) await p.getByLabel("Bonk the gold star").click();
  await expect(p.getByText("Gigachad")).toBeVisible();
  await expect(p.getByText("Best 3450")).toBeVisible();
  await p.getByText("Play again").click();
  await expect(p.getByText("0 / 12")).toBeVisible();
  await p.getByLabel("Choose another game").click();
  await p.getByText("Mog Shot").click();
  await p.getByText("Start game").click();
  for (let k = 0; k < 7; k++)
    await p.getByRole("button", { name: "Snap" }).click();
  await expect(p.getByText(/Final score/)).toBeVisible();
  await p.getByLabel("Choose another game").click();
  await p.getByText("Jawbreaker").click();
  await expect(p.getByText("Best 3450")).toBeVisible();
  await jump(/Axiom/);
  await expect(p.getByText("Launch Axiom")).toHaveAttribute(
    "href",
    new URL(p.url()).pathname.replace(/portfolio\/?$/, ""),
  );
  await jump(/Battle Lab/);
  await p.getByRole("slider").press("Home");
  await expect(p.getByText("Attacking has the higher value.")).toBeVisible();
  await jump(/Joey’s Place/);
  await p.getByRole("button", { name: "Contact", exact: true }).click();
  await expect(p.getByText("Find me on GitHub")).toHaveAttribute(
    "href",
    "https://github.com/joeysproblem-ctrl",
  );
  await p.getByText("Back to room").click();
  await jump(/JIL Pool/);
  await p.getByRole("button", { name: "Start race" }).click();
  await expect(
    p.getByRole("button", { name: "Stroke", exact: true }),
  ).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(p.getByText("Explore by map")).toBeVisible();
});

test.describe("Tap driving", () => {
  test.use({ hasTouch: true });
  test("Touch a heart or venue, stop a drive, and leave the venue without reopening it", async ({
    page: p,
  }) => {
    test.setTimeout(120000);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto("./portfolio/");
    await expect(p.locator("canvas.running")).toBeVisible({ timeout: 30000 });
    await p.touchscreen.tap(195, 399);
    await expect(p.locator(".heart-count")).toHaveAccessibleName(
      "Garage, 1 of 8 hearts",
      { timeout: 30000 },
    );
    const stop = p.getByRole("button", { name: "Stop car" });
    await expect(stop).toHaveCount(0, { timeout: 15000 });
    await p.touchscreen.tap(195, 250);
    await stop.tap({ timeout: 12000 });
    await expect(p.locator(".speed strong")).toHaveText("00", {
      timeout: 12000,
    });
    await p.keyboard.press("r");
    await expect(p.getByText("Sunset Boulevard")).toBeVisible({
      timeout: 12000,
    });
    await p.touchscreen.tap(362, 318);
    await expect(p.getByRole("heading", { name: "Arcade" })).toBeVisible({
      timeout: 32000,
    });
    await p.getByLabel("Close", { exact: true }).tap();
    await expect(p.getByText("Enter The Arcade")).toBeVisible({
      timeout: 12000,
    });
    await p.keyboard.down("w");
    try {
      await expect(p.locator(".speed strong")).not.toHaveText("00", {
        timeout: 12000,
      });
    } finally {
      await p.keyboard.up("w");
    }
    await expect(p.locator("dialog[open]")).toHaveCount(0);
  });
});
test("Click the road, then drive the last stretch manually for automatic entry", async ({
  page: p,
}) => {
  test.setTimeout(100000);
  await p.goto("./portfolio/");
  await expect(p.locator("canvas.running")).toBeVisible({ timeout: 30000 });
  await p.mouse.click(556, 322);
  await expect(p.getByRole("button", { name: "Stop car" })).toBeVisible({
    timeout: 15000,
  });
  await expect(p.getByText("Enter The Arcade")).toBeVisible({ timeout: 30000 });
  await p.keyboard.down("w");
  try {
    await expect(p.getByRole("heading", { name: "Arcade" })).toBeVisible({
      timeout: 25000,
    });
  } finally {
    await p.keyboard.up("w");
  }
});
