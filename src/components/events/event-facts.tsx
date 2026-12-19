import { formatBudget, formatDate } from "@/lib/format";

type Props = { exchange_date: string | null; budget_min: number | null; budget_max: number | null; currency: string; note: string | null };

/** The date, budget and note, the same way for organizers and everyone else. */
export function EventFacts({ exchange_date, budget_min, budget_max, currency, note }: Props) {
  if (!exchange_date && budget_min === null && !note) return null;

  return (
    <div className="grid gap-2 text-muted">
      {(exchange_date || budget_min !== null) && (
        <ul className="flex flex-wrap gap-2">
          {exchange_date && <li className="rounded-chip bg-accent-soft px-3 py-1 text-ink">{formatDate(exchange_date)}</li>}
          {budget_min !== null && (
            <li className="rounded-chip bg-gold px-3 py-1 text-on-gold">
              {formatBudget(budget_min, currency)}{budget_max === budget_min ? "" : budget_max !== null ? `–${formatBudget(budget_max, currency)}` : "+"} budget
            </li>
          )}
        </ul>
      )}
      {note && <p className="max-w-prose whitespace-pre-line wrap-anywhere">{note}</p>}
    </div>
  );
}
