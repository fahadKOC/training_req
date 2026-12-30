"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionClient, getRole, getUser, isAdmin } from "./auth";
import { getDb } from "./db";
import { deletePhotoFile } from "./photos";
import { toRole, type AuthErrorCode, type AuthFormState, type SetPasswordResult } from "./types";

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

/** Supabase cannot store passwords longer than 72 bytes. */
const isGoodLength = (password: string) => password.length >= 8 && Buffer.byteLength(password) <= 72;

function errorCode(code: string | undefined): AuthErrorCode {
  switch (code) {
    case "invalid_credentials": return "wrongLogin";
    case "email_exists":
    case "user_already_exists": return "emailUsed";
    case "email_address_invalid": return "badEmail";
    case "weak_password": return "weakPassword";
    case "over_request_rate_limit": return "tooMany";
    default: return "failed";
  }
}

export async function signIn(_: AuthFormState, form: FormData): Promise<AuthFormState> {
  const email = text(form, "email").trim();
  const password = text(form, "password");
  const fail = (error: AuthErrorCode): AuthFormState => ({ error, values: { email } });
  if (!email || !password) return fail("missingLogin");

  const client = await getSessionClient();
  if (!client) return fail("notConnected");
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) return fail(errorCode(error.code));
  // Only people whose role is admin or user, and who are not blocked, may enter.
  const profile = await client.from("profiles").select("role, blocked").eq("id", data.user.id).maybeSingle();
  if (profile.error || profile.data?.blocked || !toRole(profile.data?.role)) {
    if (profile.error) console.error("Reading the role failed:", profile.error);
    await client.auth.signOut({ scope: "local" });
    return fail(profile.error ? "failed" : profile.data?.blocked ? "blocked" : "noRole");
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUp(_: AuthFormState, form: FormData): Promise<AuthFormState> {
  const name = text(form, "name").trim();
  const email = text(form, "email").trim();
  const password = text(form, "password");
  const fail = (error: AuthErrorCode): AuthFormState => ({ error, values: { name, email } });
  if (!name || name.length > 100) return fail("badName");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("badEmail");
  if (!isGoodLength(password)) return fail("weakPassword");

  // Public sign up is off in Supabase, so accounts can only be made here, with the secret key.
  const db = getDb();
  if (!db) return fail("notConnected");
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    const code = errorCode(error.code);
    if (code === "failed") console.error("Creating the account failed:", error);
    return fail(code);
  }
  // Everyone starts without a role and cannot enter until an admin gives one on the users page.
  const saved = await db.from("profiles").insert({ id: data.user.id, name, role: null });
  if (saved.error) {
    console.error("Saving the profile failed:", saved.error);
    // Do not leave an account without a profile.
    const undo = await db.auth.admin.deleteUser(data.user.id);
    if (undo.error) console.error("Removing the unfinished account failed:", undo.error);
    return fail("failed");
  }
  return { done: true };
}

/**
 * Lets an admin set a new password for someone else, which also signs that person out everywhere.
 * It takes a form because the development log prints plain values, and a password must not end up there.
 */
export async function setPassword(form: FormData): Promise<SetPasswordResult> {
  const userId = text(form, "userId");
  const password = text(form, "password");
  const me = await getUser();
  if (!me || !userId || me.id === userId || !(await isAdmin())) return "failed";
  if (!isGoodLength(password)) return "weakPassword";
  const db = getDb();
  if (!db) return "failed";
  const { error } = await db.auth.admin.updateUserById(userId, { password });
  if (!error) return "saved";
  if (errorCode(error.code) === "weakPassword") return "weakPassword";
  console.error("Setting the password failed:", error);
  return "failed";
}

/** Signs out of this browser only. */
export async function signOut(): Promise<never> {
  const client = await getSessionClient();
  await client?.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/sign-in");
}

/** Deletes the signed-in user, their profile and their photo. Contracts stay. Returns why when nothing was deleted. */
export async function deleteAccount(): Promise<"failed" | "lastAdmin"> {
  const user = await getUser();
  if (!user || !(await getRole())) redirect("/sign-in");
  const db = getDb();
  if (!db) return "failed";
  // Without an admin, nobody could upload files or give roles.
  if (await isAdmin()) {
    const { count, error } = await db.from("profiles").select("id", { count: "exact", head: true })
      .eq("role", "admin").eq("blocked", false).neq("id", user.id);
    if (error) return "failed";
    if (!count) return "lastAdmin";
  }
  const { data: profile } = await db.from("profiles").select("photo").eq("id", user.id).maybeSingle();
  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("Deleting the account failed:", error);
    return "failed";
  }
  await deletePhotoFile(db, profile?.photo);
  return signOut();
}
