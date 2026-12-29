"use client";

import { useState } from "react";
import { useApp } from "@/components/app-provider";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/field";
import { saveNotes } from "@/lib/actions";
import type { Contract } from "@/lib/types";

/** The notes of one contract, with a button to save them. */
export function ContractNote({ contract }: { contract: Contract }) {
  const { t } = useApp();
  const saved = contract.notes ?? "";
  const [text, setText] = useState(saved);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const save = async () => {
    setStatus("saving");
    const ok = await saveNotes(contract.number, text).catch(() => false);
    setStatus(ok ? "saved" : "failed");
  };
  return (
    <div>
      <label className="block">
        <span className="mb-1 block text-sm"><bdi className="font-medium">{contract.title}</bdi>{" "}
          <bdi className="text-muted">({contract.number})</bdi></span>
        <textarea rows={3} dir="auto" value={text} className={controlClass} disabled={status === "saving"}
          onChange={(e) => { setText(e.target.value); setStatus("idle"); }} />
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Button disabled={status === "saving" || text.trim() === saved} onClick={save}>
          {status === "saving" ? t.db.saving : t.notes.save}
        </Button>
        <span role="status" className={`text-sm ${status === "failed" ? "text-red-800" : "text-muted"}`}>
          {status === "saved" ? t.notes.saved : status === "failed" ? t.db.notSaved : ""}
        </span>
      </div>
    </div>
  );
}
