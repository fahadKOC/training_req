import { redirect } from "next/navigation";
import { AppProvider } from "@/components/app-provider";
import { AppShell } from "@/components/layout/app-shell";
import { getRole } from "@/lib/auth";
import { loadData } from "@/lib/db";

/** Every screen that needs sign in. Contracts are only read for an admin or a user. */
export default async function SignedInLayout({ children }: { children: React.ReactNode }) {
  const role = await getRole();
  if (!role) redirect("/sign-in");
  const data = await loadData();
  return (
    <AppProvider data={data} isAdmin={role === "admin"}>
      <AppShell>{children}</AppShell>
    </AppProvider>
  );
}
