import { redirect } from "next/navigation";
import { AppProvider } from "@/components/app-provider";
import { AppShell } from "@/components/layout/app-shell";
import { getUser } from "@/lib/auth";
import { loadData } from "@/lib/db";

/** Every screen that needs sign in. Contracts are only read once the user is known. */
export default async function SignedInLayout({ children }: { children: React.ReactNode }) {
  if (!(await getUser())) redirect("/sign-in");
  const data = await loadData();
  return (
    <AppProvider data={data}>
      <AppShell>{children}</AppShell>
    </AppProvider>
  );
}
