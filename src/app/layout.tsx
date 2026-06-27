import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { APP } from "@/lib/constants";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(APP.url),
  title: { default: "SmartAgenda · Gestão para Barbearias e Salões", template: "%s · SmartAgenda" },
  description: APP.description,
  keywords: ["agenda barbearia","sistema salão","agendamento online","gestão estética","app barbearia","SaaS beleza"],
  openGraph: { type: "website", locale: "pt_BR", url: APP.url, title: "SmartAgenda", description: APP.description, siteName: APP.name },
  twitter: { card: "summary_large_image", title: "SmartAgenda" },
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#1E40AF" }, { media: "(prefers-color-scheme: dark)", color: "#0b1220" }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${inter.variable} ${sora.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
