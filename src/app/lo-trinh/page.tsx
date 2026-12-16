"use client";

// Trang lộ trình Luyện code cho thẻ Cơ bản (lớp 10) và Nâng cao (lớp 11):
// các buổi chia theo 3 giai đoạn, mỗi buổi một thẻ (tài liệu – chấm code – đề kiểm tra – gợi ý).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMode } from "@/components/ModeContext";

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
const MAU = ['from-emerald-500 to-teal-600', 'from-sky-500 to-indigo-600', 'from-violet-500 to-fuchsia-600'];

export default function LoTrinhPage() {
    const router = useRouter();
    const { mode } = useMode();
    const [tests, setTests] = useState<any>({});
    const [docs, setDocs] = useState<Record<string, Doc[]>>({});
    const [dangTai, setDangTai] = useState(true);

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

    const theBuoi = (n: number, mau: string) => {
        const week = `TUAN ${n}`;
        const bai: string[] = Array.isArray(tests?.[week]?.[bo]) ? tests[week][bo].map(String) : [];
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
            <div key={n} className={`bg-white rounded-3xl p-5 shadow-md border border-slate-100 flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${mo ? 'hover:shadow-2xl hover:-translate-y-1 hover:border-emerald-200' : 'opacity-60'}`}>
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${mau}`}></div>
                <div>
                    <div className="flex items-center justify-between gap-2 mb-1 pt-1">
                        <h3 className="text-lg font-black text-slate-800">Buổi {n}</h3>
                        {coKT ? <span className="px-2 py-0.5 rounded-lg text-[11px] font-black bg-rose-500 text-white">KIỂM TRA</span>
                            : coDeLuyen ? <span className="px-2 py-0.5 rounded-lg text-[11px] font-black bg-amber-400 text-white">ĐỀ LUYỆN</span>
                            : !mo ? <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-slate-200 text-slate-500">Sắp mở</span> : null}
                    </div>
                    <p className="text-sm font-bold text-emerald-700 mb-3">{tenBuoi[n]}</p>
                    {mo && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                            {bai.map((p, i) => (
                                <span key={p} title={nhan[i] || p}
                                    className={`px-2 py-0.5 font-mono font-bold text-xs rounded-md border ${(nhan[i] || '').startsWith('Kiểm tra') ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                                    {i + 1}. {p.replace(/^TEST_/, '')}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                {mo && (
                    <div className="pt-3 border-t border-slate-100">
                        <div className="grid grid-cols-2 gap-2">
                            {huongDan ? (
                                <a href={encodeURI(huongDan.url)} target="_blank" rel="noopener noreferrer"
                                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs text-center shadow-md shadow-emerald-500/20 transition-all hover:scale-[1.02]">
                                    {coDeLuyen ? 'Đọc đề' : 'Đọc tài liệu'}
                                </a>
                            ) : <span className="w-full py-2 px-3 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs text-center">Chưa có tài liệu</span>}
                            <button onClick={() => router.push(`/?week=${encodeURIComponent(week)}&cat=${bo}`)}
                                className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs border border-slate-200 hover:border-emerald-200 transition-all">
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
                    <span className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-xs md:text-sm rounded-full shadow-sm">
                        {nangCao ? 'Nâng cao · Lớp 11' : 'Cơ bản · Lớp 10'}
                    </span>
                    <span className="px-4 py-1.5 text-slate-600 font-semibold text-xs md:text-sm">
                        {nangCao ? 'Đọc/ghi tệp – chấm theo subtask' : 'Nhập bàn phím – in màn hình'}
                    </span>
                </div>
                <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 leading-tight py-2">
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
            {dangTai ? (
                <div className="flex justify-center py-20">
                    <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin shadow-lg"></div>
                </div>
            ) : (
                <div className="space-y-10 pb-20">
                    {GIAI_DOAN[bo].map((g, gi) => (
                        <section key={g.ten}>
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                <h2 className="text-xl md:text-2xl font-black text-slate-800">{g.ten}</h2>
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
