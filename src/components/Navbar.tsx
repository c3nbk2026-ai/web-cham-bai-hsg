"use client";
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMode } from './ModeContext';
import { LogoNBK } from './ConDau';
import TimNhanh from './TimNhanh';
import { IconBook, IconCode, IconSearch } from './Icons';
import { MOC_THI, soNgayCon, dinhDangNgay } from '@/lib/lichThi';

// Đếm ngược tới mốc thi gần nhất (chỉ hiện ở thẻ Luyện đề)
function DemNguoc() {
  const [homNay, setHomNay] = useState<Date | null>(null);
  useEffect(() => {
    setHomNay(new Date());
    const t = setInterval(() => setHomNay(new Date()), 60 * 60 * 1000);
    return () => clearInterval(t);
  }, []);
  if (!homNay) return null;
  const conLai = MOC_THI.map(m => ({ ...m, con: soNgayCon(m.ngay, homNay) })).filter(m => m.con >= 0);
  if (!conLai.length) return null;
  const ganNhat = conLai[0];
  const tinh = conLai.find(m => m.chinhThuc);
  const chu = (n: number) => (n === 0 ? 'hôm nay' : `còn ${n} ngày`);
  const tip = conLai.map(m => `${m.ten} ${dinhDangNgay(m.ngay)}: ${chu(m.con)}`).join('\n');
  return (
    <div
      title={tip}
      className="hidden lg:flex items-center gap-2.5 pl-3 pr-3.5 py-1 rounded-control border border-luyende/30 bg-luyende-soft leading-tight"
    >
      <span className="text-xl font-extrabold text-luyende tabular-nums">{tinh ? tinh.con : ganNhat.con}</span>
      <span className="text-xs font-medium text-ink-2">
        <span className="block text-ink font-bold">{tinh ? `ngày tới thi Tỉnh ${dinhDangNgay(tinh.ngay)}` : ganNhat.ten}</span>
        {!ganNhat.chinhThuc && <span className="block text-[11px] text-ink-muted">{ganNhat.ten} {dinhDangNgay(ganNhat.ngay)}: {chu(ganNhat.con)}</span>}
      </span>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode, studentName, logout } = useMode();
  if (pathname === '/thi') return null;

  const DOI_TUONG: {
    mode: 'DAI_TRA' | 'DOI_TUYEN' | 'LUYEN_DE';
    ten: string;
    doiTuong: string;
    moTa: string;
    vach: string;
  }[] = [
    { mode: 'DAI_TRA', ten: 'Cơ bản', doiTuong: 'Lớp 10', moTa: 'Lớp 10: 24 buổi, nhập bàn phím, in màn hình', vach: 'after:bg-coban' },
    { mode: 'DOI_TUYEN', ten: 'Nâng cao', doiTuong: 'Lớp 11', moTa: 'Lớp 11: 24 buổi, đọc/ghi tệp, chấm chuẩn Themis', vach: 'after:bg-nangcao' },
    { mode: 'LUYEN_DE', ten: 'Luyện đề', doiTuong: 'Đội tuyển HSG', moTa: 'Đội tuyển HSG cấp Tỉnh: 24 đề luyện, gợi ý, sổ tay ôn thi', vach: 'after:bg-luyende' },
  ];

  const trangLuyenCode = mode === 'LUYEN_DE' ? '/luyen-de' : '/lo-trinh';
  const dangTuHoc = pathname === '/tu-hoc';
  const dangLuyenCode = pathname === '/' || pathname === '/luyen-de' || pathname === '/lo-trinh';

  const chonDoiTuong = (m: 'DAI_TRA' | 'DOI_TUYEN' | 'LUYEN_DE') => {
    setMode(m);
    if (pathname === '/tu-hoc') return;
    router.push(m === 'LUYEN_DE' ? '/luyen-de' : '/lo-trinh');
  };

  const nutCheDo = (bat: boolean) =>
    `flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-control text-sm font-semibold whitespace-nowrap transition-colors ${
      bat ? 'bg-accent text-accent-ink' : 'text-ink-2 hover:text-ink hover:bg-paper-3'
    }`;

  return (
    <>
      <header className="thanh-dieu-huong bg-paper-2 border-b border-rule sticky top-0 z-[300]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-2 sm:py-0 sm:min-h-[64px]">
            {/* Hàng 1 trên mobile: Logo + Chế độ + Tìm kiếm */}
            <div className="flex items-center justify-between gap-3">
              <Link href={trangLuyenCode} className="flex items-center gap-2.5 rounded-control shrink-0">
                <LogoNBK size={34} />
                <span className="font-extrabold text-lg tracking-tight text-ink whitespace-nowrap">NBK&apos;s VIP</span>
              </Link>

              {/* Trên mobile (< sm): đưa nút Chế độ + Tìm kiếm lên hàng 1 để tránh tràn ngang */}
              <div className="flex sm:hidden items-center gap-1.5">
                <nav aria-label="Chế độ học" className="flex items-center bg-paper-3 rounded-control p-0.5 border border-rule">
                  <a
                    href="/tu-hoc"
                    onClick={(e) => {
                      if (window.location.pathname === '/tu-hoc') {
                        e.preventDefault();
                        window.dispatchEvent(new Event('resetTuHoc'));
                      }
                    }}
                    aria-label="Tự học"
                    className={nutCheDo(dangTuHoc)}
                  >
                    <IconBook className="w-4 h-4" />
                    <span className="text-xs">Tự học</span>
                  </a>
                  <Link href={trangLuyenCode} aria-label="Luyện code" className={nutCheDo(dangLuyenCode)}>
                    <IconCode className="w-4 h-4" />
                    <span className="text-xs">Code</span>
                  </Link>
                </nav>
                <button
                  onClick={() => window.dispatchEvent(new Event('moTimNhanh'))}
                  title="Tìm nhanh bài hoặc đề (Ctrl+K)"
                  aria-label="Tìm nhanh bài hoặc đề"
                  className="p-2 rounded-control border border-rule bg-paper-2 text-ink-2 hover:text-ink hover:border-rule-2 transition-colors"
                >
                  <IconSearch className="w-4 h-4" />
                </button>
              </div>
            </div>

            {mode === 'LUYEN_DE' && <DemNguoc />}

            {/* Nhóm điều hướng chính: 3 đối tượng + (desktop) 2 chế độ + Tìm bài */}
            <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto">
              <div
                role="group"
                aria-label="Chọn đối tượng học"
                className="flex items-center bg-paper-3 rounded-control p-0.5 border border-rule w-full sm:w-auto"
              >
                {DOI_TUONG.map(d => {
                  const dangChon = mode === d.mode;
                  return (
                    <button
                      key={d.mode}
                      onClick={() => chonDoiTuong(d.mode)}
                      title={d.moTa}
                      aria-pressed={dangChon}
                      className={`relative flex-1 sm:flex-initial px-2.5 sm:px-3 py-1.5 rounded-[6px] text-xs font-bold transition-colors leading-tight text-center sm:text-left whitespace-nowrap after:absolute after:left-2.5 after:right-2.5 after:bottom-0 after:h-[2.5px] after:rounded-full ${
                        dangChon ? 'bg-paper-2 text-ink shadow-card ' + d.vach : 'text-ink-muted hover:text-ink after:bg-transparent'
                      }`}
                    >
                      <span className="block">{d.ten}</span>
                      <span className={`hidden md:block text-[11px] font-medium ${dangChon ? 'text-ink-2' : 'text-ink-muted'}`}>{d.doiTuong}</span>
                    </button>
                  );
                })}
              </div>

              <nav aria-label="Chế độ học" className="hidden sm:flex items-center bg-paper-3 rounded-control p-0.5 border border-rule shrink-0">
                <a
                  href="/tu-hoc"
                  onClick={(e) => {
                    if (window.location.pathname === '/tu-hoc') {
                      e.preventDefault();
                      window.dispatchEvent(new Event('resetTuHoc'));
                    }
                  }}
                  className={'cursor-pointer ' + nutCheDo(dangTuHoc)}
                >
                  <IconBook className="w-4 h-4" />
                  <span>Tự học</span>
                </a>
                <Link href={trangLuyenCode} className={nutCheDo(dangLuyenCode)}>
                  <IconCode className="w-4 h-4" />
                  <span>Luyện code</span>
                </Link>
              </nav>

              <button
                onClick={() => window.dispatchEvent(new Event('moTimNhanh'))}
                title="Tìm nhanh bài hoặc đề (Ctrl+K)"
                aria-label="Tìm nhanh bài hoặc đề"
                className="hidden sm:flex items-center gap-2 px-2.5 py-2 rounded-control border border-rule bg-paper-2 text-ink-2 hover:text-ink hover:border-rule-2 transition-colors shrink-0"
              >
                <IconSearch className="w-4 h-4" />
                <span className="hidden xl:inline text-sm font-semibold whitespace-nowrap">Tìm bài</span>
                <kbd className="phim hidden xl:inline-block">Ctrl K</kbd>
              </button>

              {studentName && (
                <button
                  onClick={logout}
                  title={`Đang đăng nhập: ${studentName}. Bấm để đăng xuất hoặc đổi học sinh`}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 rounded-control border border-rule bg-paper hover:bg-danger-soft hover:border-danger/30 text-xs font-semibold text-ink-2 hover:text-danger transition-colors shrink-0 whitespace-nowrap"
                >
                  <span className="max-w-[110px] truncate">{studentName.split(' ').slice(-2).join(' ')}</span>
                  <span className="text-ink-muted">(Thoát)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>
      <TimNhanh />
    </>
  );
}
