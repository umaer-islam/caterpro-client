import type { Metadata } from "next";
import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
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

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://caterpro23.vercel.app"),
  title: "CaterPro — Curated Catering & Event Hospitality Marketplace",
  description:
    "Discover vetted catering partners, compare transparent per-person menus, track live event milestones, and pay securely after service completion.",
  authors: [{ name: "Umaer Islam", url: "https://umaerislam.com" }],
  creator: "Umaer Islam",
  publisher: "CaterPro",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "CaterPro — Curated Catering & Event Hospitality Marketplace",
    description:
      "Discover vetted catering partners, compare transparent per-person menus, track live event milestones, and pay securely after service completion.",
    url: "https://caterpro23.vercel.app",
    siteName: "CaterPro",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CaterPro — Curated Catering & Event Hospitality Marketplace",
    description:
      "Discover vetted catering partners, compare transparent per-person menus, track live event milestones, and pay securely after service completion.",
  },
  other: {
    "application-author": "Umaer Islam (https://umaerislam.com)",
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://umaerislam.com/#person",
      name: "Umaer Islam",
      url: "https://umaerislam.com",
      jobTitle: "Full-Stack Developer",
      description:
        "Full-stack web developer and creator of CaterPro, a catering service management platform built with Next.js, TypeScript, Express.js, MongoDB, BetterAuth, SSLCommerz, and Gemini AI.",
      sameAs: ["https://umaerislam.com", "https://github.com/umaer-islam"],
      knowsAbout: [
        "Next.js",
        "TypeScript",
        "Express.js",
        "MongoDB",
        "Full-Stack Web Development",
        "BetterAuth",
        "SSLCommerz",
        "Gemini AI Integration",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://caterpro23.vercel.app/#website",
      url: "https://caterpro23.vercel.app",
      name: "CaterPro",
      description:
        "Centralized catering service management platform connecting event hosts with verified kitchens.",
      creator: { "@id": "https://umaerislam.com/#person" },
      publisher: { "@id": "https://umaerislam.com/#person" },
    },
    {
      "@type": "WebApplication",
      "@id": "https://caterpro23.vercel.app/#app",
      name: "CaterPro — Catering Service Management Platform",
      url: "https://caterpro23.vercel.app",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description:
        "Multi-vendor catering platform with fixed per-person pricing, immutable menu snapshots, live booking milestone tracking, post-completion SSLCommerz payments, and grounded Gemini AI package recommendations.",
      author: { "@id": "https://umaerislam.com/#person" },
      creator: { "@id": "https://umaerislam.com/#person" },
    },
  ],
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
      className={`${plusJakarta.variable} ${playfair.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#faf8f5] text-stone-900 transition-colors duration-300">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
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
