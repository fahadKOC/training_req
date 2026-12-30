import "server-only";
import type { getDb } from "./db";

type Db = NonNullable<ReturnType<typeof getDb>>;

/** The private bucket. Nobody can open it directly, only this server with the secret key. */
export const photoBucket = (db: Db) => db.storage.from("profile-photos");

/** The app's own address for a photo. It checks who is asking. A new photo gets a new address. */
export const photoUrl = (userId: string, path: string | null | undefined) =>
  path ? `/api/photo/${userId}?v=${encodeURIComponent(path.split("/").pop() ?? "")}` : null;

/** Removes a file that is no longer used. A failure only leaves an unused private file behind. */
export async function deletePhotoFile(db: Db, path: string | null | undefined) {
  if (!path) return;
  const { error } = await photoBucket(db).remove([path]);
  if (error) console.error("Removing an old photo failed:", error);
}
