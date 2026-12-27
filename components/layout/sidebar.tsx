"use client";

import { useApp } from "@/components/app-provider";
import { NavLinks } from "./nav-links";

/** The menu contents, shared by the fixed side menu and the phone menu. */
export function SidebarContent({ onNavigate, action }: { onNavigate?: () => void; action?: React.ReactNode }) {
  const { t } = useApp();
  return (
    <div className="flex h-full flex-col gap-6 bg-navy p-4 text-white">
      <div className="flex min-h-10 items-center justify-between gap-2 ps-3">
        <div>
          <p className="font-semibold">{t.appName}</p>
          <p className="text-xs text-slate-300">{t.system}</p>
        </div>
        {action}
      </div>
      <NavLinks onNavigate={onNavigate} />
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 lg:block print:hidden">
      <SidebarContent />
    </aside>
  );
}
