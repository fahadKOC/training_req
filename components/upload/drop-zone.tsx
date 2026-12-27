"use client";

import { useRef, useState } from "react";
import { useApp } from "@/components/app-provider";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function DropZone({ busy, onFile }: { busy: boolean; onFile: (file: File) => void }) {
  const { t } = useApp();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (files: FileList | null) => {
    if (files?.[0] && !busy) onFile(files[0]);
  };
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      className={`flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-10 text-center ${over ? "border-brand bg-blue-50" : "border-slate-300 bg-white"}`}>
      <Icon name="upload" className="size-8 text-brand" />
      <p className="font-medium">{t.upload.drop}</p>
      <p className="text-sm text-muted">{t.upload.or}</p>
      <Button variant="primary" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? t.upload.reading : t.upload.choose}
      </Button>
      <input ref={input} type="file" accept=".xlsx" hidden aria-label={t.upload.choose}
        onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      <p className="mt-2 text-sm text-muted">{t.upload.limits}</p>
      <p className="text-sm text-muted">{t.upload.privacy}</p>
    </div>
  );
}
