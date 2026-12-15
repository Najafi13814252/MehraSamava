import type { Metadata } from "next";
import { publicMetadata, siteDescription, siteTitle } from "@/lib/seo";
import { cn } from "@/lib/cn";
import localFont from 'next/font/local'
import "./globals.css";

const arad = localFont({
  src: [
    {
      path: '../public/fonts/AradFD-RegularDots3.woff2',
      weight: '400',
      style: 'normal'
    },
    {
      path: '../public/fonts/AradFD-MediumDots3.woff2',
      weight: '500',
      style: 'normal'
    },
    {
      path: '../public/fonts/AradFD-SemiBoldDots3.woff2',
      weight: '600',
      style: 'normal'
    },
    {
      path: '../public/fonts/AradFD-BoldDots3.woff2',
      weight: '700',
      style: 'normal'
    }
  ],
  variable: "--font-arad",
  display: 'swap',
});

export const metadata: Metadata = {
  ...publicMetadata(siteTitle, siteDescription, "/"),
  alternates: undefined,
  metadataBase: new URL(process.env.APP_URL || "https://metro.mehracard.ir"),
  title: { default: siteTitle, template: "%s | خط صوتی" },
  applicationName: "خط صوتی",
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  icons: { icon: "/mehra-logo.svg", apple: "/apple-icon.png" },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={cn("h-full", "antialiased", arad.variable, "font-arad")}
    >
      <body className="min-h-full flex flex-col"><a href="#main-content" className="skip-link">رفتن به محتوای اصلی</a>{children}</body>
    </html>
  );
}
