import { test, expect } from "@playwright/test";
test.use({ reducedMotion: "reduce" });
test("Escape returns focus after consecutive visits on a narrow display", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 760 });
  await p.goto("./portfolio/lab/");
  const dialog = p.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(
    0,
  );
  for (let i = 0; i < 6; i++) {
    const door = p.locator(".il-rooms button").nth(i);
    await door.click();
    await p.getByRole("button", { name: "Inspect", exact: true }).click();
    await p.keyboard.press("Escape");
    await expect(door).toBeFocused();
    await expect(dialog).toBeVisible();
  }
});
test("Train, pause, step, evaluate, compare, export and leave the laboratory", async ({
  page: p,
}) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const b = (name: string) => p.getByRole("button", { name, exact: true });
  await p.goto("./portfolio/lab/");
  await p.getByRole("button", { name: /Maze Runner/ }).click();
  await p.getByLabel("Speed").selectOption("0");
  await b("Train agent").click();
  await expect(p.locator(".il-monitor")).toContainText("STEP 1", {
    timeout: 15000,
  });
  await b("Pause").click();
  const step = () => p.locator(".il-monitor").textContent();
  await p.waitForTimeout(400);
  const old = await step();
  await b("Step").click();
  await expect.poll(step).not.toBe(old);
  await b("Cancel").click();
  await b("Setup").click();
  await p.getByLabel("Seed", { exact: true }).fill("43");
  await b("Apply setup").click();
  await expect(p.getByText(/Seed 43 ·/)).toBeVisible();
  await b("Files").click();
  await b("Save setup").click();
  await p.getByLabel("Speed").selectOption("3");
  await b("Train agent").click();
  await expect(p.getByText(/Evaluation · 20 runs/)).toBeVisible({
    timeout: 15000,
  });
  await expect(p.getByText(/Gradient Star earned!/)).toBeVisible();
  await b("First").click();
  await b("Arrows").click();
  await b("Inspect bot").click();
  await expect(p.getByText("Agent memory")).toBeVisible();
  await b("Compare").click();
  await b("Compare policies").click();
  await expect(p.getByText("Matched trials complete.")).toBeVisible({
    timeout: 35000,
  });
  await expect(p.getByText(/Shortest path · 3\/3/)).toBeVisible();
  await b("Files").click();
  const file = p.waitForEvent("download");
  await b("Export results + model").click();
  const download = await file;
  expect(download.suggestedFilename()).toBe("jil-chamber-1.json");
  await p.locator('input[type="file"]').setInputFiles(await download.path());
  await expect(p.getByText(/Checkpoint loaded/)).toBeVisible();
  await b("Evaluate").click();
  await expect(p.getByText("Evaluation · 20 runs")).toBeVisible();
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: /Maze Runner/ }).click();
  await expect(p.getByText(/Seed 43 ·/)).toBeVisible();
  await p.getByLabel("Leave laboratory").click();
  await p.getByRole("button", { name: /Garage, 0 of 8 hearts/ }).click();
  await expect(p.getByRole("heading", { name: /Gradient Star/ })).toBeVisible();
  expect(errors).toEqual([]);
});
test.describe("Phone access", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("Enter from town without WebGL and return with progress intact", async ({
    page: p,
  }) => {
    await p.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
        value: function (kind: string, ...args: unknown[]) {
          return kind === "webgl2"
            ? null
            : Reflect.apply(original, this, [kind, ...args]);
        },
      });
      localStorage.setItem("jil.sunset-hearts.v1", "[2,6]");
    });
    await p.goto("./portfolio/");
    await p.getByText("Explore by map").tap();
    await p.getByRole("button", { name: /JIL Intelligence Laboratory/ }).tap();
    await p.getByRole("button", { name: /Maze Runner/ }).tap();
    await p.getByRole("button", { name: "East", exact: true }).tap();
    await expect(p.locator(".il-monitor")).toContainText("STEP 1");
    expect(
      await p
        .locator("dialog.il")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThan(2);
    await p.getByRole("button", { name: "Train agent", exact: true }).tap();
    await p.getByLabel("Leave laboratory").tap();
    await expect(p.getByLabel("Garage, 2 of 8 hearts")).toBeVisible();
    await expect.poll(() => p.workers().length).toBe(0);
  });
});
