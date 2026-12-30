import "server-only";
import { getDb } from "./db";
import { photoUrl } from "./photos";
import { toRole, type AppUser } from "./types";

const PAGE = 1000;

/** Every user with their role, or null when they could not be read. Call it only for an admin. */
export async function loadUsers(): Promise<AppUser[] | null> {
  const db = getDb();
  if (!db) return null;
  const users: AppUser[] = [];
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: PAGE });
    if (error) {
      console.error("Reading the users failed:", error);
      return null;
    }
    for (const u of data.users) users.push({ id: u.id, email: u.email ?? "", name: "", role: null, blocked: false, photo: null });
    if (data.users.length < PAGE) break;
  }
  const byId = new Map(users.map((u) => [u.id, u]));
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db.from("profiles").select("id, name, role, blocked, photo").order("id").range(from, from + PAGE - 1);
    if (error) {
      console.error("Reading the profiles failed:", error);
      return null;
    }
    for (const p of data) {
      const user = byId.get(p.id);
      if (user) Object.assign(user, { name: p.name, role: toRole(p.role), blocked: p.blocked, photo: photoUrl(p.id, p.photo) });
    }
    if (data.length < PAGE) break;
  }
  // People waiting for a role come first.
  return users.sort((a, b) => Number(Boolean(a.role)) - Number(Boolean(b.role)) || a.email.localeCompare(b.email));
}
