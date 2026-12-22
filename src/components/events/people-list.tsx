import { toAvatar } from "@/lib/avatars";
import { removePerson, resetPin } from "@/actions/events";
import { CharacterFace } from "@/components/art/characters";
import { ConfirmButton } from "@/components/ui/confirm-button";

export type Person = { id: string; name: string; avatar: string; has_pin: boolean; has_wishlist: boolean; has_codename: boolean };

export function PeopleList({ eventId, people, locked }: { eventId: string; people: Person[]; locked: boolean }) {
  if (people.length === 0) {
    return <p className="text-muted">Nobody yet. People show up here as they join. To take part yourself, open the link and join too.</p>;
  }

  return (
    <ul className="divide-y divide-line">
      {people.map((person) => (
        <li key={person.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <CharacterFace avatar={toAvatar(person.avatar)} className="w-11" />
            <div className="min-w-0">
              <p className="font-medium wrap-anywhere">{person.name}</p>
              <p className="flex flex-wrap gap-x-2 text-sm text-muted">
                <span>{person.has_wishlist ? "Wishlist added" : "No wishlist yet"}</span>
                <span>{person.has_codename ? "Codename set" : "No codename yet"}</span>
                {!person.has_pin && <span>Needs a new PIN</span>}
              </p>
            </div>
          </div>
          <div className="-mx-2 flex">
            {person.has_pin && (
              <ConfirmButton
                label="Reset PIN"
                accessibleLabel={`Reset PIN for ${person.name}`}
                variant="plain"
                className="px-2 text-sm"
                title={`Reset the PIN for ${person.name}?`}
                body="They're signed out everywhere and pick a new PIN next time they tap their name. They'll also see that it was reset, so only do this if they ask."
                confirmLabel="Reset PIN"
                action={resetPin.bind(null, eventId, person.id)}
              />
            )}
            {!locked && (
              <ConfirmButton
                label="Remove"
                accessibleLabel={`Remove ${person.name}`}
                variant="plain"
                className="px-2 text-sm"
                title={`Remove ${person.name}?`}
                body="Their wishlist goes too. They can join again with the link until names are drawn."
                confirmLabel="Remove"
                action={removePerson.bind(null, eventId, person.id)}
              />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
