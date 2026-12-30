"use client";

import Link from "next/link";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import type { AuthErrorCode } from "@/lib/types";

/** The title, card, error message and buttons shared by sign in and sign up. */
export function AuthForm({ title, intro, submit, busy, error, action, other, children }: {
  title: string;
  intro: string;
  submit: string;
  busy: boolean;
  error?: AuthErrorCode;
  action: (form: FormData) => void;
  other: { text: string; link: string; href: string };
  children: React.ReactNode;
}) {
  const { t } = useLang();
  return (
    <>
      <title>{`${title} | ${t.appName}`}</title>
      <PageHeader title={title} intro={intro} />
      <Card>
        {/* The server checks the form, so messages are always in the chosen language. */}
        <form action={action} noValidate className="space-y-4">
          {children}
          {error && <p id="form-error" role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{t.auth.errors[error]}</p>}
          <Button type="submit" variant="primary" className="w-full" disabled={busy}>
            {busy ? t.auth.wait : submit}
          </Button>
        </form>
      </Card>
      <p className="text-center text-sm">
        {other.text}{" "}
        <Link href={other.href} className="inline-block py-2 font-medium text-brand underline">{other.link}</Link>
      </p>
    </>
  );
}
