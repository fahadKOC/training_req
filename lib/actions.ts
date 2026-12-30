"use server";

import { revalidatePath } from "next/cache";
import { getUser, isAdmin } from "./auth";
import { getDb } from "./db";
import { roles, type Contract, type Role } from "./types";

// Actions can be called without opening a screen, so each one checks the user itself.

/** Saves one Excel file: all of it, or nothing. Returns false when nothing was saved. */
export async function saveUpload(fileName: string, contracts: Contract[]) {
  if (!(await isAdmin())) return false;
  const db = getDb();
  if (!db || !contracts.length) return false;
  const { error } = await db.rpc("save_upload", { p_file_name: fileName, p_contracts: contracts });
  if (error) {
    console.error("Saving the upload failed:", error);
    return false;
  }
  revalidatePath("/", "layout");
  return true;
}

/** Gives a user a role. Returns false when nothing was saved. */
export async function saveRole(userId: string, role: Role) {
  const me = await getUser();
  // Changing your own role could leave the app without an admin.
  if (!me || me.id === userId || !roles.includes(role) || !(await isAdmin())) return false;
  const db = getDb();
  if (!db) return false;
  const { data, error } = await db.from("profiles").update({ role }).eq("id", userId).select("id");
  if (error) console.error("Saving the role failed:", error);
  if (error) return false;
  if (!data.length && !(await addProfile(db, userId, role))) return false;
  revalidatePath("/", "layout");
  return true;
}

/** Stops a user from entering, or lets them back in. Returns false when nothing was saved. */
export async function saveBlocked(userId: string, blocked: boolean) {
  const me = await getUser();
  // Blocking yourself could leave the app without an admin.
  if (!me || me.id === userId || typeof blocked !== "boolean" || !(await isAdmin())) return false;
  const db = getDb();
  if (!db) return false;
  const { data, error } = await db.from("profiles").update({ blocked }).eq("id", userId).select("id");
  if (error) console.error("Blocking or unblocking failed:", error);
  if (error || !data.length) return false;
  revalidatePath("/", "layout");
  return true;
}

/** An account made directly in Supabase has no profile yet. Its email stands in for the name. */
async function addProfile(db: NonNullable<ReturnType<typeof getDb>>, id: string, role: Role) {
  const { data } = await db.auth.admin.getUserById(id);
  if (!data.user?.email) return false;
  const { error } = await db.from("profiles").insert({ id, name: data.user.email.slice(0, 100), role });
  if (error) console.error("Adding the profile failed:", error);
  return !error;
}
