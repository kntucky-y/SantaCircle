import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "quiet" | "danger" | "plain" | "snow";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:-translate-y-0.5 hover:shadow-lift",
  quiet: "border border-line bg-surface text-ink hover:-translate-y-0.5 hover:shadow-lift",
  danger: "bg-danger-soft text-danger hover:-translate-y-0.5 hover:shadow-lift",
  /** For dark illustrated backgrounds, where the usual accent would disappear. */
  snow: "bg-on-night text-night hover:-translate-y-0.5 focus-visible:outline-on-night",
  plain: "text-muted hover:bg-accent-soft hover:text-ink",
};

export function buttonClass(variant: Variant = "primary", className?: string): string {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 py-2 text-center font-medium",
    "transition duration-200 ease-soft active:translate-y-0 active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-60 aria-busy:cursor-progress",
    variants[variant],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; busy?: boolean };

export function Button({ variant, busy = false, className, disabled, children, type = "button", ...props }: ButtonProps) {
  return (
    <button {...props} type={type} disabled={disabled || busy} aria-busy={busy} className={buttonClass(variant, className)}>
      {busy && (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, className, ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link {...props} className={buttonClass(variant, className)} />;
}
