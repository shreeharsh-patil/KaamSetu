import type { Metadata, Viewport } from "next";
import {
  Anek_Latin,
  Anek_Devanagari,
  Anek_Gujarati,
  Anek_Tamil,
  Anek_Telugu,
  Anek_Bangla,
} from "next/font/google";
import "@/styles/globals.css";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { ZoomLock } from "@/components/layout/zoom-lock";
import { RootProviders } from "@/providers/root-providers";
import { AppHeader } from "@/components/layout/app-header";
import { OfflineBanner } from "@/components/feedback/offline-banner";
import { VoiceAssistantFAB } from "@/components/voice/voice-assistant-fab";
import { ConditionalFooter } from "@/components/layout/conditional-footer";

// One family for every script the app speaks. Only Latin is preloaded; the rest
// are fetched by the browser when a page actually contains that script.
const anek = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anek", display: "swap" });
const anekDeva = Anek_Devanagari({ subsets: ["devanagari"], variable: "--font-anek-deva", preload: false });
const anekGujr = Anek_Gujarati({ subsets: ["gujarati"], variable: "--font-anek-gujr", preload: false });
const anekTaml = Anek_Tamil({ subsets: ["tamil"], variable: "--font-anek-taml", preload: false });
const anekTelu = Anek_Telugu({ subsets: ["telugu"], variable: "--font-anek-telu", preload: false });
const anekBeng = Anek_Bangla({ subsets: ["bengali"], variable: "--font-anek-beng", preload: false });
const fontVariables = [anek, anekDeva, anekGujr, anekTaml, anekTelu, anekBeng].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  manifest: "/site.webmanifest",
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/icon.svg", type: "image/svg+xml" }],
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F6F4" },
    { media: "(prefers-color-scheme: dark)", color: "#091B16" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  // Let the page paint under notches/home bars so safe-area utilities can pad it.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={fontVariables}>
      <body>
        {/* Accessible Skip Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>

        <ZoomLock />
        <RootProviders>
          {/*
            AppHeader hides itself on authenticated dashboard routes.
            DashboardShell renders its own sidebar + compact topbar for those.
          */}
          <AppHeader />
          <OfflineBanner />
          <main id="main-content" className="flex-1 flex flex-col">
            {children}
          </main>
          <VoiceAssistantFAB />
          {/*
            ConditionalFooter hides AppFooter on authenticated dashboard pages.
            Marketing/public pages still get the full footer.
          */}
          <ConditionalFooter />
        </RootProviders>
      </body>
    </html>
  );
}
