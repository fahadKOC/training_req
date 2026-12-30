"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionClient, getUser } from "./auth";
import { getDb } from "./db";
import type { AuthErrorCode, AuthFormState } from "./types";

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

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
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return fail(errorCode(error.code));
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUp(_: AuthFormState, form: FormData): Promise<AuthFormState> {
  const name = text(form, "name").trim();
  const email = text(form, "email").trim();
  const note = text(form, "note").trim();
  const password = text(form, "password");
  const fail = (error: AuthErrorCode): AuthFormState => ({ error, values: { name, email, note } });
  if (!name || name.length > 100) return fail("badName");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("badEmail");
  // Supabase cannot store passwords longer than 72 bytes.
  if (password.length < 8 || Buffer.byteLength(password) > 72) return fail("weakPassword");
  if (note.length > 1000) return fail("longNote");

  // Public sign up is off in Supabase, so accounts can only be made here, with the secret key.
  const db = getDb();
  const client = await getSessionClient();
  if (!db || !client) return fail("notConnected");
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    const code = errorCode(error.code);
    if (code === "failed") console.error("Creating the account failed:", error);
    return fail(code);
  }
  const saved = await db.from("profiles").insert({ id: data.user.id, name, note: note || null });
  if (saved.error) {
    console.error("Saving the profile failed:", saved.error);
    // Do not leave an account without a profile.
    const undo = await db.auth.admin.deleteUser(data.user.id);
    if (undo.error) console.error("Removing the unfinished account failed:", undo.error);
    return fail("failed");
  }
  const session = await client.auth.signInWithPassword({ email, password });
  revalidatePath("/", "layout");
  redirect(session.error ? "/sign-in" : "/");
}

/** Signs out of this browser only. */
export async function signOut() {
  const client = await getSessionClient();
  await client?.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/sign-in");
}

/** Deletes the signed-in user and their profile. Contracts stay. Returns false when nothing was deleted. */
export async function deleteAccount() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  const db = getDb();
  if (!db) return false;
  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("Deleting the account failed:", error);
    return false;
  }
  return signOut();
}
