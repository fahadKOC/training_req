import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { photoUrl } from "./photos";
import { createSessionClient } from "./session";
import { toRole, type ProfileResult } from "./types";

export async function getSessionClient() {
  const store = await cookies();
  return createSessionClient({
    getAll: () => store.getAll(),
    setAll: (list) => {
      try {
        list.forEach(({ name, value, options }) => store.set(name, value, options));
      } catch {
        // Pages cannot write cookies. proxy.ts renews the session before they run.
      }
    },
  });
}

/** The signed-in user, checked with Supabase so a deleted account stops working at once. */
export const getUser = cache(async () => {
  const client = await getSessionClient();
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data.user;
});

/** The signed-in user's role, or null when they may not enter. Read each time, so changes apply at once. */
export const getRole = cache(async () => {
  const result = await loadProfile();
  return result.status === "ready" ? result.profile.role : null;
});

export const isAdmin = async () => (await getRole()) === "admin";

/** The signed-in user's own profile. Database rules hide everyone else's. */
export const loadProfile = cache(async (): Promise<ProfileResult> => {
  const [client, user] = await Promise.all([getSessionClient(), getUser()]);
  if (!client || !user) return { status: "failed" };
  const { data, error } = await client.from("profiles").select("name, role, blocked, photo").eq("id", user.id).maybeSingle();
  if (error) {
    console.error("Reading the profile failed:", error);
    return { status: "failed" };
  }
  return {
    status: "ready",
    profile: {
      name: data?.name ?? "", email: user.email ?? "",
      role: data?.blocked ? null : toRole(data?.role), photo: photoUrl(user.id, data?.photo),
    },
  };
});
