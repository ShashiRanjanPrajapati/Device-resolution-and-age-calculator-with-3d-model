import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "Device Resolution Checker · Hardware & Utility Lab",
    template: "%s | Hardware & Utility Lab",
  },
  description:
    "Interactive 3D device resolution checker with live viewport, physical pixel, refresh rate, color gamut, and hardware telemetry.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Hardware & Utility Lab",
    title: "Device Resolution Checker · Hardware & Utility Lab",
    description:
      "Interactive 3D device resolution checker with live viewport, physical pixel, refresh rate, color gamut, and hardware telemetry.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Device Resolution Checker · Hardware & Utility Lab",
    description:
      "Interactive 3D device resolution checker and 3D Age Calculator.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0f1115] text-neutral-100">
        <SiteNav />
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
