import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { getRole } from "@/lib/auth";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getRole()) redirect("/");
  return <AuthShell>{children}</AuthShell>;
}
