import { expect, test } from "@playwright/test";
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
test("A full match, one result, a persistent trophy and an unranked replay", async ({
  page: p,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (kind: string, ...args: unknown[]) {
        return kind === "webgl2"
          ? null
          : Reflect.apply(orig, this, [kind, ...args]);
      },
    });
  });
  const tap = (name: string) =>
    p.getByRole("button", { name, exact: true }).tap();
  await p.goto("./portfolio/");
  await p.getByText("Explore by map").click();
  await p.getByRole("button", { name: /JIL Bowling/ }).tap();
  await expect(p.getByText("Hannah’s Revenge", { exact: true })).toBeVisible();
  await p.getByRole("button", { name: /Standard/ }).tap();
  await expect(p.getByRole("table")).toBeVisible();
  // Keep the player’s release steady without changing the opponent's random shots.
  await p.getByLabel("aim", { exact: true }).focus();
  for (let k = 0; k < 8; k++) await p.keyboard.press("ArrowRight");
  await p.evaluate(() => {
    const button = document.querySelector<HTMLButtonElement>(".bowl-release")!;
    const original = Math.random;
    const timer = setInterval(() => {
      if (!button.isConnected) return clearInterval(timer);
      if (!button.disabled) {
        Math.random = () => 0.5;
        button.click();
        Math.random = original;
      }
    }, 60);
  });
  await expect(p.getByText(/300 –/)).toBeVisible({ timeout: 48000 });
  await tap("Trophy cabinet");
  await expect(
    p.getByText("Hannah’s Nightmare", { exact: true }),
  ).toBeVisible();
  await tap("Close club");
  await p.getByRole("button", { name: /Practice/ }).tap();
  await p.keyboard.press("Space");
  await expect(p.getByText(/Joey ·/)).toBeVisible();
  await tap("Leave bowling");
  await p.reload();
  await p.getByText("Explore by map").waitFor();
  await tap("About Joey");
  await tap("My PC");
  await tap("Rivalry Club");
  await expect(p.getByText("Unlocked • Disco pin badge")).toBeVisible();
  await expect(p.locator(".club-member").first()).toContainText("1Matches");
  await p.keyboard.press("Escape");
  await expect(p.getByText("Joey.OS", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
