"use client";

import { useId, useRef, useState, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/lib/action-result";
import { Button } from "./button";
import { Notice } from "./notice";

type Props = {
  label: ReactNode;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  action: () => Promise<ActionResult>;
  variant?: "quiet" | "danger" | "plain";
  className?: string;
  accessibleLabel?: string;
};

/** A button that explains what will happen and asks first. */
export function ConfirmButton({
  label,
  title,
  body,
  confirmLabel,
  action,
  variant = "quiet",
  className,
  accessibleLabel,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [error, setError] = useState<string>();
  const [busy, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await action();
      if (result.ok) dialog.current?.close();
      else setError(result.message ?? "That didn't work. Try again.");
    });
  }

  return (
    <>
      <Button
        variant={variant}
        className={className}
        aria-label={accessibleLabel}
        onClick={() => {
          setError(undefined);
          dialog.current?.showModal();
        }}
      >
        {label}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-tag border border-line bg-surface p-6 text-left text-base font-normal text-ink backdrop:bg-black/50"
      >
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        <div className="mt-2 text-muted">{body}</div>
        {error && (
          <div className="mt-4">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button variant="plain" disabled={busy} onClick={() => dialog.current?.close()}>
            Keep as is
          </Button>
          <Button variant={variant === "danger" ? "danger" : "primary"} busy={busy} onClick={confirm}>
            {confirmLabel}
          </Button>
        </div>
      </dialog>
    </>
  );
}
