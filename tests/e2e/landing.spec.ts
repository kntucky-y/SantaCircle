import { expect, test } from "@playwright/test";

test("Larrah keeps her name and seat while everyone else's are dealt again", async ({ page }) => {
  const seats = page.getByRole("button", { name: /throw a present$/ });
  const orders = new Set<string>();

  for (let visit = 0; visit < 5; visit++) {
    await page.goto("/");
    await expect(seats).toHaveCount(9);
    const [first, ...others] = await seats.allInnerTexts();
    expect(first).toBe("Larrah");
    expect(others).not.toContain("Larrah");
    orders.add(others.join());
  }
  expect(orders.size).toBeGreaterThan(1);
});

test("the privacy notes and terms are one tap away and need no sign-in", async ({ page }) => {
  for (const name of ["Privacy", "Terms"]) {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Legal" }).getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  }
});
