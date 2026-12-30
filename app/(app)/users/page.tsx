import { notFound } from "next/navigation";
import { UsersScreen } from "@/components/users/users-screen";
import { getUser, isAdmin } from "@/lib/auth";
import { loadUsers } from "@/lib/users";

export default async function Page() {
  if (!(await isAdmin())) notFound();
  const [users, me] = await Promise.all([loadUsers(), getUser()]);
  return <UsersScreen users={users} myId={me?.id ?? ""} />;
}
