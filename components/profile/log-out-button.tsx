"use client";

import { useTransition } from "react";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-actions";

export function LogOutButton() {
  const { t } = useLang();
  const [busy, start] = useTransition();
  return (
    <Button icon="logout" disabled={busy} onClick={() => start(() => signOut())}>
      {busy ? t.auth.wait : t.profile.logOut}
    </Button>
  );
}
