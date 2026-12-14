import { test, expect } from "@playwright/test";
test.use({
  viewport: { width: 375, height: 812 },
  hasTouch: true,
  reducedMotion: "reduce",
});
test("Phone experiment loop, on-device parity, team and origami", async ({
  page: p,
}) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("./portfolio/lab/");
  const tap = (name: string) =>
    p.getByRole("button", { name, exact: true }).tap();
  for (const id of [3, 4, 6]) {
    await p
      .locator(".il-rooms button")
      .nth(id - 1)
      .tap();
    if (id === 3) {
      await expect(p.getByText(/22 states checked/)).toBeVisible();
      await tap("Watch PyTorch policy");
      await expect(p.locator(".il-monitor")).toContainText("PyTorch");
      await tap("Inspect bot");
      await expect(p.getByText(/Offline fitted Q/)).toBeVisible();
    }
    if (id === 4) {
      await tap("5. Stay / Stay");
      await tap("Inspect bot");
      await expect(p.getByText(/Mint · Learner/)).toBeVisible();
    }
    if (id === 6) {
      for (const cmd of ["L +45°", "L +45°", "R +45°", "R +45°"])
        await tap(cmd);
      await expect(p.getByText("Goal reached")).toBeVisible();
    }
    await tap("Setup");
    await tap("Apply setup");
    await tap("Train agent");
    await expect(p.getByText("Evaluation · 20 runs")).toBeVisible({
      timeout: 20000,
    });
    expect(
      await p
        .locator("dialog.il")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThan(2);
    await tap("Chambers");
    await expect(p.locator(".il-rooms button").nth(id - 1)).toBeFocused();
  }
  expect(errors).toEqual([]);
});
