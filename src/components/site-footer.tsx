import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-muted sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex items-center gap-2">
            Made by
            <a
              href="https://github.com/kntucky-y"
              target="_blank"
              rel="noopener noreferrer"
              className="link-slide inline-flex items-center gap-1 font-medium text-ink hover:text-accent"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
              </svg>
              kntucky-y
              <span className="sr-only"> on GitHub (opens in a new tab)</span>
            </a>
          </p>
          <a
            href="https://ko-fi.com/kntucky"
            target="_blank"
            rel="noopener noreferrer"
            className="gift-tag inline-flex min-h-11 items-center gap-2 bg-gold py-2 pr-4 pl-7 font-medium text-on-gold transition duration-300 ease-soft active:scale-[0.98]"
          >
            <span aria-hidden="true" className="absolute top-1/2 left-2.5 size-2.5 -translate-y-1/2 rounded-full border-2 border-ribbon bg-canvas" />
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 2v2M10 2v2M14 2v2" />
              <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
            </svg>
            Send the maker a coffee
            <span className="sr-only"> on Ko-fi (opens in a new tab)</span>
          </a>
        </div>
        <nav aria-label="Legal" className="flex gap-6">
          <Link href="/privacy" className="link-slide hover:text-ink">
            Privacy
          </Link>
          <Link href="/terms" className="link-slide hover:text-ink">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
