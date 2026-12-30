"use client";

import { usePathname } from "next/navigation";
import { useApp } from "@/components/app-provider";
import { LogOutButton } from "@/components/profile/log-out-button";
import { DataProblem } from "./data-problem";
import { LanguageToggle } from "./language-toggle";
import { MobileMenu } from "./mobile-menu";
import { pages } from "./nav-links";
import { Sidebar } from "./sidebar";
import { SampleNote } from "./sample-note";
import { SourceNote } from "./source-note";
import { UserBadge } from "./user-badge";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t, data, state } = useApp();
  const path = usePathname();
  const page = pages.find((p) => p.href === path);
  return (
    <div className="flex min-h-dvh">
      <title>{page && page.key !== "overview" ? `${t.nav[page.key]} | ${t.appName}` : t.appName}</title>
      <a href="#main" className="sr-only z-30 rounded bg-white p-3 focus:not-sr-only focus:fixed focus:start-2 focus:top-2">
        {t.skip}
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-white print:static">
          {/* On phones the data note moves to a second line, so the name has room. */}
          <div className="flex min-h-16 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 sm:flex-nowrap sm:px-6">
            <div className="print:hidden"><MobileMenu /></div>
            {state && data.dataset ? <SourceNote /> : <span className="hidden flex-1 sm:block" />}
            <div className="min-w-0 flex-1 sm:flex-none print:hidden"><UserBadge /></div>
            <div className="flex shrink-0 gap-2 print:hidden"><LanguageToggle /><LogOutButton compact /></div>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 space-y-5 p-4 sm:p-6 print:p-0 print:pt-4">
          {/* These pages do not need the contracts, so they open even when they cannot be read. */}
          {page?.key === "profile" || page?.key === "users" ? children
            : !data.dataset ? <DataProblem />
            : !state ? <p role="status" className="py-24 text-center text-muted">{t.loading}</p>
            : <>{data.status !== "ready" && <SampleNote status={data.status} />}{children}</>}
        </main>
      </div>
    </div>
  );
}
