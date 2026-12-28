import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { business } from "@/lib/business";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3100";
}

const siteUrl = resolveSiteUrl();
const defaultTitle = "Williams Carpet Cleaning | Austin, TX";
const description = `Professional carpet cleaning in Austin, TX. Standard rooms $55, deep-soil rooms $75, whole-home packages $325 — upfront pricing, priced add-ons, and easy online booking within ${business.serviceArea.radiusMiles} miles of ${business.serviceArea.baseZip}.`;
const socialImage = {
  url: "/hero-shampooer.png",
  width: 1248,
  height: 832,
  alt: "A red upright carpet shampooer leaving a freshly cleaned stripe across light beige carpet.",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: "%s | Williams Carpet Cleaning",
  },
  description,
  applicationName: business.name,
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: business.name,
    title: defaultTitle,
    description,
    url: "/",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description,
    images: [socialImage.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf8f3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream-50 font-sans text-ink-900">
        {children}
      </body>
    </html>
  );
}
