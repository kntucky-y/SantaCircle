"use client";

import { Button } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { useFormAction } from "@/components/ui/use-form-action";
import type { ActionResult } from "@/lib/action-result";
import { CURRENCIES } from "@/lib/currencies";

type Details = {
  name: string;
  note: string | null;
  exchange_date: string | null;
  budget_min: number | null;
  budget_max: number | null;
  currency: string;
  use_codenames: boolean;
};

type Props = {
  action: (previous: ActionResult, form: FormData) => Promise<ActionResult>;
  submitLabel: string;
  initial?: Details;
};

export function EventForm({ action, submitLabel, initial }: Props) {
  const { result, submit, busy, typedValue } = useFormAction(action);
  const value = (field: keyof Details) => typedValue(field) ?? String(initial?.[field] ?? "");
  const currency = value("currency") || "PHP";
  const useCodenames = typedValue("use_codenames") !== undefined
    ? typedValue("use_codenames") === "on"
    : Boolean(initial?.use_codenames);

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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label="Minimum budget"
          name="budget_min"
          inputMode="decimal"
          placeholder="500"
          hint="Optional"
          defaultValue={value("budget_min")}
          error={result.fields?.budget_min}
        />
        <TextField label="Maximum budget" name="budget_max" inputMode="decimal" placeholder="No maximum" hint="Optional" defaultValue={value("budget_max")} error={result.fields?.budget_max} />
      </div>
      {/* The key makes the select pick up its new default after React resets the form. */}
      <SelectField key={currency} label="Currency" name="currency" defaultValue={currency} error={result.fields?.currency}>
          {CURRENCIES.map((code) => (
            <option key={code}>{code}</option>
          ))}
      </SelectField>
      <TextArea
        label="Note"
        name="note"
        placeholder="Dinner starts at 7. Bring something wrapped."
        hint="Optional. Everyone in the circle sees this."
        maxLength={500}
        defaultValue={value("note")}
        error={result.fields?.note}
      />
      <label className="flex items-start gap-3 rounded-control border border-line p-4">
        <input type="checkbox" name="use_codenames" defaultChecked={useCodenames} className="mt-1 size-4 accent-[var(--color-accent)]" />
        <span>
          <span className="block font-medium">Show codenames to participants</span>
          <span className="block text-sm text-muted">Participants choose a codename when they join. They can still see and edit their real name after signing in.</span>
        </span>
      </label>
      {result.message && <Notice tone={result.ok ? "info" : "error"}>{result.message}</Notice>}
      <Button type="submit" busy={busy} className="justify-self-start">
        {submitLabel}
      </Button>
    </form>
  );
}
