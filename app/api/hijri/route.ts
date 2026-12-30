import { getUser } from "@/lib/auth";
import type { HijriDate } from "@/lib/hijri";

const API = "https://api.aladhan.com/v1/timingsByCity";

/** Looks up one Gregorian date (YYYY-MM-DD) in the Aladhan API for Kuwait. */
export async function GET(request: Request) {
  if (!(await getUser())) return Response.json({ error: "Sign in first" }, { status: 401 });
  const date = new URL(request.url).searchParams.get("date") ?? "";
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!parts || Number.isNaN(Date.parse(date))) {
    return Response.json({ error: "Use a date such as 2026-12-27" }, { status: 400 });
  }
  const day = `${parts[3]}-${parts[2]}-${parts[1]}`;
  try {
    const res = await fetch(`${API}/${day}?city=Kuwait&country=Kuwait&method=9`, {
      // A date's Hijri match does not change, so keep it for 30 days.
      cache: "force-cache",
      next: { revalidate: 2_592_000 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Aladhan answered ${res.status}`);
    const { hijri, gregorian } = (await res.json()).data.date;
    if (gregorian.date !== day) throw new Error("Aladhan answered for another date");
    const result: HijriDate = {
      day: Number(hijri.day),
      month: { en: hijri.month.en, ar: hijri.month.ar },
      year: Number(hijri.year),
    };
    return Response.json(result);
  } catch (error) {
    console.error("Hijri date lookup failed:", error);
    return Response.json({ error: "Hijri date not available" }, { status: 502 });
  }
}
