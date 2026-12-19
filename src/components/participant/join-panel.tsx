"use client";

import { comeBack, joinCircle } from "@/actions/participant";
import { CharacterFace } from "@/components/art/characters";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { useFormAction } from "@/components/ui/use-form-action";
import { formatMoment } from "@/lib/format";
import { AvatarPicker } from "./avatar-picker";
import { AVATARS, type Avatar } from "@/lib/avatars";
import type { ListedPerson } from "@/server/participant";

const pinProps = {
  name: "pin",
  inputMode: "numeric",
  maxLength: 6,
  autoComplete: "off",
  placeholder: "6 digits",
  className: "tracking-[0.25em] placeholder:tracking-normal",
} as const;

function JoinForm({ code, suggested }: { code: string; suggested: Avatar }) {
  const { result, submit, busy, typedValue } = useFormAction(joinCircle.bind(null, code));

  return (
    <form action={submit} noValidate className="grid gap-6">
      <TextField
        label="Your name"
        name="name"
        autoComplete="given-name"
        maxLength={40}
        hint="Use the name your group knows you by."
        defaultValue={typedValue("name")}
        error={result.fields?.name}
      />
      <TextField
        label="Your codename"
        name="codename"
        maxLength={40}
        hint="Shown in the participant list when the host turns on codenames."
        defaultValue={typedValue("codename")}
        error={result.fields?.codename}
      />
      <AvatarPicker initial={suggested} />
      <TextField
        {...pinProps}
        label="Choose a PIN"
        hint="You'll need it to come back, so pick one you'll remember."
        defaultValue={typedValue("pin")}
        error={result.fields?.pin}
      />
      {result.message && <Notice tone="error">{result.message}</Notice>}
      <Button type="submit" busy={busy} className="min-h-12 text-lg">
        Join the circle
      </Button>
    </form>
  );
}

function PinForm({ code, person, onBack, useCodenames }: { code: string; person: ListedPerson; onBack: () => void; useCodenames: boolean }) {
  const { result, submit, busy } = useFormAction(comeBack.bind(null, code));

  return (
    <form action={submit} noValidate className="grid gap-6">
      <input type="hidden" name="participantId" value={person.id} />
      {/* Shown before signing in: if someone else claimed this name after a reset, its owner can't get any further. */}
      {person.pinResetAt && !person.needsPin && (
        <Notice>
          This PIN was reset on {formatMoment(person.pinResetAt)}, and a new one was chosen. If that wasn&apos;t you, someone may have seen
          your match. Tell your group.
        </Notice>
      )}
      <TextField
        {...pinProps}
        type={person.needsPin ? "text" : "password"}
        label={person.needsPin ? "Choose a new PIN" : "Your PIN"}
        hint={person.needsPin ? "Your old PIN was reset. The one you enter now becomes yours." : "Forgot it? Ask your organizer to reset it."}
        error={result.fields?.pin}
        autoFocus
      />
      {result.message && <Notice tone="error">{result.message}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" busy={busy} className="min-h-12 grow text-lg">
          Continue
        </Button>
        <Button variant="plain" onClick={onBack} disabled={busy} className="min-h-12">
          Not {useCodenames ? person.codename : person.name}
        </Button>
      </div>
    </form>
  );
}

type Props = {
  code: string;
  people: ListedPerson[];
  canJoin: boolean;
  personId: string | undefined;
  onPick: (id: string | undefined) => void;
  useCodenames: boolean;
};

export function JoinPanel({ code, people, canJoin, personId, onPick, useCodenames }: Props) {
  const person = people.find(({ id }) => id === personId);

  if (person) {
    return (
      <section className="grid gap-6" aria-labelledby="pin-title">
        <div className="flex items-center gap-4">
          <CharacterFace avatar={person.avatar} className="hop w-20" />
          <h2 id="pin-title" className="text-2xl leading-tight font-semibold wrap-anywhere">
            Welcome back, {useCodenames ? person.codename : person.name}
          </h2>
        </div>
        <PinForm key={person.id} code={code} person={person} onBack={() => onPick(undefined)} useCodenames={useCodenames} />
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8">
      {canJoin && (
        <section className="grid grid-cols-1 gap-6" aria-labelledby="join-title">
          <h2 id="join-title" className="text-2xl font-semibold">
            Take your seat
          </h2>
          <JoinForm code={code} suggested={AVATARS[people.length % AVATARS.length]!} />
        </section>
      )}
      {people.length > 0 && (
        <section className="grid grid-cols-1 gap-4" aria-labelledby="back-title">
          <h2 id="back-title" className={canJoin ? "text-lg font-semibold" : "text-2xl font-semibold"}>
            {canJoin ? "Already joined? Tap your name" : "Tap your name"}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {people.map(({ id, name, codename, avatar }) => (
              <li key={id} className="max-w-full">
                <Button variant="quiet" onClick={() => onPick(id)} className="max-w-full py-1 pl-2 text-left wrap-anywhere">
                  <CharacterFace avatar={avatar} className="w-9" />
                  {useCodenames ? codename : name}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
