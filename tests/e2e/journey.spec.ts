import { devices, expect, test, type Page } from "@playwright/test";
import { createCircle, drawNames, joinCircle, organizerContext } from "./helpers";

const phone = { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } };
const FRIENDS = ["Mia", "Leo", "Kai", "Noa"] as const;
const PIN = "204816";

test("a group joins, draws, and each person sees only their own match", async ({ browser, baseURL }) => {
  const organizer = await (await organizerContext(browser, baseURL!)).newPage();
  const link = await createCircle(organizer, "Barkada Christmas");

  const phones = new Map<string, Page>();
  for (const name of FRIENDS) {
    const page = await (await browser.newContext(phone)).newPage();
    await joinCircle(page, link, name, PIN);
    phones.set(name, page);
  }

  await test.step("a friend adds a wishlist", async () => {
    const mia = phones.get("Mia")!;
    await mia.getByLabel("What would you like?").fill("Coffee mug");
    await mia.getByLabel("Link").fill("javascript:alert(1)");
    await mia.getByRole("button", { name: "Add to my wishlist" }).click();
    await expect(mia.getByText("Enter a web link, like shopee.ph/item.")).toBeVisible();
    await expect(mia.getByLabel("What would you like?")).toHaveValue("Coffee mug");

    await mia.getByLabel("Link").fill("shopee.ph/mug");
    await mia.getByRole("button", { name: "Add to my wishlist" }).click();
    await expect(mia.getByRole("link", { name: /shopee\.ph/ })).toHaveAttribute("href", "https://shopee.ph/mug");
  });

  await test.step("the organizer keeps two people apart and draws", async () => {
    await organizer.reload();
    await expect(organizer.getByText("Wishlist added")).toHaveCount(1);
    await expect(organizer.getByText("Coffee mug")).toHaveCount(0);
    await organizer.getByLabel("This person", { exact: true }).selectOption("Mia");
    await organizer.getByLabel("and this person").selectOption("Leo");
    await organizer.getByRole("button", { name: "Keep them apart" }).click();
    await expect(organizer.getByText("Mia and Leo", { exact: true })).toBeVisible();
    await drawNames(organizer);
  });

  const matches = new Map<string, string>();
  await test.step("everyone opens their gift", async () => {
    for (const [name, page] of phones) {
      await page.reload();
      await expect(page.getByRole("button", { name: "Open your gift" })).toBeVisible();
      await expect(page.getByText("You're giving to")).toHaveCount(0);
      await page.getByRole("button", { name: "Open your gift" }).click();
      const status = page.getByRole("status").filter({ hasText: "You're giving to" });
      await expect(status).toBeAttached();
      matches.set(name, (await status.innerText()).replace("You're giving to", "").trim());
      if (matches.get(name) === "Mia") await expect(page.getByText("Coffee mug")).toBeVisible();
    }
  });

  expect([...matches.values()].sort()).toEqual([...FRIENDS].sort());
  for (const [giver, recipient] of matches) expect(recipient).not.toBe(giver);
  expect(matches.get("Mia")).not.toBe("Leo");
  expect(matches.get("Leo")).not.toBe("Mia");

  await test.step("wrapping it up again takes the name off the page", async () => {
    const mia = phones.get("Mia")!;
    await mia.getByRole("button", { name: "Wrap it up again" }).click();
    await expect(mia.getByText("You're giving to")).toHaveCount(0);
  });
});

test("people come back with a PIN and late arrivals can't join", async ({ browser, baseURL }) => {
  const organizer = await (await organizerContext(browser, baseURL!)).newPage();
  const link = await createCircle(organizer, "Office party");
  for (const name of FRIENDS.slice(0, 3)) {
    const context = await browser.newContext(phone);
    await joinCircle(await context.newPage(), link, name, PIN);
    await context.close();
  }
  await organizer.reload();
  await drawNames(organizer);

  const other = await (await browser.newContext(phone)).newPage();
  await other.goto(link);
  await expect(other.getByLabel("Choose a PIN")).toHaveCount(0);
  await other.getByRole("button", { name: "I'm Mia" }).click();
  await other.getByLabel("Your PIN").fill("999999");
  await other.getByRole("button", { name: "Continue" }).click();
  await expect(other.getByText("That PIN doesn't match. Try again.")).toBeVisible();
  await other.getByLabel("Your PIN").fill(PIN);
  await other.getByRole("button", { name: "Continue" }).click();
  await expect(other.getByRole("button", { name: "Open your gift" })).toBeVisible();

  await test.step("undoing the draw takes matches away, even from a page that hasn't caught up", async () => {
    await other.route("**/version", (route) => route.abort());
    await organizer.getByRole("button", { name: "Undo the draw" }).click();
    await organizer.getByRole("dialog").getByRole("button", { name: "Undo the draw" }).click();
    await expect(organizer.getByRole("button", { name: "Draw names" })).toBeVisible();
    await other.getByRole("button", { name: "Open your gift" }).click();
    await expect(other.getByText("The draw was undone.")).toBeVisible();
    await other.unroute("**/version");
  });

  await test.step("someone else claiming a reset name can't hide it from the owner", async () => {
    await organizer.getByRole("button", { name: "Reset PIN for Mia" }).click();
    await organizer.getByRole("dialog").getByRole("button", { name: "Reset PIN" }).click();
    await expect(organizer.getByText("needs a new PIN")).toBeVisible();

    const peeker = await (await browser.newContext(phone)).newPage();
    await peeker.goto(link);
    await peeker.getByRole("button", { name: "I'm Mia" }).click();
    await peeker.getByLabel("Choose a new PIN").fill("111111");
    await peeker.getByRole("button", { name: "Continue" }).click();
    await expect(peeker.getByRole("heading", { name: "You're in, Mia" })).toBeVisible();

    await other.goto(link);
    await other.getByRole("button", { name: "I'm Mia" }).click();
    await expect(other.getByLabel("Your PIN")).toBeVisible();
    await expect(other.getByText("This PIN was reset on")).toBeVisible();
  });
});

test("everyone's page follows along without reloading", async ({ browser, baseURL }) => {
  const soon = { timeout: 8_000 };
  const organizer = await (await organizerContext(browser, baseURL!)).newPage();
  const link = await createCircle(organizer, "Live party");
  const [mia, leo, kai, visitor] = await Promise.all(
    Array.from({ length: 4 }, async () => (await browser.newContext(phone)).newPage()),
  ) as [Page, Page, Page, Page];
  await visitor.goto(link);
  await joinCircle(mia, link, "Mia", PIN);
  await joinCircle(leo, link, "Leo", PIN);
  await joinCircle(kai, link, "Kai", PIN);

  await test.step("new people take their seats", async () => {
    await expect(visitor.getByRole("button", { name: "I'm Kai" })).toBeVisible(soon);
    await expect(mia.getByText("3", { exact: true })).toBeVisible(soon);
    await expect(organizer.getByRole("button", { name: "Reset PIN for Kai" })).toBeVisible(soon);
  });

  await test.step("the draw turns waiting into a gift and keeps a half-typed wish", async () => {
    await mia.getByLabel("What would you like?").fill("Half a wi");
    await drawNames(organizer);
    for (const page of [mia, leo, kai]) await expect(page.getByRole("button", { name: "Open your gift" })).toBeVisible(soon);
    await expect(mia.getByLabel("What would you like?")).toHaveValue("Half a wi");
    await expect(visitor.getByText("Names are drawn. Tap yourself to open your gift.")).toBeVisible(soon);
  });

  await test.step("a wishlist added after the draw reaches the organizer", async () => {
    await mia.getByRole("button", { name: "Add to my wishlist" }).click();
    await expect(organizer.getByText("Wishlist added")).toHaveCount(1, soon);
  });

  await test.step("undoing the draw takes an open gift away", async () => {
    await leo.getByRole("button", { name: "Open your gift" }).click();
    await expect(leo.getByRole("button", { name: "Wrap it up again" })).toBeVisible();
    await organizer.getByRole("button", { name: "Undo the draw" }).click();
    await organizer.getByRole("dialog").getByRole("button", { name: "Undo the draw" }).click();
    await expect(leo.getByText("The last draw was undone")).toBeVisible(soon);
    await expect(leo.getByText("You're giving to")).toHaveCount(0);
  });
});

test("strangers and other organizers are kept out", async ({ browser, baseURL, page }) => {
  const ana = await (await organizerContext(browser, baseURL!)).newPage();
  await createCircle(ana, "Private circle");
  const eventUrl = ana.url();

  const ben = await (await organizerContext(browser, baseURL!)).newPage();
  await ben.goto(eventUrl);
  await expect(ben.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
  expect((await ben.request.get(`${eventUrl}/version`)).status()).toBe(404);

  await page.goto(eventUrl);
  await expect(page).toHaveURL(/\/login$/);
  expect((await page.request.get(`${eventUrl}/version`, { maxRedirects: 0 })).status()).toBe(307);
  await page.goto("/c/00000000000000000000");
  await expect(page.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
});
