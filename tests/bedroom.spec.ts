import { expect, test, type Page } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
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
  await press("Origami Lab");
  await expect(p.getByRole("slider", { name: "Fold angle" })).toBeVisible();
  await press("Back to room");
  await press("Look right");
  await press("Lucky sweater");
  await expect(p.getByText(/seventeen times/)).toBeVisible();
  await p.keyboard.press("Escape");
  await press("Hubris Hall of Fame");
  await expect(p.getByText("No matches saved yet")).toHaveCount(2);
  await press("Back to room");
  await press("Look left");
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
  const file = await download;
  expect(file.suggestedFilename()).toBe("Joey-JIL-resume.txt");
  const text = readFileSync(await file.path(), "utf8");
  expect(text).toContain(
    "Goergen Institute for Data Science and Artificial Intelligence",
  );
  expect(text).toContain("Georgia Institute of Technology");
  expect(text).toContain("apply for a PhD");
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
test("Journal, Joey.OS, crease and keepsakes work with touch and keyboard without WebGL", async ({
  page: p,
}) => {
  await withoutWebGL(p);
  const button = (name: string) => p.getByRole("button", { name, exact: true });
  const press = (name: string) => button(name).tap();
  await p.goto("./portfolio/");
  await p.getByText("Explore by map").waitFor();
  await press("About Joey");
  await p.keyboard.press("ArrowLeft");
  await press("Desk journal");
  await expect(p.getByText(/my passion/)).toBeVisible();
  await press("Next journal page");
  await expect(p.getByText(/World domination/)).toBeVisible();
  await press("Next journal page");
  await expect(p.getByText(/apply for a PhD/)).toBeVisible();
  await press("Next journal page");
  await expect(p.getByText(/second place/)).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(button("Desk journal")).toBeFocused();
  await press("My PC");
  for (const [section, match] of [
    ["Education", /Goergen Institute/],
    ["Research Interests", /Geometric learning/],
    ["Future Ambitions", /apply for a PhD/],
    ["Technical Skills", /TypeScript/],
  ] as const) {
    await press(section);
    await expect(p.locator("#os-file").getByText(match)).toBeVisible();
  }
  await press("Research Interests");
  await press("Try the Origami Lab");
  await expect(p.getByRole("heading", { name: "Origami Lab" })).toBeFocused();
  const fold = p.getByRole("slider", { name: "Fold angle" });
  await fold.press("Home");
  await expect(fold).toHaveValue("0");
  await press("Upright");
  await expect(fold).toHaveValue("90");
  await fold.press("End");
  await expect(p.locator(".fold-grid code")).toContainText("(-1.00, 0.00)");
  await expect(p.locator(".joey-room")).toHaveAttribute("data-view", "0");
  await p.keyboard.press("Escape");
  await expect(button("My PC")).toBeFocused();
  await press("Look right");
  await press("Switch to night");
  await press("Origami Lab");
  await press("Back to room");
  await press("Look right");
  await press("Lucky sweater");
  await expect(p.getByText(/very lucky Joey/)).toBeVisible();
  await press("Back to room");
  await press("Hubris Hall of Fame");
  await expect(p.getByText("No matches saved yet")).toHaveCount(2);
  await press("Back to room");
  await p.evaluate(() => {
    const match = {
      mode: "expert",
      rival: "hannah",
      outcome: "win",
      score: 212,
      id: "one",
      at: 5,
    };
    localStorage.setItem("jil.rivalry.v1.one", JSON.stringify(match));
    localStorage.setItem(
      "jil.rivalry.v1.two",
      JSON.stringify({
        ...match,
        id: "two",
        rival: "alex",
        mode: "swim",
        outcome: "loss",
        score: null,
        at: 6,
      }),
    );
  });
  await press("Hubris Hall of Fame");
  await expect(p.getByText(/Hannah’s Nightmare · Disco pin/)).toBeVisible();
  await expect(p.getByText(/1 win · 0 losses/)).toBeVisible();
  await expect(p.getByText(/0 wins · 1 loss/)).toBeVisible();
  await expect(p.getByText(/✓ Beat Hannah on Expert/)).toBeVisible();
  await press("Rivalry Club");
  await expect(p.getByText("1 / 2 rivals defeated")).toBeVisible();
  await p.keyboard.press("Escape");
  await expect(button("Rivalry Club")).toBeFocused();
  await p.keyboard.press("Escape");
  await expect(button("Hubris Hall of Fame")).toBeFocused();
});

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
