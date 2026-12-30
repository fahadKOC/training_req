import { getRole, getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { photoBucket } from "@/lib/photos";

const missing = () => new Response(null, { status: 404 });

/** Sends one profile photo, only to its owner or to an admin. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user, role] = await Promise.all([params, getUser(), getRole()]);
  if (!user || !role) return new Response(null, { status: 401 });
  // The same answer as for no photo, so nobody can find out who has one.
  if (user.id !== id && role !== "admin") return missing();
  const db = getDb();
  if (!db) return missing();
  const { data } = await db.from("profiles").select("photo").eq("id", id).maybeSingle();
  if (!data?.photo) return missing();
  const file = await photoBucket(db).download(data.photo);
  if (file.error) {
    console.error("Reading a photo failed:", file.error);
    return missing();
  }
  return new Response(file.data, {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      // Never kept, so the next person on a shared computer cannot open it.
      "Cache-Control": "private, no-store",
    },
  });
}
