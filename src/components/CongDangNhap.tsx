"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Mode, useMode } from "./ModeContext";
import { DauDat, LogoNBK } from "./ConDau";
import { IconCalendar, IconCheck, IconLock, IconSpinner, IconTerminal } from "./Icons";
import { MOC_THI, soNgayCon, dinhDangNgay } from "@/lib/lichThi";

const PHAN_HE: {
  mode: Mode;
  so: string;
  ten: string;
  doiTuong: string;
  moTa: string;
  vach: string;
  chu: string;
  vienChon: string;
  nenChon: string;
  tepMau: string;
  codeMau: string[];
  ghiChuCham: string;
}[] = [
  {
    mode: "DAI_TRA",
    so: "01",
    ten: "Cơ bản",
    doiTuong: "Lớp 10",
    moTa: "24 buổi nền tảng SGK Tin 10, nhập từ bàn phím và in ra màn hình.",
    vach: "bg-coban",
    chu: "text-coban",
    vienChon: "border-coban",
    nenChon: "bg-coban-soft",
    tepMau: "chiakeo.py",
    codeMau: [
      "n, k = map(int, input().split())",
      "print(n // k, n % k)",
    ],
    ghiChuCham: "Chấm tự động qua WebAssembly, so khớp từng test",
  },
  {
    mode: "DOI_TUYEN",
    so: "02",
    ten: "Nâng cao",
    doiTuong: "Lớp 11",
    moTa: "24 buổi thuật toán nâng cao, đọc/ghi tệp chuẩn Themis theo subtask.",
    vach: "bg-nangcao",
    chu: "text-nangcao",
    vienChon: "border-nangcao",
    nenChon: "bg-nangcao-soft",
    tepMau: "sodep.py",
    codeMau: [
      'sys.stdin = open("SODEP.INP")',
      'sys.stdout = open("SODEP.OUT", "w")',
      "print(sum(int(c) for c in input().strip()))",
    ],
    ghiChuCham: "Đọc/ghi tệp .INP/.OUT, tính điểm theo subtask",
  },
  {
    mode: "LUYEN_DE",
    so: "03",
    ten: "Luyện đề",
    doiTuong: "Đội tuyển HSG",
    moTa: "Thư viện đề Tỉnh Lâm Đồng, gợi ý 3 bậc và thi thử tổng duyệt.",
    vach: "bg-luyende",
    chu: "text-luyende",
    vienChon: "border-luyende",
    nenChon: "bg-luyende-soft",
    tepMau: "hangcay.py",
    codeMau: [
      "from bisect import bisect_right",
      'sys.stdin = open("HANGCAY.INP")',
      "ans = bisect_right(pref, m)",
    ],
    ghiChuCham: "Chuẩn đề Tỉnh Lâm Đồng, mở lời giải tối ưu khi đạt 10/10",
  },
];

export default function CongDangNhap({
  navbar,
  footer,
  children,
}: {
  navbar: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode, studentName, authChecked, setStudentName } = useMode();

  const [chonHe, setChonHe] = useState<Mode>(mode);
  const [students, setStudents] = useState<string[]>([]);
  const [loginName, setLoginName] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [lichThi, setLichThi] = useState<{ ten: string; ngay: string; con: number; chinhThuc?: boolean }[]>([]);

  useEffect(() => {
    setChonHe(mode);
  }, [mode]);

  useEffect(() => {
    const homNay = new Date();
    const ds = MOC_THI.map(m => ({
      ten: m.ten,
      ngay: dinhDangNgay(m.ngay),
      con: soNgayCon(m.ngay, homNay),
      chinhThuc: m.chinhThuc,
    })).filter(m => m.con >= 0);
    setLichThi(ds);
  }, []);

  useEffect(() => {
    if (pathname === "/thi" || studentName) return;
    fetch("/data/students.json", { cache: "no-store" })
      .then(r => r.json())
      .then((data: string[]) => {
        if (Array.isArray(data)) {
          setStudents(data);
          if (data.length > 0) setLoginName(prev => prev || data[0]);
        }
      })
      .catch(() => {});
  }, [pathname, studentName]);

  // Phòng thi bảo mật (/thi) dùng cổng Mã Phòng Thi riêng
  if (pathname === "/thi") {
    return <main className="flex-1 relative z-10">{children}</main>;
  }

  // Đang kiểm tra cookie đăng nhập
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-sm font-medium text-ink-muted">
          <IconSpinner className="w-5 h-5 text-accent animate-spin motion-reduce:animate-none" />
          <span>Đang kiểm tra phiên đăng nhập…</span>
        </div>
      </div>
    );
  }

  // Đã đăng nhập: mở toàn bộ không gian học tập
  if (studentName) {
    return (
      <>
        {navbar}
        <main className="flex-1 relative z-10">{children}</main>
        {footer}
      </>
    );
  }

  const heDangChon = PHAN_HE.find(h => h.mode === chonHe) || PHAN_HE[0];
  const mocChinh = lichThi.find(m => m.chinhThuc) || lichThi[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginName) {
      setLoginError("Em hãy chọn họ tên trong danh sách.");
      return;
    }
    if (!pinInput.trim()) {
      setLoginError("Em hãy nhập mã PIN 6 số do giáo viên phát.");
      return;
    }
    setIsLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: loginName, pin: pinInput.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoginError(data.error || "Sai mã PIN, em kiểm tra lại nhé.");
        setIsLoggingIn(false);
        return;
      }
      setMode(chonHe);
      setStudentName(data.name);
      const hasDeepLink = typeof window !== "undefined" && window.location.search.includes("week=");
      if (pathname === "/" && !hasDeepLink) {
        router.replace(chonHe === "LUYEN_DE" ? "/luyen-de" : "/lo-trinh");
      }
    } catch {
      setLoginError("Không kết nối được máy chủ, thử lại sau ít giây.");
    }
    setIsLoggingIn(false);
  };

  // Cổng đăng nhập NBK's VIP: Bố cục 2 cột bất đối xứng (trái: chọn hệ & đăng nhập, phải: phiếu chấm mẫu & lịch thi thật)
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col justify-between">
      <header className="border-b border-rule bg-paper-2">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <LogoNBK size={34} />
            <div>
              <span className="font-extrabold text-lg tracking-tight text-ink block leading-none">NBK&apos;s VIP</span>
              <span className="text-[11px] font-medium text-ink-muted hidden sm:block mt-0.5">THCS&amp;THPT Nguyễn Bỉnh Khiêm</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {mocChinh && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-control bg-luyende-soft border border-luyende/30 text-xs font-bold text-luyende tabular-nums">
                Còn {mocChinh.con} ngày tới {mocChinh.ten} ({mocChinh.ngay})
              </span>
            )}
            <Link
              href="/thi"
              className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-control bg-paper hover:bg-paper-3 border border-rule hover:border-rule-2 text-xs font-bold text-ink transition-colors whitespace-nowrap"
            >
              <IconLock className="w-3.5 h-3.5 text-danger" />
              <span>Phòng thi</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center py-8 sm:py-10">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Cột trái (7 cột): Tiêu đề + Chọn phân hệ + Form đăng nhập */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-bold text-accent">Nền tảng tự học, luyện đề và chấm code Python</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight leading-tight max-w-none">
                Chọn đúng lớp, vào thẳng lộ trình của em
              </h1>
              <p className="text-sm text-ink-2 leading-relaxed max-w-xl">
                Đăng nhập bằng họ tên và mã PIN 6 số do giáo viên phát để mở tài liệu, đề thi và lưu kết quả chấm bài.
              </p>
            </div>

            {/* 3 thẻ phân hệ */}
            <div role="radiogroup" aria-label="Chọn phân hệ học tập" className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {PHAN_HE.map(h => {
                const dangChon = chonHe === h.mode;
                return (
                  <button
                    key={h.mode}
                    type="button"
                    role="radio"
                    aria-checked={dangChon}
                    onClick={() => setChonHe(h.mode)}
                    className={`relative text-left rounded-card p-4 border transition-colors overflow-hidden flex flex-col justify-between ${
                      dangChon
                        ? `${h.nenChon} ${h.vienChon} shadow-card`
                        : "bg-paper-2 border-rule hover:border-rule-2 shadow-card"
                    }`}
                  >
                    <div aria-hidden="true" className={`absolute top-0 left-0 right-0 h-1 ${h.vach}`} />
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2 pt-0.5">
                        <span className="font-mono text-xs font-bold text-ink-muted tabular-nums">{h.so}</span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                            dangChon ? `${h.vach} border-transparent text-accent-ink` : "border-rule-2 bg-paper"
                          }`}
                        >
                          {dangChon && <IconCheck className="w-3 h-3" />}
                        </span>
                      </div>
                      <span className="block text-base font-extrabold text-ink leading-snug">{h.ten}</span>
                      <p className={`text-xs font-bold ${h.chu} mb-2`}>{h.doiTuong}</p>
                      <p className="text-xs text-ink-2 leading-relaxed">{h.moTa}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Form đăng nhập */}
            <form onSubmit={handleSubmit} className="bg-paper-2 rounded-card border border-rule shadow-card p-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-5">
                  <label htmlFor="cong-ten-hs" className="block text-xs font-bold text-ink-2 mb-1.5">
                    Họ và tên học sinh
                  </label>
                  <select
                    id="cong-ten-hs"
                    value={loginName}
                    onChange={e => setLoginName(e.target.value)}
                    className="w-full h-11 px-3 bg-paper border border-rule hover:border-rule-2 rounded-control text-sm text-ink font-semibold cursor-pointer transition-colors"
                  >
                    {students.length === 0 ? (
                      <option value="">Đang tải danh sách học sinh…</option>
                    ) : (
                      students.map(s => <option key={s} value={s}>{s}</option>)
                    )}
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="cong-ma-pin" className="block text-xs font-bold text-ink-2 mb-1.5">
                    Mã PIN 6 số
                  </label>
                  <input
                    id="cong-ma-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="off"
                    value={pinInput}
                    onChange={e => setPinInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="Nhập 6 chữ số"
                    className="w-full h-11 px-3 bg-paper border border-rule hover:border-rule-2 rounded-control text-sm text-ink font-bold placeholder:font-normal placeholder:text-ink-muted transition-colors"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full h-11 px-4 rounded-control bg-accent hover:bg-accent-hover text-accent-ink text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {isLoggingIn ? "Đang xác thực…" : "Vào học"}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="mt-3 text-xs font-bold text-danger bg-danger-soft border border-danger/25 rounded-control px-3 py-2">
                  {loginError}
                </p>
              )}

              <p className="mt-3 text-xs text-ink-muted">
                Đăng nhập một lần, máy tự nhớ 30 ngày để lần sau vào thẳng lớp của em.
              </p>
            </form>
          </div>

          {/* Cột phải (5 cột): Bảng chấm mẫu đặc trưng NBK's VIP + Lịch mốc thi thật */}
          <aside className="lg:col-span-5 space-y-4">
            {/* Phiếu chấm mẫu (Signature NBK's VIP: Code + 5 ô test + Điểm 10/10 viết tay + Dấu son Đạt) */}
            <div className="bg-exam-bg text-exam-ink rounded-card border border-exam-rule overflow-hidden relative">
              <div className="px-4 py-3 bg-exam-surface border-b border-exam-rule flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <IconTerminal className="w-4 h-4 text-exam-muted shrink-0" />
                  <span className="font-mono text-xs font-bold text-exam-ink truncate">{heDangChon.tepMau}</span>
                </div>
                <span className="text-xs font-semibold text-exam-muted shrink-0">{heDangChon.ten}, {heDangChon.doiTuong}</span>
              </div>

              <div className="p-5 space-y-4">
                <pre className="text-xs font-mono text-exam-ink bg-exam-surface p-3.5 rounded-control border border-exam-rule overflow-x-auto leading-relaxed">
                  {heDangChon.codeMau.join("\n")}
                </pre>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex gap-1.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map(n => (
                        <span
                          key={n}
                          className="w-8 h-8 rounded-control bg-ok/20 border border-ok text-ok flex flex-col items-center justify-center leading-none"
                        >
                          <span className="text-xs font-extrabold">✓</span>
                          <span className="text-[10px] font-semibold tabular-nums">{n}</span>
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-exam-muted leading-relaxed">{heDangChon.ghiChuCham}</p>
                  </div>

                  {/* Điểm 10/10 viết tay khoanh bút đỏ */}
                  <div className="relative w-24 h-16 flex items-center justify-center shrink-0" aria-hidden="true">
                    <svg viewBox="0 0 144 96" className="absolute inset-0 w-full h-full">
                      <ellipse
                        className="ve-vong"
                        cx="72"
                        cy="50"
                        rx="62"
                        ry="38"
                        fill="none"
                        stroke="var(--color-error)"
                        strokeWidth="3.5"
                        transform="rotate(-6 72 50)"
                      />
                    </svg>
                    <span className="diem-tay text-3xl text-exam-danger leading-none tabular-nums">
                      10<span className="text-base">/10</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="absolute right-3 top-12 opacity-90" aria-hidden="true">
                <DauDat nho />
              </div>
            </div>

            {/* Lịch mốc thi thật từ lichThi.ts */}
            {lichThi.length > 0 && (
              <div className="bg-paper-2 rounded-card border border-rule shadow-card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <IconCalendar className="w-4 h-4 text-accent" />
                  <h2 className="text-sm font-extrabold text-ink">Lịch mốc thi đội tuyển</h2>
                </div>
                <ul className="divide-y divide-rule">
                  {lichThi.map(m => (
                    <li key={m.ten} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <span className={`font-bold ${m.chinhThuc ? "text-danger" : "text-ink"}`}>{m.ten}</span>
                        <span className="text-ink-muted ml-2 tabular-nums">{m.ngay}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-control font-bold tabular-nums ${
                          m.chinhThuc ? "bg-danger-soft text-danger" : "bg-paper-3 text-ink-2"
                        }`}
                      >
                        {m.con === 0 ? "Hôm nay" : `Còn ${m.con} ngày`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </main>

      <footer className="border-t border-rule bg-paper-2 text-xs text-ink-muted">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <span>NBK&apos;s VIP, THCS&amp;THPT Nguyễn Bỉnh Khiêm</span>
          <span>Dành riêng cho học sinh và đội tuyển HSG Tin học</span>
        </div>
      </footer>
    </div>
  );
}
