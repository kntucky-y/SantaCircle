import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-muted sm:px-6">
        <p>SantaCircle</p>
        <Link href="/privacy" className="link-slide hover:text-ink">
          Privacy
        </Link>
      </div>
    </footer>
  );
}
