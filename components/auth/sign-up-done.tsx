"use client";

import Link from "next/link";
import { useLang } from "@/components/lang-provider";
import { Card } from "@/components/ui/card";

/** Shown after sign up: the account exists, but an admin must give it a role first. */
export function SignUpDone() {
  const { t } = useLang();
  const a = t.auth;
  return (
    <div role="status">
      <title>{`${a.signUp} | ${t.appName}`}</title>
      <Card title={a.doneTitle}>
        <p className="text-sm">{a.doneText}</p>
        <Link href="/sign-in" className="mt-3 inline-block py-2 text-sm font-medium text-brand underline">{a.signIn}</Link>
      </Card>
    </div>
  );
}
