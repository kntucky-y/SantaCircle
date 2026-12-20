"use client";

import { useState } from "react";
import { updateParticipantGender } from "@/actions/participant";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useFormAction } from "@/components/ui/use-form-action";
import { GENDERS, GENDER_LABELS, type Gender } from "@/lib/genders";

export function GenderEditor({ code, gender, onSaved }: { code: string; gender: Gender | null; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<Gender | null>(gender);
  const [saved, setSaved] = useState<Gender | null>(gender);
  const action = updateParticipantGender.bind(null, code);
  const { result, submit, busy } = useFormAction(async (previous, form) => {
    const next = await action(previous, form);
    if (next.ok && selected) {
      setSaved(selected);
      setEditing(false);
      onSaved();
    }
    return next;
  });

  return (
    <section className="grid gap-3 border-t border-line pt-4" aria-labelledby="gender-title">
      <div>
        <h3 id="gender-title" className="font-semibold">Gift-giving hint</h3>
        <p className="text-sm text-muted">Optionally share your gender with the person who draws you. Only they can see it.</p>
      </div>
      {!editing ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">{saved ? `Shared: ${GENDER_LABELS[saved]}` : "Not shared yet"}</p>
          <Button variant="quiet" className="min-h-9 px-3 py-1 text-sm" onClick={() => setEditing(true)}>
            {saved ? "Change" : "Add gender"}
          </Button>
        </div>
      ) : (
        <form action={submit} noValidate className="grid gap-3">
          <fieldset className="grid gap-3">
            <legend className="text-sm font-medium">Choose an option</legend>
            <div className="flex flex-wrap gap-2 pt-1">
              {GENDERS.map((value) => (
                <label key={value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    value={value}
                    checked={selected === value}
                    onChange={() => setSelected(value)}
                    className="peer sr-only"
                  />
                  <span className="inline-flex min-h-11 items-center rounded-control border border-line bg-surface px-4 py-2 text-sm text-muted transition-colors peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                    {GENDER_LABELS[value]}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {result.message && <Notice tone="error">{result.message}</Notice>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" busy={busy} disabled={!selected}>
              Save gender
            </Button>
            <Button variant="plain" disabled={busy} onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
