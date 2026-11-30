import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Mono,
  Noto_Sans_JP,
  Plus_Jakarta_Sans,
  Sora,
} from "next/font/google";
import AnimatedFavicon from "@/components/AnimatedFavicon";
import { LanguageProvider } from "@/components/LanguageProvider";
import { BRAND } from "@/lib/brand";
import "./globals.css";
const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-jp",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const SITE_TITLE = `${BRAND.name} | Japanese Green Hydrogen & Metal Hydride Storage`;
const SITE_DESCRIPTION =
  "Japanese green hydrogen technology connecting renewable solar and wind electrolysis, low-pressure (< 10 atm) solid-state metal hydride storage, AI energy management, and containerised global transport.";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2faf6" },
    { media: "(prefers-color-scheme: dark)", color: "#04201a" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://enohy.com"),
  title: {
    default: SITE_TITLE,
    template: `%s | ${BRAND.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: BRAND.name,
  keywords: [
    "green hydrogen",
    "Japanese hydrogen technology",
    "metal hydride storage",
    "solid-state hydrogen storage",
    "hydrogen supply chain",
    "renewable electrolysis",
    "AI energy management",
    "zero-emission energy",
    "グリーン水素",
    "水素吸蔵合金",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "https://enohy.com",
    siteName: BRAND.name,
    locale: "en_US",
    alternateLocale: ["ja_JP"],
    type: "website",
    images: [
      {
        url: "/images/hero-storage-tanks.jpg",
        width: 1200,
        height: 630,
        alt: `${BRAND.name} — Containerised metal hydride green hydrogen storage`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/hero-storage-tanks.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${sora.variable} ${notoSansJP.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <LanguageProvider>
          <AnimatedFavicon />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
