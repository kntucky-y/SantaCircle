import { expect, test, type Browser, type Page } from "@playwright/test";
import { createCircle, joinCircle, organizerContext } from "./helpers";

declare global {
  interface Window {
    faded: string[];
  }
}

type Look = { colorScheme: "light" | "dark"; reducedMotion: "reduce" | "no-preference" };

/** Opens pages the way a device with these settings would, and keeps everything that goes wrong in them. */
async function device(browser: Browser, look: Look): Promise<{ page: Page; problems: string[] }> {
  const page = await (await browser.newContext(look)).newPage();
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  // Notes whatever is partway through fading in each frame, which is what an entrance looks like.
  // Motion writes 0.001 for hidden things in the server's HTML, so that doesn't count.
  await page.addInitScript(() => {
    window.faded = [];
    const check = () => {
      for (const element of document.querySelectorAll("[style*=opacity]")) {
        const { opacity } = getComputedStyle(element);
        if (Number(opacity) > 0.01 && Number(opacity) < 1) window.faded.push(`${element.tagName} ${element.textContent} at ${opacity}`);
      }
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
  return { page, problems };
}

/** A seat is the positioned wrapper around someone's button. It starts out invisible in the server's HTML. */
const seat = (page: Page, name: string) => page.getByRole("button", { name }).locator("xpath=ancestor::div[contains(@style, 'opacity')][1]");

const faded = (page: Page) => page.evaluate(() => window.faded);

for (const colorScheme of ["light", "dark"] as const) {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`the landing page loads cleanly in ${colorScheme} mode with ${reducedMotion === "reduce" ? "reduced" : "normal"} motion`, async ({ browser }) => {
      const { page, problems } = await device(browser, { colorScheme, reducedMotion });
      await page.goto("/");
      await expect(seat(page, "Matty, throw a present")).toHaveCSS("opacity", "1");
      // Long enough for an entrance to show up in the frames.
      await page.waitForTimeout(1000);

      expect(problems).toEqual([]);
      const root = page.locator("html");
      if (colorScheme === "dark") await expect(root).toHaveClass(/\bdark\b/);
      else await expect(root).not.toHaveClass(/\bdark\b/);

      const pause = page.getByRole("button", { name: "Pause background motion" });
      const farDown = page.getByRole("heading", { name: "Good to know" }).locator("..");
      if (reducedMotion === "reduce") {
        expect(await faded(page)).toEqual([]);
        await expect(pause).toHaveCount(0);
        await expect(farDown).toHaveCSS("opacity", "1");
      } else {
        expect(await faded(page)).not.toEqual([]);
        await expect(pause).toHaveCount(2);
        await farDown.scrollIntoViewIfNeeded();
        await expect(farDown).toHaveCSS("opacity", "1");
      }
    });
  }
}

test("a group page stays still and dark with reduced motion", async ({ browser, baseURL }) => {
  const organizer = await (await organizerContext(browser, baseURL!)).newPage();
  const link = await createCircle(organizer, "Quiet party");
  const { page, problems } = await device(browser, { colorScheme: "dark", reducedMotion: "reduce" });
  await joinCircle(page, link, "Mia", "204816");

  const settled = async (name: string) => {
    await expect(seat(page, name)).toHaveCSS("opacity", "1");
    await page.waitForTimeout(1000);
    expect(problems).toEqual([]);
    expect(await faded(page)).toEqual([]);
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  };

  await test.step("for someone who joined", async () => {
    await page.reload();
    await settled("Mia");
  });

  await test.step("for someone who still has to say who they are", async () => {
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "I'm Mia" })).toBeVisible();
    await page.reload();
    await settled("I'm Mia");
  });
});
