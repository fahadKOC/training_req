"use client";

import { useLang } from "@/components/lang-provider";
import type { Profile } from "@/lib/types";

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="gap-4 py-3 first:pt-0 last:pb-0 sm:grid sm:grid-cols-[10rem_1fr]">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-sm wrap-anywhere">
        {children}
        {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      </dd>
    </div>
  );
}

export function ProfileDetails({ profile }: { profile: Profile }) {
  const { t } = useLang();
  const a = t.auth;
  return (
    <dl className="divide-y divide-line">
      <Row label={a.name}><bdi>{profile.name || "–"}</bdi></Row>
      <Row label={a.email}><bdi>{profile.email}</bdi></Row>
      <Row label={a.password} hint={t.profile.passwordHint}><span aria-hidden>••••••••</span></Row>
      <Row label={a.note}><bdi className="whitespace-pre-wrap">{profile.note || t.profile.noNote}</bdi></Row>
    </dl>
  );
}
