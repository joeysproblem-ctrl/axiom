import { test, expect, type Page } from "@playwright/test";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const menu = (p: Page, name: string) =>
  p.locator(".fit-menu").getByRole("button", { name, exact: true });
const log = (p: Page, name: string) =>
  p.locator(".fit-private").getByRole("button", { name, exact: true });

test("Equipment, accessible focus, lift units and live teaching model", async ({
  page: p,
}) => {
  await p.goto("./portfolio/gym/");
  const bench = p.locator('[data-spot="bench"]');
  await expect(bench).toBeVisible();
  await bench.press("Enter");
  await expect(p.locator(".fit-big")).toHaveText("335 lb × 1");
  await expect(p.getByRole("heading", { name: "1,325 lb" })).toBeVisible();
  await button(p, "Explore this lift").click();
  await p.getByLabel("Weight (lb)", { exact: true }).fill("225");
  await p.getByLabel("Repetitions", { exact: true }).fill("5");
  await expect(p.locator(".fit-big")).toHaveText("262.5 lb");
  await p.getByLabel("Formula").selectOption("Brzycki");
  await expect(p.locator(".fit-big")).toHaveText("253.1 lb");
  await button(p, "kg").click();
  await expect(p.locator(".fit-big")).toHaveText("114.8 kg");
  await button(p, "lb").click();
  await p.keyboard.press("Escape");
  await expect(bench).toBeFocused();
  await p.locator('[data-spot="science"]').click();
  await expect(p.getByText("Synthetic teaching data")).toBeVisible();
  const slope = p.locator(".fit-metrics strong").first();
  const original = await slope.textContent();
  await button(p, "Day 20 · 108").click();
  await expect(slope).not.toHaveText(original!);
  await button(p, "Show the math").click();
  await expect(p.getByText(/Least squares/)).toBeVisible();
  await expect(p.locator(".fit-matrix button")).toHaveCount(25);
  await button(p, "Use my journal").click();
  await expect(
    p.getByText(/Include at least three eligible dates/),
  ).toBeVisible();
  await expect(p.getByText("Synthetic teaching data")).toHaveCount(0);
  await menu(p, "Trophy case").click();
  await expect(p.locator("[data-earned=true]")).toHaveCount(5);
  await button(p, "My awards").click();
  await expect(p.locator("[data-earned=true]")).toHaveCount(0);
});

test("Validated import, private analytics, backup downloads and local persistence", async ({
  page: p,
}) => {
  const legacy = {
    date: "2025-01-01",
    id: "legacy",
    exercise: "Private balance",
    sets: 3,
    reps: 1,
    load: 200,
    unit: "lb",
    note: "test-only note",
  };
  await p.addInitScript((row) => {
    if (!localStorage.getItem("jil.private-lifts.1"))
      localStorage.setItem("jil.private-lifts.1", JSON.stringify([row]));
  }, legacy);
  await p.goto("./portfolio/gym/");
  await menu(p, "Joey’s wall").click();
  await expect(p.getByText("test-only note")).toHaveCount(0);
  await menu(p, "Device log").click();
  await expect(p.getByText("test-only note")).toBeVisible();
  const file = p.locator('.fit input[type="file"]');
  const importRows = async (rows: unknown[]) =>
    file.setInputFiles({
      name: "training.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(rows)),
    });
  await importRows([{ ...legacy, id: "corrupt", unit: "cm" }]);
  await expect(p.locator(".fit-paper").getByRole("alert")).toContainText(
    "Import rejected",
  );
  await expect(p.locator(".fit-entry")).toHaveCount(1);
  const valid = [4, 8, 12, 16, 20].map((day, i) => ({
    ...legacy,
    date: "2025-01-" + String(day).padStart(2, "0"),
    id: "day" + day,
    load: 202 + day + (i % 2),
  }));
  await importRows(valid);
  await button(p, "Add 5 entries").click();
  await expect(p.locator(".fit-entry")).toHaveCount(6);
  await importRows(valid);
  await expect(p.getByText("No new entries.")).toBeVisible();
  for (const ext of ["csv", "json"]) {
    const download = p.waitForEvent("download");
    await button(p, ext.toUpperCase()).click();
    expect((await download).suggestedFilename()).toBe(
      "jil-training-log." + ext,
    );
  }
  await log(p, "My trends").click();
  await expect(p.getByText("Weekly volume")).toBeVisible();
  await button(p, "Month").click();
  await expect(p.getByText("Monthly volume")).toBeVisible();
  await p.getByLabel("From", { exact: true }).fill("2025-01-16");
  await expect(p.locator(".fit-entry")).toHaveCount(2);
  await p.getByLabel("From", { exact: true }).fill("");
  await button(p, "Analyze this exercise").click();
  await expect(p.getByText("Exploratory forecast")).toBeVisible();
  await expect(p.getByText(/95% prediction interval/)).toBeVisible();
  await log(p, "My awards").click();
  await expect(p.locator("[data-earned=true]")).toHaveText(/The Statistician/);
  await menu(p, "Locker").click();
  await expect(button(p, "Wear in gym")).toHaveCount(0);
  await button(p, "Check private awards").click();
  await button(p, "Wear in gym").click();
  await expect(
    p.locator(".fit-awards section").filter({ hasText: "Regression team" }),
  ).toContainText("Wearing");
  await p.reload();
  await menu(p, "Device log").click();
  await expect(p.locator(".fit-entry")).toHaveCount(6);
});

test("A pending import cannot replace a newer workout from this browser or another tab", async ({
  page: p,
  context,
}) => {
  await p.goto("./portfolio/gym/");
  await menu(p, "Device log").click();
  const read = p.locator('.fit input[type="file"]');
  const row = {
    date: "2025-01-01",
    id: "backup-only",
    exercise: "Backup row",
    sets: 1,
    reps: 1,
    load: 10,
    unit: "kg",
    note: "",
  };
  const preview = async () => {
    await read.setInputFiles({
      name: "lifts.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify([row])),
    });
    await expect(button(p, "Add 1 entry")).toBeVisible();
  };
  await preview();
  await p.getByLabel("Exercise", { exact: true }).fill("First tab");
  await button(p, "Save set").click();
  await expect(button(p, "Add 1 entry")).toHaveCount(0);
  await preview();
  const other = await context.newPage();
  await other.goto("./portfolio/gym/");
  await menu(other, "Device log").click();
  await other.getByLabel("Exercise", { exact: true }).fill("Second tab");
  await button(other, "Save set").click();
  await expect(other.locator(".fit-entry")).toHaveCount(2);
  await button(p, "Add 1 entry").click();
  await expect(p.locator(".fit-paper").getByRole("alert")).toContainText(
    "Another tab changed your log",
  );
  await p.reload();
  await menu(p, "Device log").click();
  await expect(p.locator(".fit-entry h3")).toHaveText([
    "Second tab",
    "First tab",
  ]);
});

test.describe("phone", () => {
  test.use({
    viewport: { width: 375, height: 820 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  test("Touch fallback, real swim milestones, cardio and separation from the arcade", async ({
    page: p,
  }) => {
    await p.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
        value: function (type: string, ...args: unknown[]) {
          return type === "webgl2"
            ? null
            : Reflect.apply(original, this, [type, ...args]);
        },
      });
    });
    await p.goto("./portfolio/gym/");
    await expect(p.locator(".fit-room canvas")).toHaveCSS("opacity", "0");
    await p.locator('[data-spot="swim"]').tap();
    await expect(p.locator(".fit-ocean")).toContainText("1:59.32");
    await button(p, "Meters").tap();
    await expect(p.getByLabel("Distance (m)", { exact: true })).toHaveValue(
      "1609.344",
    );
    await button(p, "My private swim board").tap();
    await button(p, "Record swim").tap();
    const fill = async (name: string, value: string) =>
      p.locator('.fit-paper [name="' + name + '"]').fill(value);
    await fill("exercise", "Freestyle");
    await fill("distance", "1760");
    await fill("minutes", "34");
    await fill("continuous", "1760");
    await fill("rest", "10");
    await button(p, "Save swim").tap();
    await expect(p.locator(".fit-paper").getByRole("alert")).toContainText(
      "continuous swim",
    );
    await fill("rest", "0");
    await button(p, "Save swim").tap();
    await expect(p.locator(".fit-entry")).toHaveCount(1);
    await p
      .locator(".fit-paper")
      .getByRole("button", { name: "Cardio", exact: true })
      .tap();
    await fill("minutes", "30");
    await fill("exercise", "StairMaster");
    await fill("intensity", "Level 8");
    await fill("bpm", "124");
    await button(p, "Save cardio").tap();
    await log(p, "My swims").tap();
    await expect(p.getByText(/Sub-35 Club unlocked/)).toBeVisible();
    await log(p, "My cardio").tap();
    await expect(p.locator(".fit-entry")).toContainText("124 bpm");
    await log(p, "My awards").tap();
    await expect(p.locator("[data-earned=true]")).toHaveCount(2);
    await menu(p, "Defeat Alex").tap();
    await expect(
      p.getByText("No public swim time reported yet."),
    ).toBeVisible();
    await expect(p.getByText(/Game times never enter/)).toBeVisible();
    await expect(p.getByText("Freestyle")).toHaveCount(0);
    expect(
      await p
        .locator(".fit")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
  });
});
