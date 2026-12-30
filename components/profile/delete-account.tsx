"use client";

import { useRef, useState, useTransition } from "react";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { deleteAccount } from "@/lib/auth-actions";

/** The delete button and the question it asks first. */
export function DeleteAccount() {
  const { t } = useLang();
  const p = t.profile;
  const dialog = useRef<HTMLDialogElement>(null);
  const [problem, setProblem] = useState<"failed" | "lastAdmin" | null>(null);
  const [busy, start] = useTransition();
  const ask = () => {
    setProblem(null);
    dialog.current?.showModal();
  };
  // On success the server opens the sign in page, so only a failure comes back here.
  const remove = () => start(async () => setProblem(await deleteAccount()));
  return (
    <>
      <Button variant="danger" onClick={ask}>{p.delete}</Button>
      <dialog ref={dialog} aria-labelledby="delete-title" onCancel={(e) => busy && e.preventDefault()}
        className="m-auto w-full max-w-[min(26rem,calc(100vw-2rem))] rounded-lg p-5 text-navy backdrop:bg-navy/50">
        <h2 id="delete-title" className="font-semibold">{p.confirmTitle}</h2>
        <p className="mt-2 text-sm">{p.confirmText}</p>
        {problem && <p role="alert" className="mt-3 text-sm text-red-800">{problem === "lastAdmin" ? p.lastAdmin : p.deleteFailed}</p>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button autoFocus disabled={busy} onClick={() => dialog.current?.close()}>{p.cancel}</Button>
          <Button variant="danger" disabled={busy} onClick={remove}>{busy ? t.auth.wait : p.confirm}</Button>
        </div>
      </dialog>
    </>
  );
}
