"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useApp } from "@/components/app-provider";
import { getHijri, requestHijri, subscribeHijri } from "@/lib/hijri";

/** A Gregorian date with its Hijri date underneath. */
export function DateWithHijri({ iso }: { iso: string }) {
  const { t, f } = useApp();
  const hijri = useSyncExternalStore(subscribeHijri, () => getHijri(iso), () => undefined);
  useEffect(() => requestHijri(iso), [iso]);
  return (
    <>
      <span className="block whitespace-nowrap">{f.date(iso)}</span>
      <span className="block text-xs text-muted">
        {!hijri ? t.hijri.loading : hijri === "failed" ? t.hijri.failed : f.hijri(hijri)}
      </span>
    </>
  );
}
