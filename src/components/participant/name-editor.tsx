"use client";

import { updateParticipantNames } from "@/actions/participant";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { useFormAction } from "@/components/ui/use-form-action";

export function NameEditor({ code, name, codename }: { code: string; name: string; codename: string }) {
  const { result, submit, busy, typedValue } = useFormAction(updateParticipantNames.bind(null, code));
  return (
    <details className="group rounded-card border border-line p-4">
      <summary className="w-fit cursor-pointer font-medium text-accent underline-offset-4 hover:underline">Edit your names</summary>
      <form action={submit} noValidate className="mt-4 grid gap-4">
        <TextField label="Real name" name="name" maxLength={40} defaultValue={typedValue("name") ?? name} error={result.fields?.name} />
        <TextField label="Codename" name="codename" maxLength={40} defaultValue={typedValue("codename") ?? codename} error={result.fields?.codename} />
        {result.message && <Notice tone={result.ok ? "info" : "error"}>{result.message}</Notice>}
        <Button type="submit" busy={busy} className="justify-self-start">Save names</Button>
      </form>
    </details>
  );
}
