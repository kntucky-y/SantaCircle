import { ShySanta } from "@/components/art/shy-santa";
import { Reveal } from "./reveal";

const ROWS = [
  { what: "Who you drew", who: "Only you, after your PIN" },
  { what: "Your wishlist", who: "You and the person who drew you" },
  { what: "Whether you added a wishlist", who: "Your organizer" },
  { what: "Your name", who: "Anyone with the group link" },
];

export function WhoSeesWhat() {
  return (
    <div className="grid gap-8 items-center md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
      <Reveal>
        <ShySanta />
      </Reveal>
      <div className="grid gap-8">
      <Reveal>
        <h2 className="text-3xl leading-tight font-semibold sm:text-4xl">Even the organizer can&apos;t peek</h2>
        <p className="mt-4 max-w-prose text-muted">
          The app never shows organizers the matches. If someone resets your PIN, you&apos;ll see that it happened.
        </p>
      </Reveal>
      <dl className="border-t border-line">
        {ROWS.map((row, index) => (
          <Reveal key={row.what} delay={index * 0.08} className="grid gap-x-6 border-b border-line py-4 sm:grid-cols-2">
            <dt className="text-lg font-medium">{row.what}</dt>
            <dd className="text-muted">{row.who}</dd>
          </Reveal>
        ))}
      </dl>
      </div>
    </div>
  );
}
