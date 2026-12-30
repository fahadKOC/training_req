import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";

/** A Supabase client that acts as the signed-in user. null when .env.local is not filled in. */
export function createSessionClient(cookies: CookieMethodsServer) {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  // Only the server uses the session, so scripts in the browser cannot read its cookies.
  return createServerClient(url, key, { cookies, cookieOptions: { httpOnly: true, sameSite: "lax", path: "/" } });
}
