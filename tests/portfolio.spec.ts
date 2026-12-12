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
});

test("JIL gallery responds to motion preferences, dragging, keyboard and sound controls", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./portfolio/studio/");
  await expect(
    page.getByRole("heading", { name: "Joey", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /JIL · Joes in Love/ }),
  ).toBeVisible();
  const canvas = page.locator(".exhibit.live canvas");
  await expect(canvas).toBeVisible({ timeout: 20000 });
  await expect(page.getByLabel("Play motion")).toBeVisible();
  // Read a low resolution thumbnail to check that the actual WebGL frame changes.
  const image = () =>
    canvas.evaluate((el: HTMLCanvasElement) => {
      const thumb = document.createElement("canvas");
      thumb.width = thumb.height = 40;
      thumb.getContext("2d")!.drawImage(el, 0, 0, 40, 40);
      return thumb.toDataURL();
    });
  await expect.poll(async () => (await image()).length).toBeGreaterThan(1200);
  const initial = await image();
  await canvas.press("ArrowRight");
  await expect.poll(image).not.toEqual(initial);
  const turned = await image();
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width / 2 + 110,
    box.y + box.height / 2 + 58,
    { steps: 4 },
  );
  await page.mouse.up();
  await expect.poll(image).not.toEqual(turned);
  const dragged = await image();
  await page.getByLabel("Next sculpture").click();
  await expect(page.getByText(/Phase shift · 2 of 3/)).toBeAttached();
  await expect.poll(image).not.toEqual(dragged);
  const second = await image();
  await page.getByLabel("Next sculpture").click();
  await expect(page.getByText(/Bloom · 3 of 3/)).toBeAttached();
  await expect.poll(image).not.toEqual(second);
  await page.getByLabel("Next sculpture").click();
  await expect.poll(image).toEqual(initial);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(async () => (await image()).length).toBeGreaterThan(1200);
  await page.getByLabel("Play motion").click();
  const running = await image();
  await expect.poll(image).not.toEqual(running);
  await page.getByLabel("Pause motion").click();
  await page.getByRole("button", { name: "Sound off" }).click();
  await page.getByRole("button", { name: "Sound on" }).click();
  expect(errors).toEqual([]);
});
test("mobile portfolio keeps the artwork and both projects available without WebGL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (kind: string, ...args: unknown[]) {
        if (kind === "webgl2") return null;
        return Reflect.apply(original, this, [kind, ...args]);
      },
    });
  });
  await page.goto("./portfolio/studio/");
  const poster = page.locator(".exhibit.static img");
  for (const index of [0, 2, 1]) {
    if (index !== 0) await page.getByLabel("Previous sculpture").click();
    await expect(poster).toHaveAttribute(
      "src",
      new RegExp("form" + index + "\\.webp$"),
    );
    await expect
      .poll(() => poster.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(500);
  }
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.getByText(/JIL stands for Joes in Love/)).toBeInViewport();
  await page.getByRole("link", { name: "Back to top" }).click();
  await page.getByText("View my work").click();
  await page.getByRole("button", { name: /Interactive education/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Launch Axiom")).toHaveAttribute(
    "href",
    new URL(page.url()).pathname.replace(/portfolio\/studio\/?$/, ""),
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Pokémon Battle/ }).click();
  await expect(
    dialog.getByText("Switching has the higher value."),
  ).toBeVisible();
  await dialog.getByRole("slider").press("Home");
  await expect(
    dialog.getByText("Attacking has the higher value."),
  ).toBeVisible();
  await expect(dialog.getByLabel("Close project")).toBeInViewport();
  await dialog.getByLabel("Close project").click();
  await page.getByText("Get in touch").click();
  await expect(page.getByText("Find me on GitHub")).toHaveAttribute(
    "href",
    "https://github.com/joeysproblem-ctrl",
  );
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(375);
});
