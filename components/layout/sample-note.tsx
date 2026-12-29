"use client";

import { useApp } from "@/components/app-provider";

/** Says that the figures on screen are made up and why. */
export function SampleNote({ status }: { status: "readOnly" | "empty" | "notConnected" }) {
  const { t } = useApp();
  return <p role="status" className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm print:hidden">{t.db[status]}</p>;
}
