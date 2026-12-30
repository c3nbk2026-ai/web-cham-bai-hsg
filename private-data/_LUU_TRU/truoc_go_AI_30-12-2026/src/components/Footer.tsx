"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LIEN_KET_CHAN_TRANG = [
  { href: "/", label: "Chấm code" },
  { href: "/lo-trinh", label: "Lộ trình" },
  { href: "/tu-hoc", label: "Tự học" },
  { href: "/luyen-de", label: "Luyện đề" },
  { href: "/thi", label: "Phòng thi" },
];

export default function Footer() {
  const pathname = usePathname();

  const dangOTrang = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <footer className="thanh-dieu-huong border-t border-rule bg-paper-2 text-xs text-ink-muted">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-medium text-ink-2">
          &copy; NBK&apos;s VIP, Nền tảng luyện thi HSG Tin học
        </p>
        <nav aria-label="Điều hướng chân trang" className="flex flex-wrap items-center gap-1.5">
          {LIEN_KET_CHAN_TRANG.map((item) => {
            const active = dangOTrang(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`px-2.5 py-1 rounded-control transition-colors whitespace-nowrap ${
                  active
                    ? "bg-accent-soft text-accent font-semibold border border-accent/25"
                    : "text-ink-muted hover:text-ink hover:bg-paper-3"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}
