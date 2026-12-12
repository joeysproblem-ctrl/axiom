import { expect, test, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
test.use({
  launchOptions: {
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  },
  reducedMotion: "reduce",
  hasTouch: true,
  viewport: { width: 390, height: 844 },
});

test("Explore Joey's bedroom, flip through the scrapbook and load the résumé", async ({
  page: p,
}) => {
  test.setTimeout(95000);
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const press = (name: string) =>
    p.getByRole("button", { name, exact: true }).tap();
  await p.goto("./portfolio/");
  await expect(p.locator(".town-view canvas.running")).toBeVisible({
    timeout: 32000,
  });
  await press("About Joey");
  await expect(p.getByRole("heading", { name: "Joey’s Place" })).toBeVisible();
  await press("Album");
  await press("Next postcard");
  await expect(p.getByRole("heading", { name: "Origami" })).toBeVisible();
  await press("Back to room");
  await press("Look left");
  await expect(p.locator(".joey-room")).toHaveAttribute("data-view", "0");
  await press("My PC");
  await press("Résumé");
  const download = p.waitForEvent("download");
  await p.getByRole("link", { name: "Save résumé" }).click();
  expect((await download).suggestedFilename()).toBe("Joey-JIL-resume.txt");
  await press("Back to room");
  await press("Stereo");
  await expect(p.getByRole("link", { name: /TATI/ })).toHaveAttribute(
    "href",
    /TATI/i,
  );
  await press("Play Bedroom Sunset");
  await press("Pause Bedroom Sunset");
  await p.keyboard.press("Escape");
  await press("Leave Joey’s Place");
  await expect(p.getByText("Enter Joey’s Place")).toBeVisible({
    timeout: 13000,
  });
  expect(errors).toEqual([]);
});
async function withoutWebGL(p: Page) {
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (kind: string, ...args: unknown[]) {
        if (kind === "webgl2") return null;
        return Reflect.apply(original, this, [kind, ...args]);
      },
    });
  });
}
test("Joey.OS clues, replay and the winged heart work without WebGL", async ({
  page: p,
}) => {
  await withoutWebGL(p);
  const press = (name: string) =>
    p.getByRole("button", { name, exact: true }).tap();
  await p.goto("./portfolio/");
  await expect(p.getByText("Explore by map")).toBeVisible({ timeout: 16000 });
  await press("About Joey");
  await press("Tap the bedside lamp");
  await expect(p.locator(".room-still img")).toHaveAttribute(
    "src",
    /sleep-wall/,
  );
  await press("Look right");
  await expect(p.locator(".joey-room")).toHaveAttribute("data-view", "2");
  await press("Wave to the bear");
  const hearts = p.locator(".bear-love svg");
  await expect(hearts).toHaveCount(3);
  await expect(hearts.first()).toBeInViewport();
  await press("My PC");
  await press("Inbox ♥");
  const field = p.getByLabel("Secret word");
  await field.fill("wrong");
  await press("Unlock");
  await expect(p.getByText(/Still sealed/)).toBeVisible();
  await press("Need a hint?");
  await expect(p.getByText(/four-letter/)).toBeVisible();
  for (const word of ["  LOOP  ", "paper crane", "gravity"]) {
    await field.fill(word);
    await field.press("Enter");
    await expect(p.getByText("Love, Joey ♥")).toBeVisible();
    if (word !== "gravity") await p.getByText(/Next riddle/).click();
  }
  await expect(
    p.getByText("Winged heart unlocked!", { exact: true }),
  ).toBeVisible();
  await press("Read all letters");
  await press("Replay riddles");
  await expect(field).toBeVisible();
  await p.reload();
  await expect(p.getByText("Explore by map")).toBeVisible({ timeout: 16000 });
  await p.locator(".heart-count").tap();
  await press("Remove wings");
  await p.reload();
  await expect(p.getByText("Explore by map")).toBeVisible({ timeout: 16000 });
  await p.locator(".heart-count").tap();
  await press("Equip wings");
  await press("About Joey");
  await press("Love letters, 3 of 3");
  await expect(p.getByText("Read again")).toHaveCount(3);
});

for (const live of [true, false]) {
  test(
    "Hanukkah rooftop, eight lights, spin and return " +
      (live ? "in 3D" : "without WebGL"),
    async ({ page: p }) => {
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push(e.message));
      if (!live) await withoutWebGL(p);
      const button = (name: string) =>
        p.getByRole("button", { name, exact: true });
      await p.goto("./portfolio/");
      await expect(
        live ? p.locator("canvas.running") : p.getByText("Explore by map"),
      ).toBeVisible({ timeout: 32000 });
      await button("About Joey").tap();
      const door = button("Enter the Hanukkah rooftop");
      await expect(door).toBeHidden();
      await button("Tap the bedside lamp").tap();
      await door.tap();
      const roof = p.getByRole("region", { name: "Hanukkah rooftop" });
      await expect(roof).toBeVisible();
      if (!live) await expect(p.locator(".flat-flame")).toHaveCount(1);
      await button("Light the menorah").tap();
      await button("Spin the blue dreidel").tap();
      await expect(roof.getByRole("status")).toHaveText(
        /[נגהש] · (Nun|Gimel|Hey|Shin)/,
      );
      await p.keyboard.press("Escape");
      await expect(door).toBeFocused();
      await door.press("Enter");
      for (let i = 2; i <= 8; i++) await button("Light candle " + i).tap();
      if (!live) await expect(p.locator(".flat-flame")).toHaveCount(9);
      await expect(roof.getByRole("heading")).toHaveText(/Happy Hanukkah!/);
      await expect(p.locator(".gold-jil")).toBeVisible();
      await expect(p.locator(".star-shower")).toBeVisible();
      await button("Light again").tap();
      await expect(button("Light candle 1")).toBeVisible();
      await button("Back to bedroom").tap();
      await expect(door).toBeVisible();
      await button("Return to sunset").tap();
      await expect(door).toBeHidden();
      expect(errors).toEqual([]);
    },
  );
}
