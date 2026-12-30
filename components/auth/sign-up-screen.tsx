"use client";

import { useActionState } from "react";
import { useLang } from "@/components/lang-provider";
import { TextAreaField, TextField } from "@/components/ui/field";
import { signUp } from "@/lib/auth-actions";
import { AuthForm } from "./auth-form";

export function SignUpScreen() {
  const { t } = useLang();
  const a = t.auth;
  const [{ error, values }, action, busy] = useActionState(signUp, {});
  return (
    <AuthForm title={a.signUp} intro={a.signUpIntro} submit={a.signUp} busy={busy} error={error} action={action}
      other={{ text: a.haveAccount, link: a.signIn, href: "/sign-in" }}>
      <TextField label={a.name} hint={a.nameHint} name="name" dir="auto" autoComplete="off" maxLength={100} required
        defaultValue={values?.name} invalid={error === "badName"} />
      <TextField label={a.email} name="email" type="email" dir="ltr" autoComplete="email" required
        defaultValue={values?.email} invalid={error === "badEmail" || error === "emailUsed"} />
      <TextField label={a.password} hint={a.passwordHint} name="password" type="password" dir="ltr"
        autoComplete="new-password" required invalid={error === "weakPassword"} />
      <TextAreaField label={a.noteOptional} name="note" dir="auto" rows={3} maxLength={1000}
        defaultValue={values?.note} invalid={error === "longNote"} />
    </AuthForm>
  );
}
