import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { cookies } from "next/headers";
import { AppProvider } from "@/components/app-provider";
import { AppShell } from "@/components/layout/app-shell";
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

/** Uses the official logo when it has been added to the public folder. */
const findLogo = () =>
  ["koc-logo.svg", "koc-logo.png", "koc-logo.webp"].find((f) =>
    existsSync(join(process.cwd(), "public", f)),
  );

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = (await cookies()).get("lang")?.value === "ar" ? "ar" : "en";
  const logo = findLogo();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${plex.variable} antialiased`}>
      <body>
        <AppProvider initialLang={lang}>
          <AppShell logoSrc={logo ? `/${logo}` : null}>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
