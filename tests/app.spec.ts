import { test, expect } from "@playwright/test";
test("home, learning, review and persistence", async ({ page: p }) => {
  await p.goto("./");
  await p.getByText("Start lesson", { exact: true }).click();
  await expect(p.getByRole("heading", { name: "Vectors" })).toBeVisible();
  await p.getByPlaceholder("Number or fraction").first().fill("10");
  await p.getByText("Check answer").first().click();
  await expect(p.getByText(/Correct ·/)).toBeVisible();
  await p.getByText("Add to flashcards").click();
  await p.getByText("Complete lesson").click();
  await p.reload();
  await expect(p.getByText("Lesson complete ✓")).toBeVisible();
  await p.getByText("Review flashcards").click();
  await p.getByText("Reveal answer").click();
  await p.getByText("Good · 2d").click();
  await expect(p.getByText("All caught up")).toBeVisible();
  await p.goto("./progress");
  await expect(p.getByText(/Linear Algebra · 9%/)).toBeVisible();
});
test("python verifies a solution and stops a loop", async ({ page: p }) => {
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto("./projects");
  const editor = p.locator(".monaco-editor").first();
  await expect(editor).toBeVisible({ timeout: 20000 });
  await editor.click();
  async function replace(code: string) {
    await p.keyboard.press("Control+a");
    await p.context().grantPermissions(["clipboard-write", "clipboard-read"]);
    await p.evaluate((text) => navigator.clipboard.writeText(text), code);
    await p.keyboard.press("Control+v");
  }
  await replace(
    "def fit(x,y):\n    if len(set(x))==1: raise ValueError()\n    m=(y[2]-y[0])/2\n    return m,sum(y)/3-m",
  );
  await p.getByText("Run tests").click();
  await expect(p.getByRole("status")).toContainText("All tests passed", {
    timeout: 20000,
  });
  await editor.click();
  await replace("while True: pass");
  await p.getByText("Run Python").click();
  await p.getByText("Stop", { exact: true }).click();
  await expect(p.getByRole("status")).toContainText("Stopped");
});
test("all labs and interactive controls", async ({ page: p }) => {
  await p.goto("./laboratory");
  for (let i = 1; i <= 8; i++) {
    await p.getByText("Experiment 0" + i).click();
    await expect(p.getByText("Reset experiment")).toBeVisible();
    await p.locator("[type=range]").first().press("ArrowRight");
    if (i >= 7)
      await p.getByRole("button", { name: "Step", exact: true }).click();
    await p.getByText("All experiments").click();
  }
});
test("mobile routes fit and notebook persists", async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 812 });
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const route of [
    "",
    "learn",
    "learn/6",
    "learn/6/1",
    "practice",
    "knowledge-map",
    "settings",
    "progress",
    "research",
    "assessments",
    "daily-training",
    "search",
    "laboratory/gridworld",
    "laboratory/matrix",
    "notebook",
  ]) {
    await p.goto("./" + route);
    await p.locator("h1").first().waitFor();
    expect
      .soft(await p.evaluate(() => document.body.scrollWidth), route)
      .toBeLessThanOrEqual(375);
  }
  await p.getByPlaceholder("Note title").fill("Cosines");
  await p.locator("textarea").fill("Try $x^2$");
  await p.getByText("Save note").click();
  await p.reload();
  await p.getByText("Cosines").click();
  await expect(p.locator(".katex")).toBeVisible();
  expect(errors).toEqual([]);
});
test("map zoom, practice, search and placement", async ({ page: p }) => {
  await p.goto("./knowledge-map");
  await p.getByLabel("Zoom in").click();
  await expect(p.getByText("120%", { exact: false }).first()).toBeVisible();
  await p.getByText("List view").click();
  await p
    .getByRole("link", { name: /Practice/ })
    .first()
    .click();
  await p.getByText("Intermediate", { exact: true }).click();
  await p.getByLabel("Polynomial").fill("6*(3x+1)");
  await p.getByText("Check response").click();
  await expect(p.getByText("Correct", { exact: true })).toBeVisible();
  await p.keyboard.press("Control+k");
  await p.getByRole("textbox", { name: "Search" }).fill("bellman");
  await p.getByText("Bellman equations", { exact: true }).click();
  await expect(
    p.getByRole("heading", { name: "Bellman equations" }),
  ).toBeVisible();
  await p.goto("./assessments");
  await p.getByText("Test this topic").click();
  await expect(p.getByText("Activity 1 / 2")).toBeVisible();
});
test("profile export and restore", async ({ page: p }) => {
  await p.goto("./settings");
  await p.getByLabel("First name").fill("Mira");
  await p.getByText("Save changes").click();
  const download = p.waitForEvent("download");
  await p.getByText("Export progress").click();
  const file = await (await download).path();
  await p.getByLabel("First name").fill("River");
  await p.getByText("Save changes").click();
  await p.locator("input[type=file]").setInputFiles(file);
  await p.getByText("Replace current data with this backup").click();
  await p.goto("./");
  await expect(p.locator("h1")).toContainText("Mira");
});
test("daily training opens all seven activities and reaches recall", async ({
  page: p,
}) => {
  await p.goto("./daily-training");
  await p.getByText("30 min").click();
  await p.getByRole("checkbox").check();
  await p.getByText("Start session").click();
  for (let i = 1; i <= 5; i++) {
    await expect(p.getByText("Activity " + i + " / 7")).toBeVisible();
    await p.getByLabel("Answer", { exact: true }).fill("-9999");
    await p.getByText("Check answer").click();
    await p.getByText("Show solution").click();
    await p.getByText("Continue", { exact: true }).click();
  }
  await p.getByText("Skip coding").click();
  await p.getByText("Show answer").click();
  await p.getByText("Recalled").click();
  await expect(p.getByText("Session complete")).toBeVisible();
});
