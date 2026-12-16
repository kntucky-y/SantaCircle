const QUESTIONS = [
  { q: "Does everyone need an account?", a: "No. Only the organizer signs in, with Google. Everyone else uses a name and a 6-digit PIN." },
  { q: "Can the organizer join in?", a: "Yes. Open the group link and take a seat like everyone else. Your match stays hidden on the organizer page." },
  { q: "What if someone drops out after the draw?", a: "The organizer can undo the draw, remove them and draw again. Everyone sees that names were redrawn." },
  { q: "What if I forget my PIN?", a: "Ask your organizer to reset it. Tap your name on the group link and choose a new one." },
  { q: "How many people can join?", a: "From 3 up to 100 in one circle." },
];

export function Questions() {
  return (
    <div className="border-t border-line">
      {QUESTIONS.map(({ q, a }) => (
        <details key={q} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-chip py-4 text-lg font-medium hover:text-accent [&::-webkit-details-marker]:hidden">
            {q}
            <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-muted transition-transform duration-200 ease-soft group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </summary>
          <p className="max-w-prose pb-6 text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}
