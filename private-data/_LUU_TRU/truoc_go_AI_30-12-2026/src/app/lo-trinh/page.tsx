"use client";

// Trang lộ trình Luyện code cho thẻ Cơ bản (lớp 10) và Nâng cao (lớp 11):
// các buổi chia theo 3 giai đoạn, mỗi buổi một thẻ (tài liệu, chấm code, đề kiểm tra, gợi ý).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMode } from "@/components/ModeContext";
import { DauDat } from "@/components/ConDau";
import { IconBook, IconBulb, IconDocument, IconSpinner } from "@/components/Icons";
import { TEN_CO_BAN, TEN_NANG_CAO } from "@/lib/tenBuoi";
import { docTienDo, layKetQua, trangThai, KetQua } from "@/lib/tienDo";

type Doc = { name: string; displayName: string; url: string; mode: string };

const GIAI_DOAN = {
  CO_BAN: [
    { ten: "Giai đoạn 1", moTa: "Nền tảng lập trình theo SGK Tin 10, buổi 8 có đề kiểm tra", tu: 1, den: 8 },
    { ten: "Giai đoạn 2", moTa: "Số học và thuật toán cơ bản, buổi 16 có đề kiểm tra", tu: 9, den: 16 },
    { ten: "Giai đoạn 3", moTa: "Chuyên đề và luyện đề Dạng 1", tu: 17, den: 24 },
  ],
  NANG_CAO: [
    { ten: "Giai đoạn 1", moTa: "Làm bài như thi thật: đọc/ghi tệp, chấm theo subtask, buổi 8 có đề kiểm tra", tu: 1, den: 8 },
    { ten: "Giai đoạn 2", moTa: "Kỹ thuật Dạng 2, buổi 16 có đề kiểm tra", tu: 9, den: 16 },
    { ten: "Giai đoạn 3", moTa: "Quy hoạch động, BFS, chia để trị, buổi 21 đến 24 là đề luyện", tu: 17, den: 24 },
  ],
};

type Tong = { vach: string; chu: string; nut: string; nen: string };
const MAU: Tong[] = [
  { vach: "bg-gd1", chu: "text-gd1", nut: "bg-gd1 hover:opacity-90", nen: "bg-gd1-nhat" },
  { vach: "bg-gd2", chu: "text-gd2", nut: "bg-gd2 hover:opacity-90", nen: "bg-gd2-nhat" },
  { vach: "bg-gd3", chu: "text-gd3", nut: "bg-gd3 hover:opacity-90", nen: "bg-gd3-nhat" },
];

export default function LoTrinhPage() {
  const router = useRouter();
  const { mode } = useMode();
  const [tests, setTests] = useState<any>({});
  const [docs, setDocs] = useState<Record<string, Doc[]>>({});
  const [dangTai, setDangTai] = useState(true);
  const [tienDo, setTienDo] = useState<Record<string, KetQua>>({});

  useEffect(() => {
    setTienDo(docTienDo());
  }, []);

  useEffect(() => {
    if (mode === "LUYEN_DE") router.replace("/luyen-de");
  }, [mode, router]);

  useEffect(() => {
    Promise.all([
      fetch("/api/tests", { cache: "no-store" }).then(r => r.json()).catch(() => ({})),
      fetch("/api/docs", { cache: "no-store" }).then(r => r.json()).catch(() => ({})),
    ]).then(([t, d]) => {
      setTests(t || {});
      setDocs(d || {});
      setDangTai(false);
    });
  }, []);

  const nangCao = mode === "DOI_TUYEN";
  const bo = nangCao ? "NANG_CAO" : "CO_BAN";
  const tien = nangCao ? "hs-nc-" : "hs-hs-";
  const tenBuoi = nangCao ? TEN_NANG_CAO : TEN_CO_BAN;

  const baiCua = (n: number): string[] => (Array.isArray(tests?.[`TUAN ${n}`]?.[bo]) ? tests[`TUAN ${n}`][bo].map(String) : []);
  const ttBuoi = (n: number): "dat" | "dang" | "chua" | "khoa" => {
    const bai = baiCua(n);
    if (!bai.length) return "khoa";
    const tt = bai.map(p => trangThai(layKetQua(tienDo, bo, `TUAN ${n}`, p)));
    if (tt.every(x => x === "dat")) return "dat";
    return tt.some(x => x !== "chua") ? "dang" : "chua";
  };

  const theBuoi = (n: number, mau: Tong) => {
    const week = `TUAN ${n}`;
    const bai: string[] = baiCua(n);
    const daDat = ttBuoi(n) === "dat";
    const bangNhan: Record<string, string> = tests?.[week]?.[bo + "_NHAN"] || {};
    const nhan: string[] = bai.map(p => String(bangNhan?.[p] || ""));
    const ds = (Array.isArray(docs?.[week]) ? docs[week] : []).filter(d => d.name.toLowerCase().startsWith(tien));
    const tim = (f: (s: string) => boolean) => ds.find(d => f(d.name.toLowerCase()));
    const huongDan = tim(s => s.includes("huong-dan"));
    const deKT = tim(s => s.includes("de-kiem-tra") && !s.includes("goi-y"));
    const goiY = tim(s => s.includes("goi-y"));
    const coKT = nhan.some(x => x.startsWith("Kiểm tra"));
    const coDeLuyen = nhan.some(x => x.startsWith("Đề luyện"));
    const mo = bai.length > 0;

    return (
      <article
        key={n}
        id={`buoi-${n}`}
        className={`scroll-mt-24 bg-paper-2 rounded-card p-5 border flex flex-col justify-between relative overflow-hidden transition-colors ${
          daDat ? "border-danger/40" : "border-rule"
        } ${mo ? "shadow-card hover:border-rule-2" : "opacity-60"}`}
      >
        <div aria-hidden="true" className={`absolute top-0 left-0 right-0 h-1 ${mau.vach}`} />
        {daDat && (
          <div className="absolute right-3 top-8" title="Em đã làm đúng hết các bài của buổi này">
            <DauDat nho />
          </div>
        )}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1 pt-1">
            <h3 className="text-base font-extrabold text-ink tabular-nums">Buổi {n}</h3>
            {coKT ? (
              <span className="px-2 py-0.5 rounded-control text-xs font-bold bg-danger text-accent-ink">Kiểm tra</span>
            ) : coDeLuyen ? (
              <span className="px-2 py-0.5 rounded-control text-xs font-bold bg-warn-soft text-warn border border-warn/25">Đề luyện</span>
            ) : !mo ? (
              <span className="px-2 py-0.5 rounded-control text-xs font-semibold bg-paper-3 text-ink-muted">Sắp mở</span>
            ) : null}
          </div>
          <p className={`text-sm font-bold ${mau.chu} mb-3 leading-snug ${daDat ? "pr-12" : ""}`}>{tenBuoi[n]}</p>
          {mo && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {bai.map((p, i) => {
                const kq = layKetQua(tienDo, bo, week, p);
                const tt = trangThai(kq);
                return (
                  <span
                    key={p}
                    title={(nhan[i] || p) + (kq ? `: tốt nhất ${kq.d}/${kq.t} test` : ": chưa nộp")}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono font-semibold text-xs rounded-control border ${
                      (nhan[i] || "").startsWith("Kiểm tra")
                        ? "bg-danger-soft text-danger border-danger/25"
                        : "bg-paper text-ink-2 border-rule"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full ${
                        tt === "dat" ? "bg-danger" : tt === "dang" ? "border border-danger bg-paper-2" : "bg-rule-2"
                      }`}
                    />
                    {i + 1}. {p.replace(/^TEST_/, "")}
                  </span>
                );
              })}
            </div>
          )}
        </div>
        {mo && (
          <div className="pt-3 border-t border-rule">
            <div className="grid grid-cols-2 gap-2">
              {huongDan ? (
                <a
                  href={encodeURI(huongDan.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`h-9 px-3 rounded-control ${mau.nut} text-accent-ink font-bold text-xs flex items-center justify-center transition-opacity whitespace-nowrap`}
                >
                  {coDeLuyen ? "Đọc đề" : "Đọc tài liệu"}
                </a>
              ) : (
                <span className="h-9 px-3 rounded-control bg-paper-3 text-ink-muted font-semibold text-xs flex items-center justify-center whitespace-nowrap">
                  Chưa có tài liệu
                </span>
              )}
              <button
                onClick={() => router.push(`/?week=${encodeURIComponent(week)}&cat=${bo}`)}
                className="h-9 px-3 rounded-control bg-paper hover:bg-accent-soft text-ink hover:text-accent font-bold text-xs border border-rule hover:border-accent/30 transition-colors whitespace-nowrap"
              >
                Chấm code
              </button>
            </div>
            {(deKT || goiY) && (
              <div className="flex flex-wrap justify-between gap-2 pt-2.5 text-xs font-bold">
                {deKT && (
                  <a
                    href={encodeURI(deKT.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-danger hover:underline"
                  >
                    <IconDocument className="w-3.5 h-3.5" />
                    <span>Đề kiểm tra</span>
                  </a>
                )}
                {goiY && (
                  <a
                    href={encodeURI(goiY.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-warn hover:underline"
                    title="Chỉ mở khi đã tự làm xong hoặc tự nghĩ ít nhất 15 phút"
                  >
                    <IconBulb className="w-3.5 h-3.5" />
                    <span>Gợi ý 3 bậc</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  const soTay = nangCao ? null : (Array.isArray(docs?.["TUAN 1"]) ? docs["TUAN 1"] : []).find(d => d.name.toLowerCase().includes("so-tay-lo-trinh-co-ban"));
  const soTayNC = nangCao ? (Array.isArray(docs?.["TUAN 1"]) ? docs["TUAN 1"] : []).find(d => d.name.toLowerCase().includes("hs-nc-so-tay")) : null;
  const st = soTay || soTayNC;

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-64px)]">
      {/* Đầu trang căn trái rõ ràng, không dùng pill eyebrow lồng nhau */}
      <header className="mb-8 pb-6 border-b border-rule flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className={`text-sm font-bold ${nangCao ? "text-nangcao" : "text-coban"}`}>
            {nangCao ? "Nâng cao, Lớp 11: đọc/ghi tệp, chấm theo subtask" : "Cơ bản, Lớp 10: nhập bàn phím, in màn hình"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight max-w-none">
            Lộ trình 24 buổi, 3 giai đoạn
          </h1>
          <p className="text-sm text-ink-2 leading-relaxed">
            Học lần lượt từng buổi: đọc tài liệu, tự làm bài rồi bấm Chấm code. Cuối giai đoạn 1 và 2 có đề kiểm tra, chấm xong mới mở gợi ý.
          </p>
        </div>
        {st && (
          <a
            href={encodeURI(st.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="h-10 inline-flex items-center justify-center gap-2 px-4 rounded-control bg-accent hover:bg-accent-hover text-accent-ink text-sm font-bold transition-colors shrink-0 self-start lg:self-end whitespace-nowrap"
          >
            <IconBook className="w-4 h-4" />
            <span>Sổ tay lộ trình</span>
          </a>
        )}
      </header>

      {/* Bản đồ tiến độ 24 buổi */}
      {!dangTai && (() => {
        const ds = Array.from({ length: 24 }, (_, i) => ({ n: i + 1, tt: ttBuoi(i + 1) }));
        const soDat = ds.filter(x => x.tt === "dat").length;
        const soMo = ds.filter(x => x.tt !== "khoa").length;
        return (
          <section aria-label="Bản đồ tiến độ 24 buổi" className="mb-10 bg-paper-2 rounded-card border border-rule shadow-card px-5 sm:px-6 py-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <p className="text-base font-extrabold text-ink">
                Bản đồ của em: <span className="text-danger tabular-nums">{soDat}</span>/{soMo} buổi đã đạt
              </p>
              <p className="text-xs text-ink-muted">Lưu trên máy này. Bấm một trạm để nhảy tới buổi đó.</p>
            </div>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-y-4 gap-x-8">
              {GIAI_DOAN[bo].map((g, gi) => (
                <li key={g.ten}>
                  <p className={`text-xs font-bold mb-2 ${MAU[gi].chu}`}>{g.ten}</p>
                  <div className="relative flex justify-between items-center">
                    <div aria-hidden="true" className={`absolute left-1 right-1 top-1/2 h-0.5 -translate-y-1/2 opacity-35 ${MAU[gi].vach}`} />
                    {ds.slice(g.tu - 1, g.den).map(({ n, tt }) => (
                      <a
                        key={n}
                        href={`#buoi-${n}`}
                        aria-label={`Buổi ${n}: ${tt === "dat" ? "đã đạt" : tt === "dang" ? "đang làm" : tt === "khoa" ? "sắp mở" : "chưa làm"}`}
                        title={`Buổi ${n}: ${tenBuoi[n]}`}
                        className={`relative z-10 flex items-center justify-center rounded-full font-bold tabular-nums transition-colors w-7 h-7 md:w-8 md:h-8 text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${
                          tt === "dat"
                            ? "bg-danger text-accent-ink"
                            : tt === "dang"
                            ? "bg-paper-2 text-danger border-2 border-danger"
                            : tt === "khoa"
                            ? "bg-paper-3 text-ink-muted border border-rule"
                            : "bg-paper-2 text-ink-2 border border-rule-2 hover:border-accent hover:text-accent"
                        }`}
                      >
                        {n}
                      </a>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        );
      })()}

      {dangTai ? (
        <div className="flex items-center justify-center gap-2.5 py-20 text-sm font-medium text-ink-muted">
          <IconSpinner className="w-5 h-5 text-accent animate-spin motion-reduce:animate-none" />
          <span>Đang tải lộ trình học…</span>
        </div>
      ) : (
        <div className="space-y-10 pb-12">
          {GIAI_DOAN[bo].map((g, gi) => (
            <section key={g.ten}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                <h2 className="text-lg sm:text-xl font-extrabold text-ink flex items-center gap-2.5 max-w-none">
                  <span aria-hidden="true" className={`w-1.5 h-5 rounded-full ${MAU[gi].vach}`} />
                  {g.ten}
                </h2>
                <span className="text-sm text-ink-muted font-medium">
                  Buổi {g.tu} đến {g.den}: {g.moTa}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
                {Array.from({ length: g.den - g.tu + 1 }, (_, i) => theBuoi(g.tu + i, MAU[gi]))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
