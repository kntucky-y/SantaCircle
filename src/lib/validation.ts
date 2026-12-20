import { z } from "zod";
import { AVATARS } from "./avatars";
import { CURRENCIES } from "./currencies";
import { GENDERS } from "./genders";

const tidy = (value: string) => value.trim().replace(/\s+/g, " ");
const emptyToNull = (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value);
/** Missing fields arrive as null from FormData, so this reports them like empty ones. */
const text = z.preprocess((value) => value ?? "", z.string());

export const eventSchema = z.object({
  name: text.transform(tidy).pipe(z.string().min(1, "Give your circle a name.").max(80, "Keep it under 80 characters.")),
  note: z.preprocess(emptyToNull, z.string().trim().max(500, "Keep it under 500 characters.").nullish()).transform((v) => v ?? null),
  exchange_date: z.preprocess(emptyToNull, z.iso.date("Pick a valid date.").nullish()).transform((v) => v ?? null),
  budget_min: z.preprocess(emptyToNull, z.coerce.number("Enter a number.").min(1, "Enter 1 or more.").max(1_000_000, "That's too high.").nullable())
    .transform((v) => (v === null ? null : Math.round(v * 100) / 100)),
  budget_max: z.preprocess(emptyToNull, z.coerce.number("Enter a number.").min(1, "Enter 1 or more.").max(1_000_000, "That's too high.").nullable())
    .transform((v) => (v === null ? null : Math.round(v * 100) / 100)),
  currency: z.enum(CURRENCIES, "Pick a currency."),
  use_codenames: z.preprocess((value) => value === "on" || value === true, z.boolean()),
}).superRefine((value, context) => {
  if (value.budget_max !== null && value.budget_min === null) {
    context.addIssue({ code: "custom", path: ["budget_min"], message: "Add a minimum before setting a maximum." });
  } else if (value.budget_max !== null && value.budget_max < value.budget_min!) {
    context.addIssue({ code: "custom", path: ["budget_max"], message: "The maximum must be at least the minimum." });
  }
});

export const pinSchema = text.pipe(z.string().regex(/^\d{6}$/, "Use exactly 6 digits."));

export const joinSchema = z.object({
  name: text.transform(tidy).pipe(z.string().min(1, "Enter your name.").max(40, "Keep it under 40 characters.")),
  codename: text.transform(tidy).pipe(z.string().min(1, "Choose a codename.").max(40, "Keep it under 40 characters.")),
  pin: pinSchema,
  avatar: z.enum(AVATARS, "Pick a character."),
});

export const participantNamesSchema = z.object({
  name: text.transform(tidy).pipe(z.string().min(1, "Enter your name.").max(40, "Keep it under 40 characters.")),
  codename: text.transform(tidy).pipe(z.string().min(1, "Choose a codename.").max(40, "Keep it under 40 characters.")),
});

export const participantGenderSchema = z.object({ gender: z.enum(GENDERS, "Choose a gender option.") });

export const signInSchema = z.object({ participantId: z.uuid("Pick your name."), pin: pinSchema });

/** People paste links like "shopee.ph/item". Anything that isn't a web address is refused. */
function toWebAddress(value: string, context: z.RefinementCtx): string {
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  const url = URL.canParse(candidate) ? new URL(candidate) : null;
  if (url && /^https?:$/.test(url.protocol) && url.hostname.includes(".") && !url.username) return url.href;
  context.addIssue({ code: "custom", message: "Enter a web link, like shopee.ph/item." });
  return z.NEVER;
}

export const wishSchema = z.object({
  name: text.transform(tidy).pipe(z.string().min(1, "Say what you'd like.").max(120, "Keep it under 120 characters.")),
  note: z.preprocess(emptyToNull, z.string().trim().max(300, "Keep it under 300 characters.").nullish()).transform((v) => v ?? null),
  url: z
    .preprocess(emptyToNull, z.string().trim().max(2000, "That link is too long.").transform(toWebAddress).nullish())
    .transform((v) => v ?? null),
});

export const idSchema = z.uuid();
