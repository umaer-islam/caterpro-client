import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { SiteSplashLoader } from "@/components/brand/SiteSplashLoader";
import { GsapScrollSync } from "@/components/providers/GsapScrollSync";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { NotificationAlertsProvider } from "@/components/providers/NotificationAlertsProvider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CaterPro — Curated Catering & Event Hospitality Marketplace",
  description:
    "Discover vetted catering partners, compare transparent per-person menus, track live event milestones, and pay securely after service completion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#faf8f5] text-stone-900 transition-colors duration-300">
        <ThemeProvider>
          <MotionProvider>
            <SiteSplashLoader />
            <SmoothScrollProvider>
              <GsapScrollSync />
              <ToastProvider>
                <NotificationAlertsProvider>{children}</NotificationAlertsProvider>
              </ToastProvider>
            </SmoothScrollProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
