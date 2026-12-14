import { test, expect } from "@playwright/test";
test("CartPole challenge and two-payout experiment", async ({ page: p }) => {
  const b = (name: string) => p.getByRole("button", { name, exact: true });
  await p.goto("./portfolio/lab/");
  await p.getByRole("button", { name: /Balancing Act/ }).click();
  await b("Versus").click();
  for (let i = 0; i < 20; i++) {
    await p.keyboard.press("ArrowLeft");
    if (await p.getByText("Replay my run").isVisible()) break;
  }
  await expect(p.getByText(/Local best · Miss/)).toBeVisible();
  await b("Watch opponent").click();
  await expect(p.locator(".il-monitor")).toContainText("Opponent");
  await p.getByRole("combobox", { name: "Algorithm" }).selectOption("DQN");
  await p.getByLabel("Speed").selectOption("3");
  await b("Train agent").click();
  await expect(p.getByText("Evaluation · 20 runs")).toBeVisible({
    timeout: 30000,
  });
  await b("Inspect bot").click();
  await expect(p.getByLabel("Network activations")).toBeVisible();
  await b("Chambers").click();
  await p.getByRole("button", { name: /Reward Loophole/ }).click();
  await b("Setup").click();
  await p.getByRole("combobox", { name: "Star payout" }).selectOption("0");
  await b("Apply setup").click();
  await expect(p.getByText(/Stars pay once/)).toBeVisible();
  await b("Compare").click();
  await b("Compare policies").click();
  await expect(p.getByText("Matched trials complete.")).toBeVisible({
    timeout: 10000,
  });
  await expect(p.locator(".il-eval")).toHaveCount(2);
});
