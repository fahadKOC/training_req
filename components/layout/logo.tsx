"use client";

import { useApp } from "@/components/app-provider";

/** Shows public/koc-logo.(svg|png|webp), or a plain text name until that file is added. */
export function Logo({ src }: { src: string | null }) {
  const { t } = useApp();
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- size and format of the supplied logo are not known
    return <img src={src} alt={t.company} className="h-11 w-auto max-w-40 object-contain" />;
  }
  return (
    <span className="flex items-center gap-2">
      <span dir="ltr" className="rounded bg-navy px-2 py-1.5 text-sm font-semibold text-white">KOC</span>
      <span className="hidden text-sm font-medium sm:block">{t.company}</span>
    </span>
  );
}
