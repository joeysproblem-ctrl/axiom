import { test, expect, type Page } from "@playwright/test";
const btn = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
test.use({ reducedMotion: "reduce" });
test("Play, pause, step, compare and scrub actual policy replays", async ({
  page: p,
}) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("./portfolio/cartwheel/");
  await expect(
    p.getByRole("heading", { name: "The Cartwheel Problem", exact: true }),
  ).toBeVisible();
  const frame = p.getByLabel("Episode frame");
  await expect(frame).toHaveValue("0");
  await btn(p, "Next frame").click();
  await expect(frame).toHaveValue("1");
  await p.locator(".cw-tv").press("ArrowRight");
  await expect(frame).toHaveValue("2");
  await btn(p, "Previous frame").click();
  await btn(p, "Play").click();
  await expect(frame).not.toHaveValue("1");
  await btn(p, "Pause").click();
  await btn(p, "Reset playback").click();
  await expect(frame).toHaveValue("0");
  await btn(p, "Insight").click();
  await expect(btn(p, "Insight")).toHaveAttribute("aria-pressed", "false");
  await btn(p, "Angled camera").click();
  await p.getByLabel("Playback speed").selectOption("0.25");
  await btn(p, "Compare").click();
  await expect(p.locator(".cw-scene")).toHaveCount(2);
  await frame.fill("60");
  await expect(p.locator(".cw-scene").first()).toHaveAttribute(
    "aria-label",
    /Landed/,
  );
  await expect(p.locator(".cw-scene").last()).not.toHaveAttribute(
    "aria-label",
    /Landed/,
  );
  await p.getByLabel("Comparison agent").selectOption("random");
  await btn(p, "Handcrafted").click();
  await btn(p, "Watch best attempt").click();
  await expect(btn(p, "Trained")).toHaveAttribute("aria-pressed", "true");
  await expect(p.locator(".cw-scene")).toHaveCount(1);
  await expect(errors).toEqual([]);
});
test("A sandbox run can be paused, stopped, reset, trained and reloaded", async ({
  page: p,
}) => {
  await p.goto("./portfolio/cartwheel/");
  await btn(p, "Sandbox").click();
  await p.getByLabel("Training speed").selectOption("350");
  await p.getByLabel("Landing reward").uncheck();
  await expect(p.getByLabel("Landing weight")).toHaveValue("0");
  await p.getByLabel("Trial seed").fill("718");
  await btn(p, "Train from scratch").click();
  await btn(p, "Pause training").click();
  const progress = p.getByRole("progressbar");
  const old = await progress.getAttribute("value");
  await p.waitForTimeout(480);
  await expect(progress).toHaveAttribute("value", old!);
  await btn(p, "Resume").click();
  await expect(progress).not.toHaveAttribute("value", old!);
  await btn(p, "Stop").click();
  await expect(p.getByText(/Training stopped/)).toBeVisible();
  await btn(p, "Reset defaults").click();
  await expect(p.getByLabel("Landing weight")).toHaveValue("6");
  await p.getByLabel("Training speed").selectOption("0");
  await btn(p, "Train from scratch").click();
  await expect(p.getByText(/Training complete/)).toBeVisible({
    timeout: 15000,
  });
  await btn(p, "Evaluate").click();
  const note = p.locator(".cw-note");
  await expect(note).toContainText("100% success");
  const result = await note.innerText();
  const down = p.waitForEvent("download");
  await btn(p, "Export checkpoint").click();
  const file = await down;
  await btn(p, "Reset defaults").click();
  const upload = p.locator('input[type="file"]');
  await upload.setInputFiles({
    name: "wrong.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(p.getByText(/Invalid checkpoint/)).toBeVisible();
  await upload.setInputFiles(await file.path());
  await expect(p.getByText(/Checkpoint loaded/)).toBeVisible();
  await btn(p, "Evaluate").click();
  expect(await note.innerText()).toBe(result);
  await btn(p, "Watch top trial").click();
  await expect(btn(p, "My agent")).toHaveAttribute("aria-pressed", "true");
});
test("The paper links to real plots, seed filters, failure replays and a downloadable manifest", async ({
  page: p,
}) => {
  await p.goto("./portfolio/cartwheel/");
  await btn(p, "Paper").click();
  await expect(p.locator(".cw-reader article section")).toHaveCount(12);
  await p.getByRole("button", { name: /08 · Results/ }).click();
  await expect(p.getByRole("heading", { name: "8. Results" })).toBeFocused();
  await btn(p, "Inspect individual runs").click();
  await expect(p.locator(".cw-plot svg")).toHaveCount(4);
  await expect(p.locator(".cw-contact")).toHaveCount(4);
  await p.getByLabel("Inspect Mean return").fill("4");
  await expect(p.locator(".cw-plot").first()).toContainText("Generation 4");
  const file = p.waitForEvent("download");
  await btn(p, "Study JSON").click();
  expect((await file).suggestedFilename()).toBe("cartwheel-study.json");
  await p.getByRole("button", { name: /No landing/ }).click();
  await btn(p, "Seed 91").click();
  await expect(p.locator(".cw-outcome")).toContainText("Unsteady");
  await btn(p, "Replay").click();
  await expect(btn(p, "Study replay")).toHaveAttribute("aria-pressed", "true");
  await p.getByLabel("Episode frame").fill("60");
  await expect(p.locator(".cw-scene")).toHaveAttribute(
    "aria-label",
    /Unsteady/,
  );
});
test.describe("Touch without WebGL", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });
  test("The map opens stop nine, keeps saved progress, and returns to town", async ({
    page: p,
  }) => {
    await p.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
        value: function (k: string, ...args: unknown[]) {
          return k === "webgl2"
            ? null
            : Reflect.apply(original, this, [k, ...args]);
        },
      });
      localStorage.setItem("jil.sunset-hearts.v1", "[2,4]");
      localStorage.setItem("jil.private-lifts.1", "[]");
    });
    await p.goto("./portfolio/");
    await p.getByText("Explore by map").tap();
    await p.getByRole("button", { name: /9. The Cartwheel Problem/ }).tap();
    await expect(p.locator(".cw-scene")).toBeVisible();
    for (const tab of ["Arena", "Sandbox", "Results", "Paper"]) {
      await btn(p, tab).tap();
      expect(
        await p
          .locator("dialog.cw")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThan(2);
    }
    await p.keyboard.press("Escape");
    await expect(btn(p, "Arena")).toHaveAttribute("aria-pressed", "true");
    await p.locator(".cw").getByRole("button", { name: "Town map" }).tap();
    await p.getByRole("button", { name: /The Cartwheel Problem/ }).tap();
    await btn(p, "Leave acrobatics lab").tap();
    await expect(p.getByLabel("Garage, 2 of 8 hearts")).toBeVisible();
    expect(
      await p.evaluate(() => [
        localStorage.getItem("jil.sunset-hearts.v1"),
        localStorage.getItem("jil.private-lifts.1"),
      ]),
    ).toEqual(["[2,4]", "[]"]);
  });
});
