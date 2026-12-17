"use client";

// Trang lộ trình Luyện code cho thẻ Cơ bản (lớp 10) và Nâng cao (lớp 11):
// các buổi chia theo 3 giai đoạn, mỗi buổi một thẻ (tài liệu – chấm code – đề kiểm tra – gợi ý).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMode } from "@/components/ModeContext";
import { DauDat } from "@/components/ConDau";
import { docTienDo, layKetQua, trangThai, KetQua } from "@/lib/tienDo";

type Doc = { name: string; displayName: string; url: string; mode: string };

// Tên chủ đề từng buổi (khớp tài liệu hướng dẫn)
const TEN_CO_BAN: Record<number, string> = {
    1: 'Vào/ra dữ liệu và phép toán số học', 2: 'Câu lệnh rẽ nhánh if', 3: 'Câu lệnh lặp for', 4: 'Lặp while và xử lý chữ số',
    5: 'Ước số và số nguyên tố', 6: 'ƯCLN và BCNN', 7: 'Kiểu danh sách (list)', 8: 'Xâu ký tự',
    9: 'Hàm, tham số và gỡ lỗi', 10: 'Sắp xếp và tham lam', 11: 'Sàng Eratosthenes', 12: 'Phân tích thừa số nguyên tố',
    13: 'Lũy thừa và phép lấy dư', 14: 'Đếm bằng dict và set', 15: 'Mảng cộng dồn', 16: 'Tìm kiếm nhị phân, hai con trỏ',
    17: 'Chính phương, Fibonacci, bao hàm – loại trừ', 18: 'Đề tổng hợp Dạng 1', 19: 'Hệ cơ số, số lớn dạng xâu', 20: 'Ngày tháng và thời gian',
    21: 'Đề luyện Dạng 1 – số 1', 22: 'Đề luyện Dạng 1 – số 2', 23: 'Đề luyện Dạng 1 – số 3', 24: 'Đề luyện Dạng 1 – số 4',
};
const TEN_NANG_CAO: Record<number, string> = {
    1: 'Đọc/ghi tệp, cấu trúc bài thi', 2: 'Độ phức tạp, cộng dồn, tự sinh test', 3: 'Số học nâng cao', 4: 'Sắp xếp nhiều tiêu chí, xử lý đoạn',
    5: 'Xâu nâng cao', 6: 'Mảng hai chiều, tiền tố 2D', 7: 'Đệ quy và liệt kê', 8: 'Tìm kiếm nhị phân, bisect',
    9: 'Hai con trỏ, cửa sổ trượt', 10: 'Chặt nhị phân theo đáp án', 11: 'Tham lam', 12: 'Ngăn xếp',
    13: 'Hàng đợi và deque', 14: 'Mảng hiệu và từ điển', 15: 'Quay lui, nhánh cận', 16: 'Hàng đợi ưu tiên (heap)',
    17: 'Quy hoạch động một chiều', 18: 'Quy hoạch động: cái túi, đổi tiền', 19: 'Quy hoạch động trên xâu và lưới', 20: 'BFS trên lưới, chia để trị',
    21: 'Đề luyện tổng hợp số 1', 22: 'Đề luyện tổng hợp số 2', 23: 'Đề luyện tổng hợp số 3', 24: 'Đề luyện tổng hợp số 4',
};
const GIAI_DOAN = {
    CO_BAN: [
        { ten: 'Giai đoạn 1', moTa: 'Nền tảng lập trình theo SGK Tin 10 – buổi 8 có đề kiểm tra', tu: 1, den: 8 },
        { ten: 'Giai đoạn 2', moTa: 'Số học và thuật toán cơ bản – buổi 16 có đề kiểm tra', tu: 9, den: 16 },
        { ten: 'Giai đoạn 3', moTa: 'Chuyên đề và luyện đề Dạng 1', tu: 17, den: 24 },
    ],
    NANG_CAO: [
        { ten: 'Giai đoạn 1', moTa: 'Làm bài như thi thật: đọc/ghi tệp, chấm theo subtask – buổi 8 có đề kiểm tra', tu: 1, den: 8 },
        { ten: 'Giai đoạn 2', moTa: 'Kỹ thuật Dạng 2 – buổi 16 có đề kiểm tra', tu: 9, den: 16 },
        { ten: 'Giai đoạn 3', moTa: 'Quy hoạch động, BFS, chia để trị – buổi 21–24 là đề luyện', tu: 17, den: 24 },
    ],
};
// Mỗi giai đoạn một tông màu (vạch đầu thẻ, tên buổi, nút, nhãn trên bản đồ)
type Tong = { vach: string; chu: string; nut: string; nen: string };
const MAU: Tong[] = [
    { vach: 'bg-gd1', chu: 'text-gd1', nut: 'bg-gd1 hover:bg-gd1-dam', nen: 'bg-gd1-nhat' },
    { vach: 'bg-gd2', chu: 'text-gd2', nut: 'bg-gd2 hover:bg-gd2-dam', nen: 'bg-gd2-nhat' },
    { vach: 'bg-gd3', chu: 'text-gd3', nut: 'bg-gd3 hover:bg-gd3-dam', nen: 'bg-gd3-nhat' },
];

export default function LoTrinhPage() {
    const router = useRouter();
    const { mode } = useMode();
    const [tests, setTests] = useState<any>({});
    const [docs, setDocs] = useState<Record<string, Doc[]>>({});
    const [dangTai, setDangTai] = useState(true);
    // Tiến độ cá nhân lưu trên máy học sinh (ghi khi chấm code)
    const [tienDo, setTienDo] = useState<Record<string, KetQua>>({});
    useEffect(() => { setTienDo(docTienDo()); }, []);

    // Thẻ Luyện đề có trang riêng
    useEffect(() => { if (mode === 'LUYEN_DE') router.replace('/luyen-de'); }, [mode, router]);

    useEffect(() => {
        Promise.all([
            fetch('/api/tests', { cache: 'no-store' }).then(r => r.json()).catch(() => ({})),
            fetch('/api/docs', { cache: 'no-store' }).then(r => r.json()).catch(() => ({})),
        ]).then(([t, d]) => { setTests(t || {}); setDocs(d || {}); setDangTai(false); });
    }, []);

    const nangCao = mode === 'DOI_TUYEN';
    const bo = nangCao ? 'NANG_CAO' : 'CO_BAN';
    const tien = nangCao ? 'hs-nc-' : 'hs-hs-';
    const tenBuoi = nangCao ? TEN_NANG_CAO : TEN_CO_BAN;

    // Trạng thái một buổi: 'dat' khi mọi bài đều đúng hết test
    const baiCua = (n: number): string[] => Array.isArray(tests?.[`TUAN ${n}`]?.[bo]) ? tests[`TUAN ${n}`][bo].map(String) : [];
    const ttBuoi = (n: number): 'dat' | 'dang' | 'chua' | 'khoa' => {
        const bai = baiCua(n);
        if (!bai.length) return 'khoa';
        const tt = bai.map(p => trangThai(layKetQua(tienDo, bo, `TUAN ${n}`, p)));
        if (tt.every(x => x === 'dat')) return 'dat';
        return tt.some(x => x !== 'chua') ? 'dang' : 'chua';
    };

    const theBuoi = (n: number, mau: Tong) => {
        const week = `TUAN ${n}`;
        const bai: string[] = baiCua(n);
        const daDat = ttBuoi(n) === 'dat';
        // _NHAN là bảng { TEST_X: 'nhãn' } do api/tests đọc từ thu_tu.txt
        const bangNhan: Record<string, string> = tests?.[week]?.[bo + '_NHAN'] || {};
        const nhan: string[] = bai.map(p => String(bangNhan?.[p] || ''));
        const ds = (Array.isArray(docs?.[week]) ? docs[week] : []).filter(d => d.name.toLowerCase().startsWith(tien));
        const tim = (f: (s: string) => boolean) => ds.find(d => f(d.name.toLowerCase()));
        const huongDan = tim(s => s.includes('huong-dan'));
        const deKT = tim(s => s.includes('de-kiem-tra') && !s.includes('goi-y'));
        const goiY = tim(s => s.includes('goi-y'));
        const coKT = nhan.some(x => x.startsWith('Kiểm tra'));
        const coDeLuyen = nhan.some(x => x.startsWith('Đề luyện'));
        const mo = bai.length > 0;
        return (
            <div key={n} id={`buoi-${n}`} className={`scroll-mt-24 bg-white rounded-3xl p-5 shadow-sm border flex flex-col justify-between relative overflow-hidden transition-shadow duration-300 ${daDat ? 'border-son/30' : 'border-slate-200'} ${mo ? 'hover:shadow-lg' : 'opacity-60'}`}>
                <div className={`absolute top-0 left-0 right-0 h-1.5 ${mau.vach}`}></div>
                {daDat && <div className="absolute right-3 top-9" title="Em đã làm đúng hết các bài của buổi này"><DauDat nho /></div>}
                <div>
                    <div className="flex items-center justify-between gap-2 mb-1 pt-1">
                        <h3 className="text-lg font-black text-slate-800">Buổi {n}</h3>
                        {coKT ? <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-son text-white">Kiểm tra</span>
                            : coDeLuyen ? <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">Đề luyện</span>
                            : !mo ? <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-slate-200 text-slate-500">Sắp mở</span> : null}
                    </div>
                    <p className={`text-sm font-bold ${mau.chu} mb-3 ${daDat ? 'pr-12' : ''}`}>{tenBuoi[n]}</p>
                    {mo && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                            {bai.map((p, i) => {
                                const kq = layKetQua(tienDo, bo, week, p);
                                const tt = trangThai(kq);
                                return (
                                <span key={p} title={(nhan[i] || p) + (kq ? `: tốt nhất ${kq.d}/${kq.t} test` : ': chưa nộp')}
                                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono font-bold text-xs rounded-md border ${(nhan[i] || '').startsWith('Kiểm tra') ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                                    <span aria-hidden="true" className={`w-2 h-2 rounded-full ${tt === 'dat' ? 'bg-son' : tt === 'dang' ? 'border-2 border-son bg-white' : 'border border-slate-300 bg-white'}`} />
                                    {i + 1}. {p.replace(/^TEST_/, '')}
                                </span>
                                );
                            })}
                        </div>
                    )}
                </div>
                {mo && (
                    <div className="pt-3 border-t border-slate-100">
                        <div className="grid grid-cols-2 gap-2">
                            {huongDan ? (
                                <a href={encodeURI(huongDan.url)} target="_blank" rel="noopener noreferrer"
                                    className={`w-full py-2 px-3 rounded-xl ${mau.nut} text-white font-bold text-xs text-center transition-colors`}>
                                    {coDeLuyen ? 'Đọc đề' : 'Đọc tài liệu'}
                                </a>
                            ) : <span className="w-full py-2 px-3 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs text-center">Chưa có tài liệu</span>}
                            <button onClick={() => router.push(`/?week=${encodeURIComponent(week)}&cat=${bo}`)}
                                className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-muc-50 text-slate-700 hover:text-muc-700 font-bold text-xs border border-slate-200 hover:border-muc-200 transition-colors">
                                Chấm code
                            </button>
                        </div>
                        {(deKT || goiY) && (
                            <div className="flex justify-center gap-4 pt-2 text-[11px] font-medium">
                                {deKT && <a href={encodeURI(deKT.url)} target="_blank" rel="noopener noreferrer" className="text-rose-600 hover:text-rose-700 font-bold">📝 Đề kiểm tra</a>}
                                {goiY && <a href={encodeURI(goiY.url)} target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:text-amber-700 font-bold" title="Chỉ mở khi đã tự làm xong hoặc tự nghĩ ít nhất 15 phút">💡 Gợi ý 3 bậc</a>}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const soTay = nangCao ? null : (Array.isArray(docs?.['TUAN 1']) ? docs['TUAN 1'] : []).find(d => d.name.toLowerCase().includes('so-tay-lo-trinh-co-ban'));
    const soTayNC = nangCao ? (Array.isArray(docs?.['TUAN 1']) ? docs['TUAN 1'] : []).find(d => d.name.toLowerCase().includes('hs-nc-so-tay')) : null;
    const st = soTay || soTayNC;

    return (
        <div className="w-full max-w-[1700px] mx-auto p-4 md:p-8 min-h-[calc(100vh-64px)] relative z-10">
            <div className="mb-10 text-center space-y-4">
                <div className="inline-flex items-center justify-center p-1.5 bg-white/70 backdrop-blur-md rounded-full shadow-sm border border-white">
                    <span className={`px-4 py-1.5 text-white font-black text-xs md:text-sm rounded-full ${nangCao ? 'bg-nangcao' : 'bg-coban'}`}>
                        {nangCao ? 'Nâng cao · Lớp 11' : 'Cơ bản · Lớp 10'}
                    </span>
                    <span className="px-4 py-1.5 text-slate-600 font-semibold text-xs md:text-sm">
                        {nangCao ? 'Đọc/ghi tệp – chấm theo subtask' : 'Nhập bàn phím – in màn hình'}
                    </span>
                </div>
                <h1 className="text-3xl md:text-5xl font-black text-muc-900 tracking-tight leading-tight py-2">
                    Lộ trình 24 buổi – 3 giai đoạn
                </h1>
                <p className="max-w-2xl mx-auto text-slate-500 text-sm md:text-base font-medium">
                    Học lần lượt từng buổi: đọc tài liệu, tự làm bài rồi bấm Chấm code. Cuối giai đoạn 1 và 2 có đề kiểm tra – làm như thi thật, chấm xong mới mở gợi ý.
                </p>
                {st && (
                    <a href={encodeURI(st.url)} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs md:text-sm font-bold shadow-sm transition-colors">
                        📒 Sổ tay lộ trình – đọc trước khi bắt đầu
                    </a>
                )}
            </div>
            {!dangTai && (() => {
                // Bản đồ 24 buổi: mỗi buổi một trạm, đóng dấu son khi làm đúng hết
                const ds = Array.from({ length: 24 }, (_, i) => ({ n: i + 1, tt: ttBuoi(i + 1) }));
                const soDat = ds.filter(x => x.tt === 'dat').length;
                const soMo = ds.filter(x => x.tt !== 'khoa').length;
                return (
                    <div className="mb-10 max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 px-5 md:px-8 py-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                            <p className="text-base font-black text-slate-800">Bản đồ của em: <span className="text-son tabular-nums">{soDat}</span>/{soMo} buổi đã làm đúng hết</p>
                            <p className="text-xs text-slate-500">Lưu trên máy này. Bấm một trạm để tới buổi đó.</p>
                        </div>
                        <ol className="grid grid-cols-1 md:grid-cols-3 gap-y-3 gap-x-6">
                            {GIAI_DOAN[bo].map((g, gi) => (
                                <li key={g.ten}>
                                    <p className={`text-xs font-bold mb-2 ${MAU[gi].chu}`}>{g.ten}</p>
                                    <div className="relative flex justify-between items-center">
                                        <div aria-hidden="true" className={`absolute left-1 right-1 top-1/2 h-0.5 -translate-y-1/2 opacity-40 ${MAU[gi].vach}`} />
                                        {ds.slice(g.tu - 1, g.den).map(({ n, tt }) => (
                                            <a key={n} href={`#buoi-${n}`} aria-label={`Buổi ${n}: ${tt === 'dat' ? 'đã đạt' : tt === 'dang' ? 'đang làm' : tt === 'khoa' ? 'sắp mở' : 'chưa làm'}`}
                                                title={`Buổi ${n}: ${tenBuoi[n]}`}
                                                className={`relative z-10 flex items-center justify-center rounded-full font-bold tabular-nums transition-transform hover:scale-110 w-6 h-6 md:w-8 md:h-8 text-[10px] md:text-xs ${tt === 'dat' ? 'bg-son text-white' : tt === 'dang' ? 'bg-white text-son border-2 border-son' : tt === 'khoa' ? 'bg-slate-100 text-slate-300 border border-slate-200' : 'bg-white text-slate-500 border border-slate-300'}`}>
                                                {n}
                                            </a>
                                        ))}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                );
            })()}
            {dangTai ? (
                <div className="flex justify-center py-20">
                    <div className="w-12 h-12 border-4 border-muc-200 border-t-muc-600 rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="space-y-10 pb-20">
                    {GIAI_DOAN[bo].map((g, gi) => (
                        <section key={g.ten}>
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                <h2 className="text-xl md:text-2xl font-black text-slate-800 flex items-center gap-2.5"><span aria-hidden="true" className={`w-1.5 h-6 rounded-full ${MAU[gi].vach}`} />{g.ten}</h2>
                                <span className="text-sm text-slate-500 font-medium">Buổi {g.tu}–{g.den} · {g.moTa}</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                {Array.from({ length: g.den - g.tu + 1 }, (_, i) => theBuoi(g.tu + i, MAU[gi]))}
                            </div>
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}
