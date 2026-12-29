import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { cookies } from "next/headers";
import { AppProvider } from "@/components/app-provider";
import { AppShell } from "@/components/layout/app-shell";
import { loadData } from "@/lib/db";
import "./globals.css";

// One type family that covers both English and Arabic.
const plex = IBM_Plex_Sans_Arabic({
  variable: "--font-plex",
  subsets: ["latin", "arabic"],
  weight: ["400", "500", "600"],
  preload: false,
});

export const metadata: Metadata = {
  description: "Internal report on Oracle license contracts",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = (await cookies()).get("lang")?.value === "ar" ? "ar" : "en";
  const data = await loadData();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${plex.variable} antialiased`}>
      <body>
        <AppProvider initialLang={lang} data={data}>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
