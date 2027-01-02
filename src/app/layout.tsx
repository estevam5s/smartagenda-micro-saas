import type { Metadata, Viewport } from "next";
import { CookieConsent } from "@/components/cookie-consent";
import { Inter, Sora } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { createClient as createSb } from "@supabase/supabase-js";
import { APP } from "@/lib/constants";
import "./globals.css";

import ChatwootLoader from "./ChatwootLoader";
const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(APP.url),
  title: { default: "SmartAgenda · Gestão para Barbearias e Salões", template: "%s · SmartAgenda" },
  description: APP.description,
  keywords: ["agenda barbearia","sistema salão","agendamento online","gestão estética","app barbearia","SaaS beleza"],
  manifest: "/manifest.webmanifest",
  openGraph: { type: "website", locale: "pt_BR", url: APP.url, title: "SmartAgenda · Gestão para Barbearias e Salões", description: APP.description, siteName: APP.name, images: [{ url: `${APP.url}/icon.png`, width: 1200, height: 630, alt: "SmartAgenda" }] },
  twitter: { card: "summary_large_image", title: "SmartAgenda", description: APP.description, images: [`${APP.url}/icon.png`] },
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#1E40AF" }, { media: "(prefers-color-scheme: dark)", color: "#0b1220" }],
};

async function brandCss(): Promise<string> {
  try {
    const key = process.env.SUPABASE_SERVICE_ROLE || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !key) return "";
    const sb = createSb(process.env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false } });
    const { data } = await sb.from("brand_settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return "";
    const v: string[] = [];
    const map: Record<string, string> = { logo_site_px: "--logo-site", logo_login_px: "--logo-login", logo_dashboard_px: "--logo-dashboard", logo_admin_px: "--logo-admin", favicon_px: "--favicon-size" };
    for (const [col, cssvar] of Object.entries(map)) if ((data as any)[col]) v.push(`${cssvar}:${(data as any)[col]}px`);
    return v.length ? `:root{${v.join(";")}}` : "";
  } catch { return ""; }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const css = await brandCss();
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      {css && <head><style dangerouslySetInnerHTML={{ __html: css }} /></head>}
      <body className={`${inter.variable} ${sora.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
        <SpeedInsights />
      <CookieConsent />        <ChatwootLoader />
      </body>
    </html>
  );
}
