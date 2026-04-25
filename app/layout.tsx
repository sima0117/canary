import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Canary — 行政処分マップ",
  description:
    "厚生労働省などが公表する企業の行政処分情報を地図上に可視化するサービス",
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
