"use client";

import { useActionState } from "react";
import { addRule, removeRule } from "@/actions/events";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { SelectField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";

type Props = {
  eventId: string;
  people: Array<{ id: string; name: string }>;
  rules: Array<{ a_id: string; b_id: string }>;
  locked: boolean;
};

export function Rules({ eventId, people, rules, locked }: Props) {
  const [result, submit, busy] = useActionState(addRule.bind(null, eventId), { ok: true });
  // Pairs are stored in ID order, which means nothing to a reader, so names follow the people list.
  const pairOf = (rule: Props["rules"][number]) =>
    people
      .filter(({ id }) => id === rule.a_id || id === rule.b_id)
      .map(({ name }) => name)
      .join(" and ");

  return (
    <div className="grid grid-cols-1 gap-4">
      {rules.length > 0 && (
        <ul className="divide-y divide-line">
          {rules.map((rule) => (
            <li key={`${rule.a_id}${rule.b_id}`} className="flex items-center justify-between gap-4 py-2">
              <span className="min-w-0 wrap-anywhere">{pairOf(rule)}</span>
              {!locked && (
                <ConfirmButton
                  label="Remove"
                  accessibleLabel={`Remove the rule for ${pairOf(rule)}`}
                  variant="plain"
                  className="-mr-2 px-2 text-sm"
                  title="Remove this rule?"
                  body={`${pairOf(rule)} will be able to draw each other.`}
                  confirmLabel="Remove rule"
                  action={removeRule.bind(null, eventId, rule.a_id, rule.b_id)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      {locked ? (
        rules.length === 0 && <p className="text-muted">No rules were set for this draw.</p>
      ) : people.length < 2 ? (
        <p className="text-muted">Once people join, you can stop couples or housemates from drawing each other.</p>
      ) : (
        <form action={submit} className="grid grid-cols-1 gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {(["first", "second"] as const).map((field) => (
              <SelectField key={field} label={field === "first" ? "This person" : "and this person"} name={field} defaultValue="">
                <option value="" disabled>
                  Pick a name
                </option>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </SelectField>
            ))}
          </div>
          {result.message && <Notice tone="error">{result.message}</Notice>}
          <Button type="submit" variant="quiet" busy={busy} className="justify-self-start">
            Keep them apart
          </Button>
        </form>
      )}
    </div>
  );
}
