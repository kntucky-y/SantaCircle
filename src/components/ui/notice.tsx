import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A short message in place. Errors are announced right away, other notes when the reader is free. */
export function Notice({ tone = "info", children }: { tone?: "info" | "error"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-control px-4 py-3",
        tone === "error" ? "bg-danger-soft text-danger" : "bg-accent-soft text-ink",
      )}
    >
      {children}
    </div>
  );
}
