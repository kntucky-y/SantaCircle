"use client";

import { useState, useTransition } from "react";
import { addWish, removeWish, updateWish } from "@/actions/participant";
import { Button } from "@/components/ui/button";
import { TextArea, TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { Toast } from "@/components/ui/toast";
import { useFormAction } from "@/components/ui/use-form-action";
import { GenderEditor } from "@/components/participant/gender-editor";
import type { Gender } from "@/lib/genders";
import type { ActionResult } from "@/lib/action-result";
import type { Wish } from "@/server/participant";
import { WishLine } from "./wish-details";

type FormProps = {
  action: (previous: ActionResult, form: FormData) => Promise<ActionResult>;
  wish?: Wish;
  onDone: () => void;
  onCancel?: () => void;
};

function WishForm({ action, wish, onDone, onCancel }: FormProps) {
  const { result, submit, busy, typedValue } = useFormAction(async (previous, form) => {
    const next = await action(previous, form);
    if (next.ok) onDone();
    return next;
  });

  return (
    <form action={submit} noValidate className="grid gap-4">
      <TextField
        label="One gift idea"
        name="name"
        placeholder="For example, a good coffee mug"
        maxLength={120}
        defaultValue={typedValue("name") ?? wish?.name}
        error={result.fields?.name}
      />
      <TextField
        label="Link"
        name="url"
        inputMode="url"
        autoCapitalize="none"
        hint="Optional. Paste it from Shopee, Lazada or anywhere else."
        defaultValue={typedValue("url") ?? wish?.url ?? ""}
        error={result.fields?.url}
      />
      <TextArea
        label="Note"
        name="note"
        rows={2}
        placeholder="Size, colour, or anything else that helps"
        maxLength={300}
        hint="Optional"
        defaultValue={typedValue("note") ?? wish?.note ?? ""}
        error={result.fields?.note}
      />
      {result.message && <Notice tone="error">{result.message}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" busy={busy}>
          {wish ? "Save changes" : "Add this wish"}
        </Button>
        {onCancel && (
          <Button variant="plain" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function WishRow({ code, wish, index, onChanged, onRemoved }: { code: string; wish: Wish; index: number; onChanged: () => void; onRemoved: () => void }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string>();
  const [removing, startRemoving] = useTransition();

  if (editing) {
    return (
      <WishForm
        action={updateWish.bind(null, code, wish.id)}
        wish={wish}
        onDone={() => {
          setEditing(false);
          onChanged();
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2">
      <WishLine wish={wish} index={index}>
        <div className="-mt-2 flex shrink-0 items-start max-sm:mt-0 max-sm:-mb-2 max-sm:-ml-4 sm:-mr-2">
          <Button variant="plain" className="px-2 text-sm" aria-label={`Edit ${wish.name}`} onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Button
            variant="plain"
            className="px-2 text-sm"
            aria-label={`Remove ${wish.name}`}
            busy={removing}
            onClick={() =>
              startRemoving(async () => {
                const result = await removeWish(code, wish.id);
                if (!result.ok) setError(result.message);
                else onRemoved();
              })
            }
          >
            Remove
          </Button>
        </div>
      </WishLine>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}

export function WishlistEditor({ code, wishes, gender }: { code: string; wishes: Wish[]; gender: Gender | null }) {
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  return (
    <section aria-labelledby="wishlist-title" className="grid grid-cols-1 gap-4 rounded-card border border-line bg-surface p-4 sm:p-6">
      <div>
        <h2 id="wishlist-title" className="text-xl font-semibold">
          Your wishlist
        </h2>
        <p className="max-w-prose text-muted">
          Add one gift idea per entry. Save it, then choose <span className="font-medium text-ink">Add another wish</span> to add more.
          Only the person who draws you can see your wishlist.
        </p>
      </div>
      <GenderEditor code={code} gender={gender} onSaved={() => setToast("Your gift-giving hint was saved.")} />
      {wishes.length > 0 && (
        <ul className="divide-y divide-line">
          {wishes.map((wish, index) => (
            <li key={wish.id} className="py-4 first:pt-0">
              <WishRow
                code={code}
                wish={wish}
                index={index}
                onChanged={() => setToast("Wishlist item updated.")}
                onRemoved={() => setToast("Wishlist item removed.")}
              />
            </li>
          ))}
        </ul>
      )}
      {adding || wishes.length === 0 ? (
        <WishForm
          action={addWish.bind(null, code)}
          onDone={() => {
            setAdding(false);
            setToast("Wishlist item added.");
          }}
          onCancel={wishes.length > 0 ? () => setAdding(false) : undefined}
        />
      ) : (
        <Button variant="quiet" className="justify-self-start" onClick={() => setAdding(true)}>
          Add another wish
        </Button>
      )}
      <Toast message={toast} onClose={() => setToast(null)} />
    </section>
  );
}
