import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/session";

const open = ["/sign-in", "/sign-up"];

/** Runs before every page: renews the session and sends visitors without one to the sign in page. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = createSessionClient({
    getAll: () => request.cookies.getAll(),
    setAll: (list, headers) => {
      list.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
    },
  });
  const signedIn = Boolean((await client?.auth.getClaims())?.data?.claims);
  const { pathname } = request.nextUrl;
  if (signedIn || open.includes(pathname)) return response;

  const refused = pathname.startsWith("/api/")
    ? NextResponse.json({ error: "Sign in first" }, { status: 401 })
    : NextResponse.redirect(new URL("/sign-in", request.url));
  // Keeps any change to the session cookies, such as clearing an expired one.
  response.cookies.getAll().forEach((cookie) => refused.cookies.set(cookie));
  return refused;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg).*)"],
};
