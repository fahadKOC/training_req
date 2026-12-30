"use client";

import { useState, useTransition } from "react";
import { useLang } from "@/components/lang-provider";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { controlClass } from "@/components/ui/field";
import { saveRole } from "@/lib/actions";
import { roles, type AppUser, type Role } from "@/lib/types";
import { BlockUser } from "./block-user";
import { SetPassword } from "./set-password";

/** One user, with a list to choose their role and a button to save it. */
export function UserRow({ user, isMe }: { user: AppUser; isMe: boolean }) {
  const { t } = useLang();
  const u = t.users;
  const [role, setRole] = useState<Role | "">(user.role ?? "");
  const [status, setStatus] = useState<"idle" | "saved" | "failed">("idle");
  const [busy, start] = useTransition();
  const save = () => start(async () => {
    if (!role) return;
    const ok = await saveRole(user.id, role).catch(() => false);
    setStatus(ok ? "saved" : "failed");
  });
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={user.name || user.email} photo={user.photo} className="size-10 text-sm" />
        <div className="min-w-0 text-sm wrap-anywhere">
          <p className="font-medium">
            <bdi>{user.name || "–"}</bdi>
            {user.blocked && <span className="ms-2 inline-block rounded bg-red-50 px-2 py-0.5 text-xs text-red-800">{t.block.badge}</span>}
          </p>
          <p className="text-muted"><bdi>{user.email}</bdi></p>
        </div>
      </div>
      {/* Admins cannot change their own role, so there is always at least one admin. */}
      {isMe ? <p className="text-sm">{user.role && t.roles[user.role]} <span className="text-muted">({u.you})</span></p> : (
        <div className="flex flex-wrap items-center gap-2">
          <span role="status" className={`text-sm ${status === "failed" ? "text-red-800" : "text-muted"}`}>
            {status === "saved" ? u.saved : status === "failed" ? t.db.notSaved : ""}
          </span>
          <select aria-label={u.roleOf(user.name || user.email)} className={`${controlClass} w-auto!`} value={role} disabled={busy}
            onChange={(e) => { setRole(e.target.value as Role); setStatus("idle"); }}>
            {!user.role && <option value="" disabled>{u.noRole}</option>}
            {roles.map((r) => <option key={r} value={r}>{t.roles[r]}</option>)}
          </select>
          <Button disabled={busy || !role || role === user.role} onClick={save}>{busy ? t.db.saving : u.save}</Button>
          <SetPassword user={user} />
          {/* Someone waiting for a role cannot enter anyway. */}
          {(user.role || user.blocked) && <BlockUser user={user} />}
        </div>
      )}
    </li>
  );
}
