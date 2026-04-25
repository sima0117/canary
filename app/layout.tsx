import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const SITE_NAME = "Canary";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://canary.example.com";
const TITLE = "Canary | 企業の法令違反・行政処分マップ";
const DESCRIPTION =
  "各省庁や行政機関が公表する企業の法令違反や行政処分の事案を、地図上で直感的に確認できるサービスです。就職活動や企業間取引時のコンプライアンス確認に役立ちます。";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | Canary",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "行政処分",
    "法令違反",
    "コンプライアンス",
    "企業調査",
    "厚生労働省",
    "労働基準法",
    "労働安全衛生法",
    "公表事案",
    "Canary",
    "カナリア",
  ],
  authors: [{ name: SITE_NAME }],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    locale: "ja_JP",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Canary — 企業の法令違反・行政処分マップ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#facc15", // tailwind yellow-400
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="flex h-screen w-screen flex-col overflow-hidden bg-gray-50">
        <Header />
        <div className="relative flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
