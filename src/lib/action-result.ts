import type { z } from "zod";

export type ActionResult = {
  ok: boolean;
  message?: string;
  fields?: Partial<Record<string, string>>;
};

export const done: ActionResult = { ok: true };
export const failed = (message: string): ActionResult => ({ ok: false, message });

export function invalid(error: z.ZodError): ActionResult {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    fields[field] ??= issue.message;
  }
  return { ok: false, fields };
}

const DATABASE_MESSAGES: Record<string, string> = {
  event_not_found: "This circle doesn't exist any more.",
  event_closed: "Names have already been drawn, so the list is locked.",
  event_full: "This circle is full. It can hold 100 people.",
  name_taken: "Someone already joined with that name. If it's you, pick your name from the list. If not, add an initial.",
  invalid_pin: "Use exactly 6 digits.",
  too_few_people: "You need at least 3 people to draw names.",
  people_changed: "The list changed while names were being drawn. Try again.",
};

/** Turns a known database error into plain words, and hides the details of any other. */
export function fromDatabase(error: { message: string }): ActionResult {
  return failed(DATABASE_MESSAGES[error.message] ?? "Something went wrong on our side. Try again in a moment.");
}
