"use client";
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMode } from './ModeContext';
import { LogoNBK } from './ConDau';
import TimNhanh from './TimNhanh';
import { MOC_THI, soNgayCon, dinhDangNgay } from '@/lib/lichThi';

// Đếm ngược tới mốc thi gần nhất (chỉ hiện ở thẻ Luyện đề); tính sau khi trang tải để khớp giờ máy học sinh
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
        <div title={tip} className="hidden lg:flex items-center gap-3 pl-3 pr-3.5 py-1 rounded-xl border border-luyende/25 bg-luyende/[0.06] leading-tight">
            <span className="text-2xl font-black text-luyende tabular-nums">{tinh ? tinh.con : ganNhat.con}</span>
            <span className="text-[11px] font-semibold text-slate-600">
                <span className="block text-slate-800 font-bold">{tinh ? `ngày tới thi Tỉnh ${dinhDangNgay(tinh.ngay)}` : ganNhat.ten}</span>
                {!ganNhat.chinhThuc && <span className="block">{ganNhat.ten} {dinhDangNgay(ganNhat.ngay)}: {chu(ganNhat.con)}</span>}
            </span>
        </div>
    );
}

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { mode, setMode } = useMode();
    if (pathname === '/thi') return null;

    // Đối tượng sử dụng từng thẻ; mỗi thẻ một màu nhấn nhỏ (chấm + vạch dưới), không tô cả nút
    const DOI_TUONG: { mode: 'DAI_TRA' | 'DOI_TUYEN' | 'LUYEN_DE'; ten: string; doiTuong: string; moTa: string; nhan: string; vach: string }[] = [
        { mode: 'DAI_TRA', ten: 'Cơ bản', doiTuong: 'Lớp 10', moTa: 'Lớp 10: 24 buổi, nhập từ bàn phím – in ra màn hình', nhan: 'bg-coban', vach: 'after:bg-coban' },
        { mode: 'DOI_TUYEN', ten: 'Nâng cao', doiTuong: 'Lớp 11', moTa: 'Lớp 11: 24 buổi, đọc/ghi tệp, chấm chuẩn Themis', nhan: 'bg-nangcao', vach: 'after:bg-nangcao' },
        { mode: 'LUYEN_DE', ten: 'Luyện đề', doiTuong: 'Đội tuyển HSG', moTa: 'Đội tuyển HSG cấp Tỉnh: 24 đề luyện, gợi ý, sổ tay ôn thi', nhan: 'bg-luyende', vach: 'after:bg-luyende' },
    ];
    // Luyện code: Cơ bản/Nâng cao nộp bài ở trang Chấm code; Luyện đề chọn đề ở trang Luyện đề
    const trangLuyenCode = mode === 'LUYEN_DE' ? '/luyen-de' : '/lo-trinh';
    const dangTuHoc = pathname === '/tu-hoc';
    const dangLuyenCode = pathname === '/' || pathname === '/luyen-de' || pathname === '/lo-trinh';
    const chonDoiTuong = (m: 'DAI_TRA' | 'DOI_TUYEN' | 'LUYEN_DE') => {
        setMode(m);
        if (pathname === '/tu-hoc') return;              // đang tự học: giữ trang tự học
        router.push(m === 'LUYEN_DE' ? '/luyen-de' : '/lo-trinh');
    };
    const nutCheDo = (bat: boolean) => `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${bat ? 'bg-muc-700 text-white shadow-sm' : 'text-slate-600 hover:text-muc-700'}`;

    return (
        <>
        <header className="thanh-dieu-huong bg-white/85 backdrop-blur-xl border-b border-muc-100 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap sm:flex-nowrap justify-between items-center gap-x-3 gap-y-2 py-2 sm:py-0 sm:h-16">

              <Link href={trangLuyenCode} className="flex items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-muc-500">
                <LogoNBK />
                <span className="font-black text-xl tracking-tight text-muc-900">NBK&apos;s VIP</span>
              </Link>

              {mode === 'LUYEN_DE' && <DemNguoc />}

              {/* 3 đối tượng: Cơ bản (lớp 10) – Nâng cao (lớp 11) – Luyện đề (đội tuyển HSG) */}
              <div className="flex items-center justify-between gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
                    {DOI_TUONG.map(d => {
                        const dangChon = mode === d.mode;
                        return (
                            <button key={d.mode} onClick={() => chonDoiTuong(d.mode)} title={d.moTa} aria-pressed={dangChon}
                                className={`relative px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-colors leading-tight text-left after:absolute after:left-2.5 after:right-2.5 after:bottom-0 after:h-[3px] after:rounded-full ${dangChon ? 'bg-white text-slate-900 shadow-sm ' + d.vach : 'text-slate-500 hover:text-slate-800 after:bg-transparent'}`}>
                                <span className="flex items-center gap-1.5 whitespace-nowrap"><span className={`w-1.5 h-1.5 rounded-full ${d.nhan}`} />{d.ten}</span>
                                <span className={`hidden md:block text-[10px] font-semibold pl-3 ${dangChon ? 'text-slate-500' : 'opacity-70'}`}>{d.doiTuong}</span>
                            </button>
                        );
                    })}
                </div>

                {/* 2 chế độ: Tự học (tài liệu) – Luyện code (nộp bài, chấm tự động) */}
                <nav className="flex items-center bg-white rounded-xl p-1 border border-slate-200">
                  <a href="/tu-hoc" onClick={(e) => {
                      if (window.location.pathname === '/tu-hoc') {
                          e.preventDefault();
                          window.dispatchEvent(new Event('resetTuHoc'));
                      }
                  }} className={'cursor-pointer ' + nutCheDo(dangTuHoc)}>
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.5C10.5 5 8 4.5 4 4.5v13c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-13c-4 0-6.5.5-8 2zm0 0v13" /></svg>
                    <span className="hidden sm:inline">Tự học</span>
                  </a>
                  <Link href={trangLuyenCode} className={nutCheDo(dangLuyenCode)}>
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 8l-4 4 4 4m8-8l4 4-4 4" /></svg>
                    <span className="hidden sm:inline">Luyện code</span>
                  </Link>
                </nav>

                <button onClick={() => window.dispatchEvent(new Event('moTimNhanh'))} title="Tìm nhanh bài hoặc đề (Ctrl+K)" aria-label="Tìm nhanh bài hoặc đề"
                  className="hidden sm:flex items-center gap-2 px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-muc-700 hover:border-muc-200 transition-colors">
                  <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeWidth="2" d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" /></svg>
                  <span className="hidden xl:inline text-sm font-semibold">Tìm bài</span>
                  <kbd className="phim hidden xl:inline-block">Ctrl K</kbd>
                </button>
              </div>
            </div>
          </div>
        </header>
        <TimNhanh />
        </>
    );
}
