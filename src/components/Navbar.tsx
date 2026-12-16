"use client";
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useMode } from './ModeContext';

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { mode, setMode } = useMode();
    const [showHistory, setShowHistory] = useState(false);
    const [history, setHistory] = useState<any[]>([]);

    const [historyNote, setHistoryNote] = useState("");

    useEffect(() => {
        if (!showHistory) return;
        // Ưu tiên lịch sử trên máy chủ (theo học sinh đã đăng nhập, xem được ở mọi máy)
        setHistoryNote("Đang tải lịch sử...");
        fetch('/api/history', { cache: 'no-store' })
            .then(async r => {
                const d = await r.json().catch(() => ({}));
                if (r.ok && Array.isArray(d.items)) {
                    setHistory(d.items);
                    setHistoryNote(d.items.length ? "" : "Em chưa nộp bài nào.");
                } else {
                    // Chưa đăng nhập / lỗi: hiện lịch sử lưu trên máy này
                    const h = JSON.parse(localStorage.getItem('submissionHistory') || '[]');
                    setHistory(h);
                    setHistoryNote((d.error || "Không tải được lịch sử từ máy chủ.") + " Dưới đây là lịch sử lưu trên máy này.");
                }
            })
            .catch(() => {
                setHistory(JSON.parse(localStorage.getItem('submissionHistory') || '[]'));
                setHistoryNote("Mất kết nối. Dưới đây là lịch sử lưu trên máy này.");
            });
    }, [showHistory]);

    if (pathname === '/thi') return null;

    // Đối tượng sử dụng từng thẻ
    const DOI_TUONG: { mode: 'DAI_TRA' | 'DOI_TUYEN' | 'LUYEN_DE'; ten: string; doiTuong: string; moTa: string; mau: string }[] = [
        { mode: 'DAI_TRA', ten: 'Cơ bản', doiTuong: 'Lớp 10', moTa: 'Lớp 10: 24 buổi, nhập từ bàn phím – in ra màn hình', mau: 'bg-white text-indigo-600' },
        { mode: 'DOI_TUYEN', ten: 'Nâng cao 🚀', doiTuong: 'Lớp 11', moTa: 'Lớp 11: 24 buổi, đọc/ghi tệp, chấm chuẩn Themis', mau: 'bg-gradient-to-r from-rose-500 to-amber-500 text-white' },
        { mode: 'LUYEN_DE', ten: 'Luyện đề 📝', doiTuong: 'Đội tuyển HSG', moTa: 'Đội tuyển HSG cấp Tỉnh: 24 đề luyện, gợi ý, sổ tay ôn thi', mau: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white' },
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

    let logoBg = 'bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-indigo-500/30';
    let logoText = 'bg-gradient-to-r from-indigo-600 to-cyan-600';
    if (mode === 'DOI_TUYEN') {
        logoBg = 'bg-gradient-to-br from-amber-500 to-rose-600 shadow-rose-500/30';
        logoText = 'bg-gradient-to-r from-rose-600 to-amber-600';
    } else if (mode === 'LUYEN_DE') {
        logoBg = 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/30';
        logoText = 'bg-gradient-to-r from-emerald-600 to-teal-600';
    }

    return (
        <header className="bg-white/70 backdrop-blur-2xl border-b border-white/50 shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-lg transition-colors ${logoBg}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                </div>
                <div className={`font-black text-xl tracking-tight text-transparent bg-clip-text hidden sm:block ${logoText}`}>
                  ProCoder VIP
                </div>
              </div>

              {/* 3 đối tượng: Cơ bản (lớp 10) – Nâng cao (lớp 11) – Luyện đề (đội tuyển HSG) */}
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center bg-slate-200/50 rounded-xl p-1 shadow-inner border border-slate-200">
                    {DOI_TUONG.map(d => {
                        const dangChon = mode === d.mode;
                        return (
                            <button key={d.mode} onClick={() => chonDoiTuong(d.mode)} title={d.moTa}
                                className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all leading-tight text-left ${dangChon ? d.mau + ' shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                <span className="block">{d.ten}</span>
                                <span className={`hidden md:block text-[10px] font-semibold ${dangChon ? 'opacity-90' : 'opacity-70'}`}>{d.doiTuong}</span>
                            </button>
                        );
                    })}
                </div>

                {/* 2 chế độ: Tự học (tài liệu) – Luyện code (nộp bài, chấm tự động) */}
                <nav className="flex items-center bg-white/80 rounded-xl p-1 border border-slate-200 shadow-sm">
                  <a href="/tu-hoc" onClick={(e) => {
                      if (window.location.pathname === '/tu-hoc') {
                          e.preventDefault();
                          window.dispatchEvent(new Event('resetTuHoc'));
                      }
                  }} className={`cursor-pointer px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${dangTuHoc ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-indigo-600'}`}>
                    📖 Tự học
                  </a>
                  <Link href={trangLuyenCode} className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${dangLuyenCode ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-indigo-600'}`}>
                    💻 Luyện code
                  </Link>
                </nav>
                <button onClick={() => setShowHistory(true)} className="hidden lg:inline-flex px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-sm font-bold shadow-md shadow-indigo-500/20 hover:scale-105 transition-transform">
                  Lịch sử nộp bài
                </button>
              </div>
            </div>
          </div>

          {/* History Modal */}
          {showHistory && (
              <div 
                  className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
                  onClick={() => setShowHistory(false)}
              >
                  <div 
                      className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
                      onClick={(e) => e.stopPropagation()}
                  >
                      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                          <h3 className="font-bold text-lg text-slate-800">Lịch sử chấm bài (Gần đây)</h3>
                          <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-rose-500">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                          </button>
                      </div>
                      <div className="p-6 overflow-y-auto flex-1">
                          {historyNote && <p className="text-sm text-slate-500 mb-4">{historyNote}</p>}
                          {history.length === 0 ? (
                              <p className="text-center text-slate-500 italic py-10">Chưa có bài nộp nào.</p>
                          ) : (
                              <div className="space-y-4">
                                  {history.map((item, idx) => (
                                      <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                                          <div className="flex justify-between items-center mb-2">
                                              <div className="font-bold text-indigo-700">{item.problem}</div>
                                              <div className={`px-3 py-1 rounded-full text-xs font-bold ${item.score === item.maxScore ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                  {item.score} / {item.maxScore} điểm
                                              </div>
                                          </div>
                                          <div className="text-xs text-slate-500 mb-2">{item.date} • {item.week}{item.loaiBai ? " • " + item.loaiBai : ""}{item.nhom ? " • " + item.nhom : ""}</div>
                                          <pre className="bg-slate-900 text-slate-300 p-3 rounded-lg text-xs overflow-x-auto">
                                              {item.code}
                                          </pre>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          )}
        </header>
    );
}
