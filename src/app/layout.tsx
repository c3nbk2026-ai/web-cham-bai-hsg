import type { Metadata } from "next";
import Link from "next/link";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CongDangNhap from "@/components/CongDangNhap";
import { ModeProvider } from "@/components/ModeContext";

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["vietnamese", "latin"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NBK's VIP - Nền Tảng Thi Đua HSG",
  description: "Nền tảng tự học, luyện đề và chấm code Python tự động cho đội tuyển HSG Tin học THCS&THPT Nguyễn Bỉnh Khiêm.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const footer = (
    <footer className="thanh-dieu-huong border-t border-rule bg-paper-2 text-xs text-ink-muted">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-medium text-ink-2">NBK&apos;s VIP, Nền tảng luyện thi HSG Tin học</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="hover:text-ink transition-colors whitespace-nowrap">Chấm code</Link>
          <Link href="/lo-trinh" className="hover:text-ink transition-colors whitespace-nowrap">Lộ trình</Link>
          <Link href="/tu-hoc" className="hover:text-ink transition-colors whitespace-nowrap">Tự học</Link>
          <Link href="/luyen-de" className="hover:text-ink transition-colors whitespace-nowrap">Luyện đề</Link>
          <Link href="/thi" className="hover:text-ink transition-colors whitespace-nowrap">Phòng thi</Link>
        </div>
      </div>
    </footer>
  );

  return (
    <html lang="vi" className={`${beVietnamPro.variable} overflow-x-clip`}>
      <body className={`${beVietnamPro.className} font-sans antialiased bg-paper text-ink min-h-screen flex flex-col relative overflow-x-clip`}>
        <ModeProvider>
          <CongDangNhap navbar={<Navbar />} footer={footer}>
            {children}
          </CongDangNhap>
        </ModeProvider>
      </body>
    </html>
  );
}
