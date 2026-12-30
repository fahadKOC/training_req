"use client";

import Link from "next/link";
import { useApp } from "@/components/app-provider";
import { Avatar } from "@/components/ui/avatar";

/** The signed-in person's photo and name, at the top of every screen. Opens the profile. */
export function UserBadge() {
  const { t, me } = useApp();
  const name = me.name || me.email;
  return (
    <Link href="/profile" title={t.nav.profile} className="flex min-h-10 min-w-0 items-center gap-2 rounded-md pe-2 text-sm font-medium hover:bg-slate-50">
      <Avatar name={name} photo={me.photo} />
      <bdi className="max-w-40 truncate">{name}</bdi>
    </Link>
  );
}
