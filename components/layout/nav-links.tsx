"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/app-provider";
import { Icon } from "@/components/ui/icon";

export const pages = [
  { key: "overview", href: "/" },
  { key: "upload", href: "/upload" },
  { key: "reports", href: "/reports" },
  { key: "data", href: "/data" },
  { key: "settings", href: "/settings" },
  { key: "users", href: "/users" },
  { key: "profile", href: "/profile" },
] as const;

/** Pages that only an admin can open. The server checks this too. */
const adminOnly: string[] = ["upload", "users"];

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { t, isAdmin } = useApp();
  const path = usePathname();
  return (
    <nav aria-label={t.mainMenu}>
      <ul className="space-y-1">
        {pages.filter((p) => isAdmin || !adminOnly.includes(p.key)).map(({ key, href }) => {
          const current = path === href;
          return (
            <li key={key}>
              <Link href={href} onClick={onNavigate} aria-current={current ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm outline-white transition-colors ${
                  current ? "bg-brand font-medium text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
                <Icon name={key} />
                {t.nav[key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
