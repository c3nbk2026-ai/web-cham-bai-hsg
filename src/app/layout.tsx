import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { ModeProvider } from "@/components/ModeContext";

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  subsets: ["vietnamese", "latin"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nguyễn Bỉnh Khiêm's VIP - Nền Tảng Thi Đua HSG",
  description: "Nền tảng thi đua HSG môn Tin học",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className={`${beVietnamPro.className} font-sans antialiased bg-slate-50 min-h-screen flex flex-col selection:bg-indigo-500/20 relative overflow-x-hidden`}>

        <ModeProvider>
            <Navbar />
            {/* Main Content */}
            <main className="flex-1 relative z-10">
                {children}
            </main>
        </ModeProvider>

      </body>
    </html>
  );
}
