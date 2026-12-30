"use client";

import { useActionState } from "react";
import { useLang } from "@/components/lang-provider";
import { TextField } from "@/components/ui/field";
import { signIn } from "@/lib/auth-actions";
import { AuthForm } from "./auth-form";

export function SignInScreen() {
  const { t } = useLang();
  const a = t.auth;
  const [state, action, busy] = useActionState(signIn, {});
  const invalid = state.error === "wrongLogin" || state.error === "missingLogin";
  return (
    // Browsers ignore "off" for passwords. "new-password" stops them filling in a saved one.
    <AuthForm title={a.signIn} intro={a.signInIntro} submit={a.signIn} busy={busy} error={state.error} action={action}
      other={{ text: a.noAccount, link: a.signUp, href: "/sign-up" }}>
      <TextField label={a.email} name="email" type="email" dir="ltr" autoComplete="off" required
        defaultValue={state.values?.email} invalid={invalid} />
      <TextField label={a.password} name="password" type="password" dir="ltr" autoComplete="new-password" required
        invalid={invalid} />
    </AuthForm>
  );
}
