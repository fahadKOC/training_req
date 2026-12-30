"use client";

import { useId, useRef, useState, useTransition } from "react";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { dialogClass } from "@/components/ui/dialog";
import { saveBlocked } from "@/lib/actions";
import type { AppUser } from "@/lib/types";

/** Lets an admin stop someone from entering, after a question, or let them back in. */
export function BlockUser({ user }: { user: AppUser }) {
  const { t } = useLang();
  const b = t.block;
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  const [busy, start] = useTransition();
  const save = (blocked: boolean) => start(async () => {
    const ok = await saveBlocked(user.id, blocked).catch(() => false);
    setFailed(!ok);
    if (ok) dialog.current?.close();
  });
  const ask = () => {
    setFailed(false);
    dialog.current?.showModal();
  };
  const problem = failed && <p role="alert" className="text-sm text-red-800">{t.db.notSaved}</p>;
  return (
    <>
      {user.blocked ? (
        <>
          <Button disabled={busy} onClick={() => save(false)}>{busy ? t.db.saving : b.unblock}</Button>
          {problem}
        </>
      ) : <Button className="text-red-800!" onClick={ask}>{b.block}</Button>}
      <dialog ref={dialog} aria-labelledby={titleId} className={dialogClass} onCancel={(e) => busy && e.preventDefault()}>
        <h2 id={titleId} className="font-semibold">{b.title}</h2>
        <p className="mt-1 text-sm text-muted wrap-anywhere"><bdi>{user.name || user.email}</bdi></p>
        <p className="my-3 text-sm">{b.text}</p>
        {problem}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button autoFocus disabled={busy} onClick={() => dialog.current?.close()}>{b.cancel}</Button>
          <Button variant="danger" disabled={busy} onClick={() => save(true)}>{busy ? t.db.saving : b.confirm}</Button>
        </div>
      </dialog>
    </>
  );
}
