"use client";

import { useLang } from "@/components/lang-provider";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import type { AppUser } from "@/lib/types";
import { UserRow } from "./user-row";

/** Where an admin gives each user a role. */
export function UsersScreen({ users, myId }: { users: AppUser[] | null; myId: string }) {
  const { t } = useLang();
  const u = t.users;
  return (
    <>
      <PageHeader title={t.nav.users} intro={u.intro} />
      <Card title={u.title} hint={u.hint}>
        {users ? (
          <ul className="divide-y divide-line">
            {users.map((user) => <UserRow key={user.id} user={user} isMe={user.id === myId} />)}
          </ul>
        ) : <p role="alert" className="text-sm text-red-800">{u.loadFailed}</p>}
      </Card>
    </>
  );
}
