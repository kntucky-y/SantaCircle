export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-semibold">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <path d="M16 5 25.5 21.5H6.5Z" fill="none" stroke="var(--ribbon)" strokeWidth="1.75" strokeLinejoin="round" />
        <circle cx="16" cy="6" r="4.5" fill="var(--accent)" />
        <circle cx="25.5" cy="22" r="4.5" fill="var(--gold)" />
        <circle cx="6.5" cy="22" r="4.5" fill="var(--ribbon)" />
      </svg>
      SantaCircle
    </span>
  );
}
