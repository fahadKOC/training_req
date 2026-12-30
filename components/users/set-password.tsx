"use client";

import { useId, useRef, useState, useTransition } from "react";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { dialogClass } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { setPassword } from "@/lib/auth-actions";
import type { AppUser, SetPasswordResult } from "@/lib/types";

/** Lets an admin choose a new password for someone who forgot theirs. */
export function SetPassword({ user }: { user: AppUser }) {
  const { t } = useLang();
  const p = t.setPassword;
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<SetPasswordResult | null>(null);
  const [busy, start] = useTransition();
  const saved = result === "saved";
  const open = () => {
    setResult(null);
    dialog.current?.showModal();
  };
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    start(async () => setResult(await setPassword(data).catch(() => "failed" as const)));
  };
  return (
    <>
      <Button onClick={open}>{p.button}</Button>
      {/* Clearing the form on close means the password does not stay on the page. */}
      <dialog ref={dialog} aria-labelledby={titleId} className={dialogClass}
        onCancel={(e) => busy && e.preventDefault()} onClose={() => form.current?.reset()}>
        <h2 id={titleId} className="font-semibold">{p.title}</h2>
        <p className="mt-1 text-sm text-muted wrap-anywhere"><bdi>{user.name || user.email}</bdi></p>
        <form ref={form} onSubmit={submit} noValidate className="mt-4 space-y-4">
          <input type="hidden" name="userId" value={user.id} />
          {!saved && (
            // The admin has to pass the password on, so it is shown while typing.
            <TextField label={p.label} hint={p.hint} name="password" dir="ltr" autoComplete="off" autoCapitalize="none"
              spellCheck={false} autoFocus readOnly={busy} invalid={result === "weakPassword"} />
          )}
          {result && (
            <p role={saved ? "status" : "alert"} className={`text-sm ${saved ? "" : "text-red-800"}`}>
              {saved ? p.saved : result === "weakPassword" ? t.auth.errors.weakPassword : p.failed}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button disabled={busy} onClick={() => dialog.current?.close()}>{saved ? p.close : p.cancel}</Button>
            {!saved && <Button type="submit" variant="primary" disabled={busy}>{busy ? t.db.saving : p.save}</Button>}
          </div>
        </form>
      </dialog>
    </>
  );
}
