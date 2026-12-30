"use client";

import { useLang } from "@/components/lang-provider";
import { LanguageToggle } from "@/components/layout/language-toggle";

/** The frame around the sign in and sign up screens. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex min-h-16 items-center justify-between gap-3 bg-navy px-4 text-white sm:px-6">
        <div>
          <p className="font-semibold">{t.appName}</p>
          <p className="text-xs text-slate-300">{t.system}</p>
        </div>
        <div className="rounded-md bg-white text-navy"><LanguageToggle /></div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-5 p-4 sm:p-6">{children}</main>
    </div>
  );
}
