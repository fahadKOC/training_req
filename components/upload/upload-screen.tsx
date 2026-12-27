"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp, useReport } from "@/components/app-provider";
import { PageHeader } from "@/components/ui/page-header";
import { parseExcel, type ParseResult } from "@/lib/excel";
import { setState } from "@/lib/store";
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
  const use = () => {
    if (!parsed?.ok) return;
    resetFilters();
    if (setState({ dataset: parsed.dataset })) return router.push("/");
    setResult(null);
    setNotSaved(true);
  };

  return (
    <>
      <PageHeader title={t.nav.upload} intro={t.upload.intro} />
      {notSaved && <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm">{t.upload.notSaved}</p>}
      {parsed?.ok ? (
        <FilePreview dataset={parsed.dataset} ignored={parsed.ignored} onUse={use} onCancel={() => setResult(null)} />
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
