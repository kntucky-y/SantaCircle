import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-control border border-field bg-surface px-3 text-ink transition-colors duration-200 placeholder:text-muted hover:border-accent aria-invalid:border-danger disabled:opacity-60";

type Shared = { label: string; hint?: ReactNode; error?: string };

function FieldShell({ id, label, hint, error, children }: Shared & { id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function described(id: string, { hint, error }: Pick<Shared, "hint" | "error">) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  };
}

export function TextField({ label, hint, error, className, ...props }: Shared & ComponentProps<"input">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <input {...props} {...described(id, { hint, error })} className={cn(control, "h-12", className)} />
    </FieldShell>
  );
}

export function TextArea({ label, hint, error, className, ...props }: Shared & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <textarea rows={3} {...props} {...described(id, { hint, error })} className={cn(control, "py-3", className)} />
    </FieldShell>
  );
}

export function SelectField({ label, hint, error, className, children, ...props }: Shared & ComponentProps<"select">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <select {...props} {...described(id, { hint, error })} className={cn(control, "h-12", className)}>
        {children}
      </select>
    </FieldShell>
  );
}
