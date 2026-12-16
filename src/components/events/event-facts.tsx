import { formatBudget, formatDate } from "@/lib/format";

type Props = { exchange_date: string | null; budget_amount: number | null; currency: string; note: string | null };

/** The date, budget and note, the same way for organizers and everyone else. */
export function EventFacts({ exchange_date, budget_amount, currency, note }: Props) {
  if (!exchange_date && budget_amount === null && !note) return null;

  return (
    <div className="grid gap-2 text-muted">
      {(exchange_date || budget_amount !== null) && (
        <ul className="flex flex-wrap gap-2">
          {exchange_date && <li className="rounded-chip bg-accent-soft px-3 py-1 text-ink">{formatDate(exchange_date)}</li>}
          {budget_amount !== null && (
            <li className="rounded-chip bg-gold px-3 py-1 text-on-gold">{formatBudget(budget_amount, currency)} budget</li>
          )}
        </ul>
      )}
      {note && <p className="max-w-prose whitespace-pre-line wrap-anywhere">{note}</p>}
    </div>
  );
}
