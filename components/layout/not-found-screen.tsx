"use client";

import Link from "next/link";
import { useApp } from "@/components/app-provider";

export function NotFoundScreen() {
  const { t } = useApp();
  return (
    <div className="py-24 text-center">
      <h1 className="text-xl font-semibold">{t.notFound}</h1>
      <Link href="/" className="mt-4 inline-block font-medium text-brand underline">{t.backHome}</Link>
    </div>
  );
}
