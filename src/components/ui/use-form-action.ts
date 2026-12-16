"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/action-result";

type FormState = { result: ActionResult; typed: FormData | null };

/**
 * Runs a server action for a form. React clears a form after every submit, so this hands back what
 * was typed when the server found a problem, and nothing once it was accepted.
 */
export function useFormAction(action: (previous: ActionResult, form: FormData) => Promise<ActionResult>) {
  const [{ result, typed }, submit, busy] = useActionState<FormState, FormData>(
    async (previous, form) => {
      const next = await action(previous.result, form);
      return { result: next, typed: next.ok ? null : form };
    },
    { result: { ok: true }, typed: null },
  );
  const typedValue = (field: string): string | undefined => typed?.get(field)?.toString();
  return { result, submit, busy, typedValue };
}
