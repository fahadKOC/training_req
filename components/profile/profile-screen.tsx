"use client";

import { useLang } from "@/components/lang-provider";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import type { ProfileResult } from "@/lib/types";
import { DeleteAccount } from "./delete-account";
import { LogOutButton } from "./log-out-button";
import { PhotoEditor } from "./photo-editor";
import { ProfileDetails } from "./profile-details";

export function ProfileScreen({ result }: { result: ProfileResult }) {
  const { t } = useLang();
  const p = t.profile;
  return (
    <>
      <PageHeader title={t.nav.profile} intro={p.intro} actions={<LogOutButton />} />
      {result.status === "ready" && (
        <Card title={t.photo.title} hint={t.photo.hint}><PhotoEditor profile={result.profile} /></Card>
      )}
      <Card title={p.details}>
        {result.status === "ready" ? <ProfileDetails profile={result.profile} />
          : <p role="alert" className="text-sm text-red-800">{p.loadFailed}</p>}
      </Card>
      <Card title={p.delete} hint={p.deleteHint}><DeleteAccount /></Card>
    </>
  );
}
