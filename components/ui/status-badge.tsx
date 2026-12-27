"use client";

import { useApp } from "@/components/app-provider";
import type { Status } from "@/lib/types";
import { Icon, type IconName } from "./icon";

const looks: Record<Status, { icon: IconName; className: string }> = {
  active: { icon: "check", className: "bg-emerald-50 text-emerald-800" },
  expiring: { icon: "alert", className: "bg-amber-50 text-amber-900" },
  expired: { icon: "stop", className: "bg-red-50 text-red-800" },
  upcoming: { icon: "clock", className: "bg-slate-100 text-slate-700" },
};

export function StatusBadge({ status }: { status: Status }) {
  const { t } = useApp();
  const { icon, className } = looks[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap ${className}`}>
      <Icon name={icon} className="size-3.5" />
      {t.status[status]}
    </span>
  );
}
