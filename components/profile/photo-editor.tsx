"use client";

import { useRef, useState, useTransition } from "react";
import { useLang } from "@/components/lang-provider";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { removePhoto, savePhoto } from "@/lib/photo-actions";
import { resizePhoto } from "@/lib/resize-photo";
import type { PhotoResult, Profile } from "@/lib/types";

/** The user's own photo, with buttons to add, change or remove it. */
export function PhotoEditor({ profile }: { profile: Profile }) {
  const { t } = useLang();
  const p = t.photo;
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<PhotoResult | null>(null);
  const [busy, start] = useTransition();
  const run = (work: () => Promise<PhotoResult>) => start(async () => {
    setResult(null);
    setResult(await work().catch(() => "failed" as const));
  });
  const upload = (file: File) => run(async () => {
    const photo = await resizePhoto(file);
    if (!photo) return "badPhoto";
    const form = new FormData();
    form.set("photo", photo, "photo.jpg");
    return savePhoto(form);
  });
  const bad = result === "failed" || result === "badPhoto";
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name={profile.name || profile.email} photo={profile.photo} className="size-24 text-3xl" />
      <div className="min-w-0 flex-1 basis-52 space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" icon="upload" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? t.db.saving : profile.photo ? p.change : p.add}
          </Button>
          {profile.photo && <Button disabled={busy} onClick={() => run(removePhoto)}>{p.remove}</Button>}
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label={p.add}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
            e.target.value = "";
          }} />
        <p className="text-xs text-muted">{p.limits}</p>
        <p role={bad ? "alert" : "status"} className={`text-sm ${bad ? "text-red-800" : "text-muted"}`}>{result && p[result]}</p>
      </div>
    </div>
  );
}
