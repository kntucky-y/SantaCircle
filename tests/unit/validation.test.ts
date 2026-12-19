import { describe, expect, it } from "vitest";
import { eventSchema, joinSchema, wishSchema } from "@/lib/validation";

describe("eventSchema", () => {
  const base = { name: "Barkada", note: "", exchange_date: "", budget_min: "", budget_max: "", currency: "PHP", use_codenames: "" };

  it("tidies the name and treats empty fields as not set", () => {
    expect(eventSchema.parse({ ...base, name: "  Barkada   Christmas " })).toEqual({
      name: "Barkada Christmas", note: null, exchange_date: null, budget_min: null, budget_max: null, currency: "PHP", use_codenames: false,
    });
  });

  it("reads a budget and date", () => {
    const parsed = eventSchema.parse({ ...base, budget_min: "499.999", exchange_date: "2026-12-25" });
    expect(parsed).toMatchObject({ budget_min: 500, exchange_date: "2026-12-25" });
  });

  it.each([
    ["name", ""], ["name", "x".repeat(81)], ["budget_min", "-5"], ["budget_min", "abc"],
    ["budget_min", "0.001"], ["exchange_date", "2026-02-31"], ["currency", "XYZ"],
  ])("refuses %s = %j", (field, value) => {
    expect(eventSchema.safeParse({ ...base, [field]: value }).success).toBe(false);
  });
});

describe("joinSchema", () => {
  it.each(["12345", "1234567", "12345a", "", null])("refuses the PIN %j", (pin) => {
    expect(joinSchema.safeParse({ name: "Mia", codename: "MiaElf", pin, avatar: "elf" }).success).toBe(false);
  });
  it("accepts six digits, including leading zeros", () => {
    const person = { name: "Mia", codename: "MiaElf", pin: "001234", avatar: "mrs-claus" };
    expect(joinSchema.parse({ ...person, name: " Mia " })).toEqual(person);
  });
  it.each(["grinch", "", null])("refuses the character %j", (avatar) => {
    expect(joinSchema.safeParse({ name: "Mia", codename: "MiaElf", pin: "001234", avatar }).success).toBe(false);
  });
});

describe("wishSchema links", () => {
  const url = (value: string) => wishSchema.safeParse({ name: "Mug", note: "", url: value });

  it("adds https to a bare address and allows no link", () => {
    expect(url("shopee.ph/mug?x=1").data?.url).toBe("https://shopee.ph/mug?x=1");
    expect(url("").data?.url).toBeNull();
  });

  it.each([
    "javascript:alert(1)", "JaVaScRiPt:alert(1)", " javascript:alert(1)", "data:text/html,hi", "ftp://a.com/x",
    "https://user:pass@a.com", "not a link", "localhost",
  ])("refuses %j", (value) => {
    expect(url(value).success).toBe(false);
  });
});
