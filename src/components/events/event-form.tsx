"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import type { ActionResult } from "@/lib/action-result";
import { CURRENCIES } from "@/lib/currencies";

type Details = {
  name: string;
  note: string | null;
  exchange_date: string | null;
  budget_amount: number | null;
  currency: string;
};

type FormState = { result: ActionResult; typed: FormData | null };

type Props = {
  action: (previous: ActionResult, form: FormData) => Promise<ActionResult>;
  submitLabel: string;
  initial?: Details;
};

export function EventForm({ action, submitLabel, initial }: Props) {
  // Keeps what was typed when the server sends the form back with a problem.
  const [{ result, typed }, submit, busy] = useActionState<FormState, FormData>(
    async (previous, form) => ({ result: await action(previous.result, form), typed: form }),
    { result: { ok: true }, typed: null },
  );
  const value = (field: keyof Details) => String(typed?.get(field) ?? initial?.[field] ?? "");

  return (
    <form action={submit} noValidate className="grid gap-6">
      <TextField
        label="Circle name"
        name="name"
        placeholder="Barkada Christmas"
        required
        maxLength={80}
        defaultValue={value("name")}
        error={result.fields?.name}
      />
      <TextField
        label="Exchange date"
        name="exchange_date"
        type="date"
        hint="Optional. When you'll swap gifts."
        defaultValue={value("exchange_date")}
        error={result.fields?.exchange_date}
      />
      <div className="grid grid-cols-[minmax(0,1fr)_7rem] items-start gap-3">
        <TextField
          label="Budget"
          name="budget_amount"
          inputMode="decimal"
          placeholder="500"
          hint="Optional"
          defaultValue={value("budget_amount")}
          error={result.fields?.budget_amount}
        />
        <SelectField label="Currency" name="currency" defaultValue={value("currency") || "PHP"} error={result.fields?.currency}>
          {CURRENCIES.map((currency) => (
            <option key={currency}>{currency}</option>
          ))}
        </SelectField>
      </div>
      <TextArea
        label="Note"
        name="note"
        placeholder="Dinner starts at 7. Bring something wrapped."
        hint="Optional. Everyone in the circle sees this."
        maxLength={500}
        defaultValue={value("note")}
        error={result.fields?.note}
      />
      {result.message && <Notice tone={result.ok ? "info" : "error"}>{result.message}</Notice>}
      <Button type="submit" busy={busy} className="justify-self-start">
        {submitLabel}
      </Button>
    </form>
  );
}
