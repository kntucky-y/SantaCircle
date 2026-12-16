import { SiteHeader } from "@/components/site-header";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-md justify-items-start gap-6 px-4 py-12 sm:py-24">
        <div className="grid gap-2">
          <h1 className="text-3xl leading-tight font-semibold">We can&apos;t find that page</h1>
          <p className="text-muted">
            If someone sent you a group link, check that you copied all of it. The organizer may also have deleted the circle.
          </p>
        </div>
        <ButtonLink href="/" variant="quiet">
          Go to the homepage
        </ButtonLink>
      </main>
    </>
  );
}
