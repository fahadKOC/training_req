"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getRole, getUser } from "./auth";
import { getDb } from "./db";
import { deletePhotoFile, photoBucket } from "./photos";
import type { PhotoResult } from "./types";

// The bucket has the same limit. The browser makes photos much smaller than this before sending them.
const MAX_BYTES = 1024 * 1024;

/** Points the signed-in user's profile at a photo, or at none, and removes the file it replaces. */
async function changePhoto(db: NonNullable<ReturnType<typeof getDb>>, userId: string, photo: string | null) {
  const old = await db.from("profiles").select("photo").eq("id", userId).single();
  if (old.error) return false;
  const { data, error } = await db.from("profiles").update({ photo }).eq("id", userId).select("id");
  if (error || !data.length) return false;
  await deletePhotoFile(db, old.data.photo);
  revalidatePath("/", "layout");
  return true;
}

/** Saves the signed-in user's own photo. Nobody can change someone else's. */
export async function savePhoto(form: FormData): Promise<PhotoResult> {
  const [user, role] = await Promise.all([getUser(), getRole()]);
  const db = getDb();
  if (!user || !role || !db) return "failed";
  const file = form.get("photo");
  if (!(file instanceof File) || !file.size || file.size > MAX_BYTES) return "badPhoto";
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Every JPEG starts with these bytes, whatever the file is called.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return "badPhoto";

  const path = `${user.id}/${randomUUID()}.jpg`;
  const { error } = await photoBucket(db).upload(path, bytes, { contentType: "image/jpeg" });
  if (error) {
    console.error("Saving the photo failed:", error);
    return "failed";
  }
  if (await changePhoto(db, user.id, path)) return "saved";
  await deletePhotoFile(db, path);
  return "failed";
}

/** Removes the signed-in user's own photo. */
export async function removePhoto(): Promise<PhotoResult> {
  const [user, role] = await Promise.all([getUser(), getRole()]);
  const db = getDb();
  if (!user || !role || !db) return "failed";
  return (await changePhoto(db, user.id, null)) ? "removed" : "failed";
}
