import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { createSessionClient } from "./session";
import type { ProfileResult } from "./types";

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

/** The signed-in user's own profile. Database rules hide everyone else's. */
export async function loadProfile(): Promise<ProfileResult> {
  const [client, user] = await Promise.all([getSessionClient(), getUser()]);
  if (!client || !user) return { status: "failed" };
  const { data, error } = await client.from("profiles").select("name, note").eq("id", user.id).maybeSingle();
  if (error) {
    console.error("Reading the profile failed:", error);
    return { status: "failed" };
  }
  return { status: "ready", profile: { name: data?.name ?? "", email: user.email ?? "", note: data?.note ?? "" } };
}
