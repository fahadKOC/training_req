"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp, useReport } from "@/components/app-provider";
import { PageHeader } from "@/components/ui/page-header";
import { saveUpload } from "@/lib/actions";
import { parseExcel, type ParseResult } from "@/lib/excel";
import { DropZone } from "./drop-zone";
import { FileLayout } from "./file-layout";
import { FilePreview } from "./file-preview";
import { IssueList } from "./issue-list";

export function UploadScreen() {
  const { t } = useApp();
  const { resetFilters } = useReport();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notSaved, setNotSaved] = useState(false);
  const [result, setResult] = useState<{ fileName: string; parsed: ParseResult } | null>(null);

  const read = async (file: File) => {
    setBusy(true);
    setNotSaved(false);
    setResult(null);
    let parsed: ParseResult;
    try {
      parsed = await parseExcel(file);
    } catch {
      parsed = { ok: false, issues: [{ code: "unreadable" }] };
    }
    setResult({ fileName: file.name, parsed });
    setBusy(false);
  };

  const parsed = result?.parsed;
  const use = async () => {
    if (!parsed?.ok || !result) return;
    setBusy(true);
    setNotSaved(false);
    const ok = await saveUpload(result.fileName, parsed.dataset.contracts).catch(() => false);
    setBusy(false);
    if (!ok) return setNotSaved(true);
    resetFilters();
    router.push("/");
  };

  return (
    <>
      <PageHeader title={t.nav.upload} intro={t.upload.intro} />
      {notSaved && <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm">{t.db.notSaved}</p>}
      {parsed?.ok ? (
        <FilePreview dataset={parsed.dataset} ignored={parsed.ignored} busy={busy} onUse={use} onCancel={() => { setResult(null); setNotSaved(false); }} />
      ) : (
        <>
          {parsed && result && <IssueList fileName={result.fileName} issues={parsed.issues} />}
          <DropZone busy={busy} onFile={read} />
        </>
      )}
      <FileLayout />
    </>
  );
}
