import { createServerClient } from "@supabase/ssr";
import { expect, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { clients, createOrganizer, localStack } from "../local-stack";

/**
 * Signs an organizer in without Google. The local stack allows passwords, so this makes a throwaway
 * user and hands the browser the same cookies the app would have set.
 */
export async function organizerContext(browser: Browser, baseURL: string): Promise<BrowserContext> {
  const { server, visitor } = clients();
  const { email, password } = await createOrganizer(server, visitor);

  const { url, publishableKey } = localStack();
  const jar = new Map<string, string>();
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (changes) => changes.forEach(({ name, value }) => jar.set(name, value)),
    },
  });
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const context = await browser.newContext({ baseURL });
  await context.addCookies([...jar].map(([name, value]) => ({ name, value, url: baseURL, httpOnly: true })));
  return context;
}

export async function createCircle(page: Page, name: string): Promise<string> {
  await page.goto("/events/new");
  await page.getByLabel("Circle name").fill(name);
  await page.getByLabel("Exchange date").fill("2026-12-24");
  await page.getByLabel("Budget").fill("500");
  await page.getByRole("button", { name: "Create circle" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  return page.getByLabel("Group link").inputValue();
}

export async function joinCircle(page: Page, link: string, name: string, pin: string): Promise<void> {
  await page.goto(link);
  await page.getByLabel("Your name", { exact: true }).fill(name);
  await page.getByRole("radio", { name: "Penguin" }).check({ force: true });
  await page.getByLabel("Choose a PIN").fill(pin);
  await page.getByRole("button", { name: "Join the circle" }).click();
  await expect(page.getByRole("heading", { name: `You're in, ${name}` })).toBeVisible();
}

export async function drawNames(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Draw names" }).click();
  await expect(page.getByRole("heading", { name: "Names are drawn" })).toBeVisible();
}
