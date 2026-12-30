"use client";

import { useTransition } from "react";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-actions";

/** With compact, phones show only the icon. Screen readers still read the words. */
export function LogOutButton({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const [busy, start] = useTransition();
  return (
    <Button icon="logout" className={compact ? "max-sm:px-3" : ""} disabled={busy} onClick={() => start(() => signOut())}>
      <span className={compact ? "max-sm:sr-only" : ""}>{busy ? t.auth.wait : t.profile.logOut}</span>
    </Button>
  );
}
