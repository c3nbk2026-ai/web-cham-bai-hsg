import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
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
  return (
    <html lang="vi" className={`${beVietnamPro.variable} overflow-x-clip`}>
      <body className={`${beVietnamPro.className} font-sans antialiased bg-paper text-ink min-h-screen flex flex-col relative overflow-x-clip`}>
        <ModeProvider>
          <CongDangNhap navbar={<Navbar />} footer={<Footer />}>
            {children}
          </CongDangNhap>
        </ModeProvider>
      </body>
    </html>
  );
}
