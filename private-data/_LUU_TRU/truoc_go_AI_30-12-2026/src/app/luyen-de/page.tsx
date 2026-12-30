"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMode } from "@/components/ModeContext";
import {
    isWeekAllowedInStrictMode,
    NHOM1_EXTRA_WEEKS,
    PROBLEM_TIER_NOTE,
} from "@/lib/sprintConfig";
import { soNgayCon, dinhDangNgay } from "@/lib/lichThi";
import { DauDat } from "@/components/ConDau";
import { docTienDo, layKetQua, trangThai, KetQua } from "@/lib/tienDo";
import ReactMarkdown from "react-markdown";
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import {
    IconArrowLeft,
    IconBolt,
    IconBook,
    IconBulb,
    IconCalendar,
    IconChevronDown,
    IconClock,
    IconClose,
    IconCode,
    IconDocument,
    IconDownload,
    IconLock,
    IconSpark,
    IconSpinner,
    IconTarget,
} from "@/components/Icons";

interface ExamItem {
    week: string;
    weekNum: number;
    title: string;
    subtitle?: string | null;
    isMockExam?: boolean;
    mockLabel?: string | null;
    unlockDate?: string | null;
    durationMin?: number;
    lockedByDate?: boolean;
    docxFile: string | null;
    pdfFile: string | null;
    docxUrl: string | null;
    pdfUrl: string | null;
    problems: string[];
}

export default function LuyenDePage() {
    const router = useRouter();
    const { setMode } = useMode();
    const [exams, setExams] = useState<ExamItem[]>([]);
    const [selectedExam, setSelectedExam] = useState<ExamItem | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [moKhoBoTro, setMoKhoBoTro] = useState(false);
    // Tiến độ cá nhân (lưu trên máy khi chấm code)
    const [tienDo, setTienDo] = useState<Record<string, KetQua>>({});
    useEffect(() => { setTienDo(docTienDo()); }, []);

    // AI Chat
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatMessages, setChatMessages] = useState<{role: 'user'|'model', text: string, attachment?: {data: string, mimeType: string, name?: string}}[]>([]);
    const [chatInput, setChatInput] = useState("");
    const [attachedFile, setAttachedFile] = useState<{data: string, mimeType: string, name: string} | null>(null);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMode('LUYEN_DE');
        fetch("/api/exams", { cache: 'no-store' })
            .then(res => res.json())
            .then(data => {
                setExams(data);
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Lỗi tải đề thi:", err);
                setIsLoading(false);
            });
        // Chỉ chạy 1 lần khi mở trang: nếu chạy lại theo setMode sẽ kéo thẻ về Luyện đề khi HS bấm Cơ bản/Nâng cao
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            const base64Data = result.split(',')[1];
            setAttachedFile({
                data: base64Data,
                mimeType: file.type,
                name: file.name
            });
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const handleSendMessage = async (e?: any) => {
        if (e) e.preventDefault();
        if ((!chatInput.trim() && !attachedFile) || !selectedExam) return;

        const newMsg = { role: 'user' as const, text: chatInput.trim(), attachment: attachedFile || undefined };
        const newHistory = [...chatMessages, newMsg];
        setChatMessages(newHistory);
        setChatInput("");
        setAttachedFile(null);
        setIsChatLoading(true);

        // Chờ tối đa 65 giây, quá thời gian thì báo cho học sinh hỏi lại
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 65000);
        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: controller.signal,
                body: JSON.stringify({
                    messages: newHistory,
                    documentName: selectedExam.title + " (" + (selectedExam.mockLabel || ("Tuần " + selectedExam.weekNum)) + ")",
                    examWeek: selectedExam.week
                })
            });
            const data = await res.json().catch(() => ({}));
            if (data.reply) {
                setChatMessages([...newHistory, { role: 'model', text: data.reply }]);
            } else {
                setChatMessages([...newHistory, { role: 'model', text: data.error || "Trợ giảng AI đang bận, em hỏi lại sau ít phút nhé." }]);
            }
        } catch (error: any) {
            const text = error?.name === 'AbortError'
                ? "Trợ giảng AI đang trả lời chậm, em bấm gửi lại câu hỏi nhé."
                : "Đã xảy ra lỗi khi gửi tin nhắn.";
            setChatMessages([...newHistory, { role: 'model', text }]);
        }
        clearTimeout(timeoutId);
        setIsChatLoading(false);
    };

    const goToSubmitCode = (week: string) => {
        // Chuyển sang trang chủ với tuần và loại bài là DE_THI
        router.push(`/?week=${encodeURIComponent(week)}&cat=DE_THI`);
    };


    // GIAO DIỆN XEM CHI TIẾT ĐỀ THI
    if (selectedExam) {
        return (
            <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] w-full max-w-[1440px] mx-auto overflow-hidden p-3 md:p-4 gap-4 relative z-10">
                {/* Panel Đọc Đề */}
                <div className="flex-1 bg-paper-2 rounded-card shadow-card border border-rule flex flex-col overflow-hidden">
                    <div className="px-4 py-3 bg-paper border-b border-rule flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <button
                                onClick={() => {
                                    setSelectedExam(null);
                                    setIsChatOpen(false);
                                }}
                                className="h-9 flex items-center gap-1.5 px-3 rounded-control bg-paper-2 hover:bg-paper-3 text-ink border border-rule font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0"
                            >
                                <IconArrowLeft className="w-4 h-4" />
                                <span>Thư viện đề</span>
                            </button>
                            <div className="min-w-0">
                                <h2 className="text-sm sm:text-base font-extrabold text-ink line-clamp-1">{selectedExam.title}</h2>
                                <p className="text-xs font-semibold text-luyende">{selectedExam.week}, Đề thi chính thức HSG</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                onClick={() => goToSubmitCode(selectedExam.week)}
                                className="h-9 flex items-center gap-1.5 px-3.5 rounded-control bg-accent hover:bg-accent-hover text-accent-ink font-bold text-xs sm:text-sm transition-colors whitespace-nowrap"
                            >
                                <IconCode className="w-4 h-4" />
                                <span>Nộp code &amp; chấm bài</span>
                            </button>

                            {selectedExam.docxUrl && (
                                <a
                                    href={selectedExam.docxUrl}
                                    download
                                    className="hidden sm:flex h-9 items-center gap-1.5 px-3 rounded-control bg-paper-2 hover:bg-paper-3 text-ink border border-rule font-bold text-xs transition-colors whitespace-nowrap"
                                    title="Tải tệp Word .docx"
                                >
                                    <IconDownload className="w-4 h-4 text-accent" />
                                    <span>Tải Word</span>
                                </a>
                            )}

                            <button
                                onClick={() => setIsChatOpen(!isChatOpen)}
                                className={`h-9 flex items-center gap-1.5 px-3 rounded-control text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                                    isChatOpen ? 'bg-accent text-accent-ink hover:bg-accent-hover' : 'bg-accent-soft text-accent hover:bg-rule'
                                }`}
                            >
                                <IconSpark className="w-4 h-4" />
                                <span className="hidden sm:inline">Trợ giảng AI</span>
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 w-full h-full relative bg-exam-bg">
                        {selectedExam.pdfUrl ? (
                            <iframe
                                src={`${selectedExam.pdfUrl}#toolbar=1&navpanes=0&scrollbar=1&zoom=100`}
                                className="absolute inset-0 w-full h-full border-0 bg-paper-2"
                                title="Nội dung đề thi"
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-exam-muted p-8 text-center">
                                <p className="font-bold text-base text-exam-ink mb-2">Đang xử lý tài liệu PDF đề thi…</p>
                                <p className="text-sm mb-4">Em có thể tải tệp Word gốc về máy để đọc:</p>
                                {selectedExam.docxUrl && (
                                    <a href={selectedExam.docxUrl} download className="h-10 inline-flex items-center px-5 bg-accent hover:bg-accent-hover text-accent-ink font-bold rounded-control text-sm transition-colors">
                                        Tải tệp Word (.docx)
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Panel AI Chat */}
                {isChatOpen && (
                    <aside className="w-full md:w-1/3 bg-exam-surface rounded-card border border-exam-rule overflow-hidden flex flex-col h-[50vh] md:h-[calc(100vh-96px)] relative z-20 font-sans">
                        <div className="bg-exam-bg px-4 py-3.5 text-exam-ink shrink-0 border-b border-exam-rule">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 bg-accent text-accent-ink rounded-control flex items-center justify-center">
                                        <IconBolt className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm text-exam-ink leading-tight">Trợ giảng AI HSG</h3>
                                        <p className="text-xs text-exam-muted">Gợi ý thuật toán, subtask và phân tích đề</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsChatOpen(false)}
                                    aria-label="Đóng trợ giảng AI"
                                    className="text-exam-muted hover:text-exam-ink bg-exam-surface hover:bg-exam-surface2 p-1.5 rounded-control transition-colors"
                                >
                                    <IconClose className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-exam-surface">
                            {chatMessages.length === 0 && (
                                <div className="text-center text-exam-muted mt-10 space-y-3 px-4">
                                    <div className="w-12 h-12 bg-exam-bg rounded-control flex items-center justify-center mx-auto text-exam-ink border border-exam-rule">
                                        <IconSpark className="w-6 h-6" />
                                    </div>
                                    <p className="font-medium text-sm text-exam-muted">Chào em! Em cần gợi ý ý tưởng hay phân tích subtask nào trong đề này?</p>
                                </div>
                            )}
                            {chatMessages.map((msg, i) => (
                                <div key={i} className={`flex gap-2.5 w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.role === 'model' && (
                                        <div className="w-7 h-7 rounded-control bg-accent text-accent-ink font-extrabold flex items-center justify-center shrink-0 mt-0.5 text-xs">
                                            AI
                                        </div>
                                    )}
                                    <div className={`max-w-[85%] ${msg.role === 'user' ? 'rounded-control px-3.5 py-2.5 text-sm bg-accent text-accent-ink' : 'text-exam-ink text-sm w-full pt-0.5'}`}>
                                        {msg.role === 'model' ? (
                                            <div className="prose prose-sm prose-invert text-exam-ink max-w-none prose-p:leading-relaxed prose-p:mb-3 prose-pre:bg-exam-bg prose-pre:border prose-pre:border-exam-rule prose-code:bg-exam-bg prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded">
                                                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{msg.text}</ReactMarkdown>
                                            </div>
                                        ) : (
                                            <div>
                                                {msg.attachment && (
                                                    <div className="mb-2">
                                                        {msg.attachment.mimeType.startsWith('image/') ? (
                                                            <img src={`data:${msg.attachment.mimeType};base64,${msg.attachment.data}`} className="max-w-[200px] rounded-control border border-exam-rule" alt="Tệp đính kèm" />
                                                        ) : (
                                                            <div className="bg-exam-surface2 text-exam-ink px-2.5 py-1.5 rounded-control text-xs font-bold inline-flex items-center gap-2 border border-exam-rule">
                                                                <IconDocument className="w-4 h-4" />
                                                                <span>{msg.attachment.name}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                                <p className="whitespace-pre-wrap font-medium leading-relaxed">{msg.text}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {isChatLoading && (
                                <div className="flex justify-start gap-2.5 w-full items-center">
                                    <div className="w-7 h-7 rounded-control bg-accent text-accent-ink font-extrabold flex items-center justify-center shrink-0 text-xs">AI</div>
                                    <div className="flex items-center gap-2 text-xs text-exam-muted">
                                        <IconSpinner className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                                        <span>Đang soạn câu trả lời…</span>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        <form onSubmit={handleSendMessage} className="p-3 bg-exam-bg border-t border-exam-rule shrink-0">
                            {attachedFile && (
                                <div className="mb-2 px-3 py-1.5 bg-exam-surface border border-exam-rule rounded-control flex items-center justify-between text-xs text-exam-ink">
                                    <span className="truncate max-w-[200px]">{attachedFile.name}</span>
                                    <button type="button" onClick={() => setAttachedFile(null)} aria-label="Xóa tệp" className="text-exam-muted hover:text-exam-danger">
                                        <IconClose className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <label title="Đính kèm tệp" className="cursor-pointer h-10 w-10 flex items-center justify-center rounded-control bg-exam-surface hover:bg-exam-surface2 text-exam-muted hover:text-exam-ink border border-exam-rule transition-colors shrink-0">
                                    <IconDocument className="w-4 h-4" />
                                    <input type="file" className="hidden" onChange={handleFileAttach} accept="image/*,.txt,.py" />
                                </label>
                                <input
                                    type="text"
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    placeholder="Hỏi trợ giảng AI…"
                                    className="flex-1 h-10 bg-exam-surface border border-exam-rule rounded-control px-3.5 text-sm text-exam-ink placeholder:text-exam-muted"
                                />
                                <button
                                    type="submit"
                                    disabled={(!chatInput.trim() && !attachedFile) || isChatLoading}
                                    className="h-10 px-3.5 bg-accent hover:bg-accent-hover text-accent-ink rounded-control disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-bold"
                                >
                                    Gửi
                                </button>
                            </div>
                        </form>
                    </aside>
                )}
            </div>
        );
    }

    // GIAO DIỆN CHÍNH: DANH SÁCH ĐỀ THI THEO TUẦN
    return (
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-64px)]">
            {/* Đầu trang căn trái + nhóm hành động tài liệu ôn thi */}
            <header className="mb-8 pb-6 border-b border-rule space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                        <p className="text-sm font-bold text-luyende">
                            Luyện đề thi HSG: Cấu trúc đề Tỉnh Lâm Đồng (Dạng 1, 2, 3)
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight max-w-none">
                            Thư viện đề thi theo tuần
                        </h1>
                        <p className="text-sm text-ink-2 leading-relaxed">
                            Đọc toàn bộ đề thi chính thức từng tuần, nộp bài để chấm chuẩn Themis theo subtask hoặc tải tệp Word về máy. Mỗi đề có Gợi ý 3 bậc (mở sau 15 phút tự nghĩ); đạt 10/10 sẽ tự mở Lời giải tối ưu.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                            href={encodeURI('/data/TUAN 9/TL_TU_HOC/hs-hsg-so-tay-tu-on-thi.pdf')}
                            target="_blank" rel="noopener noreferrer"
                            className="h-10 inline-flex items-center gap-2 px-4 rounded-control bg-accent hover:bg-accent-hover text-accent-ink text-sm font-bold transition-colors whitespace-nowrap"
                        >
                            <IconBook className="w-4 h-4" />
                            <span>Sổ tay tự ôn thi</span>
                        </a>
                        <a
                            href={encodeURI('/data/TUAN 19/TL_TU_HOC/hs-hsg-huong-dan-tu-hoc-tuan-19.pdf')}
                            target="_blank" rel="noopener noreferrer"
                            className="h-10 inline-flex items-center gap-2 px-4 rounded-control bg-paper-2 hover:bg-paper-3 text-ink border border-rule hover:border-rule-2 text-sm font-bold transition-colors whitespace-nowrap"
                        >
                            <IconCalendar className="w-4 h-4 text-luyende" />
                            <span>Lịch tự học 16/12 đến 14/01</span>
                        </a>
                    </div>
                </div>

                {/* Khối định hướng nước rút & phân luồng */}
                <div className="p-4 rounded-card bg-warn-soft border border-warn/25 text-ink text-sm space-y-1.5">
                    <div className="flex items-start gap-2">
                        <IconTarget className="w-4 h-4 text-warn shrink-0 mt-0.5" />
                        <p>
                            <strong className="font-bold">Lộ trình nước rút:</strong> ưu tiên <strong className="font-bold">Giai đoạn 2</strong> trước rồi khóa chắc <strong className="font-bold">08 đề trọng tâm GĐ1</strong>; mỗi đề làm như thi thật.
                        </p>
                    </div>
                    <p className="text-xs text-ink-2 pl-6 leading-relaxed">
                        <strong className="font-bold text-ink">Phân luồng đội tuyển:</strong> Nhóm 1 (Mũi nhọn) đạt 10/10 mọi bài và mở <em>Kho đề bổ trợ</em> bên dưới. Nhóm 2 (Bảo toàn giải) khóa cứng 10/10 Dạng 1, 2 và Dạng 3 cốt lõi; bài có nhãn{" "}
                        <span className="px-1.5 py-0.5 rounded bg-paper-2 border border-warn/30 font-bold text-warn">N2 ≥50%</span> đạt Subtask 1 là chuyển tiếp.
                    </p>
                </div>
            </header>

            {isLoading ? (
                <div className="flex items-center justify-center gap-2.5 py-20 text-sm font-medium text-ink-muted">
                    <IconSpinner className="w-5 h-5 text-accent animate-spin motion-reduce:animate-none" />
                    <span>Đang tải danh sách đề thi…</span>
                </div>
            ) : exams.length === 0 ? (
                <div className="p-12 text-center border border-dashed border-rule-2 bg-paper-2 rounded-card max-w-md mx-auto">
                    <p className="text-ink-2 font-bold text-base">Chưa tìm thấy đề thi nào trong hệ thống.</p>
                </div>
            ) : (() => {
                const sorted = [...exams].sort((a, b) => a.weekNum - b.weekNum);
                const thiThu = sorted.filter(e => e.isMockExam);
                const thuong = sorted.filter(e => !e.isMockExam);
                const gd2 = thuong.filter(e => e.weekNum >= 19);
                const gd1 = thuong.filter(e => e.weekNum < 19);
                const gd1Mo = gd1.filter(e => isWeekAllowedInStrictMode(e.weekNum));
                const boTro = gd1.filter(e => !isWeekAllowedInStrictMode(e.weekNum));
                const dang = (t: string) => (t.match(/Dạng[^()]*/)?.[0] || '').trim();

                const theDe = (exam: ExamItem, idx: number, kieu: 'moi' | 'gd1' | 'botro' | 'thithu') => {
                    const moi = kieu === 'moi';
                    const isBoTro = kieu === 'botro';
                    const isThiThu = kieu === 'thithu';
                    const khuyenNhom1 = isBoTro && NHOM1_EXTRA_WEEKS.has(exam.weekNum);
                    const gradient = isThiThu ? "bg-luyende" : moi ? "bg-gd2" : isBoTro ? "bg-rule-2" : "bg-gd1";
                    const tong = isThiThu
                        ? { chu: "text-luyende", nut: "bg-luyende hover:opacity-90" }
                        : moi
                            ? { chu: "text-gd2", nut: "bg-gd2 hover:opacity-90" }
                            : isBoTro
                                ? { chu: "text-ink-2", nut: "bg-ink hover:opacity-90" }
                                : { chu: "text-gd1", nut: "bg-gd1 hover:opacity-90" };
                    const ttBai = exam.problems.map(p => trangThai(layKetQua(tienDo, 'DE_THI', exam.week, p)));
                    const daDat = ttBai.length > 0 && ttBai.every(x => x === 'dat');
                    const conNgay = exam.unlockDate ? soNgayCon(exam.unlockDate) : 0;

                    return (
                        <article
                            key={exam.week}
                            className={`bg-paper-2 rounded-card p-5 shadow-card transition-colors border flex flex-col justify-between relative overflow-hidden ${
                                daDat ? 'border-danger/40' : moi ? 'border-gd2/45' : isThiThu ? 'border-luyende/35' : 'border-rule hover:border-rule-2'
                            }`}
                        >
                            <div aria-hidden="true" className={`absolute top-0 left-0 right-0 h-1 ${gradient}`} />
                            {daDat && (
                                <div className="absolute right-4 top-11" title="Em đã đạt 10/10 tất cả các bài của đề này">
                                    <DauDat nho chu="10/10" />
                                </div>
                            )}
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-2 pt-1">
                                    <h3 className="text-base font-extrabold text-ink">
                                        {isThiThu ? (exam.mockLabel || "Thi thử") : `Đề số ${exam.weekNum}`}
                                    </h3>
                                    {isThiThu ? (
                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-control text-xs font-bold border ${exam.lockedByDate ? 'bg-paper-3 text-ink-2 border-rule' : 'bg-luyende-soft text-luyende border-luyende/30'}`}>
                                            {exam.lockedByDate ? (
                                                <>
                                                    <IconLock className="w-3 h-3" />
                                                    <span>Mở {dinhDangNgay(exam.unlockDate || '')}</span>
                                                </>
                                            ) : (
                                                <span>4 câu, {exam.durationMin || 180} phút</span>
                                            )}
                                        </span>
                                    ) : moi ? (
                                        <span className="px-2 py-0.5 rounded-control text-xs font-bold bg-warn-soft text-warn border border-warn/25 tabular-nums">
                                            {exam.problems.length} câu, {exam.durationMin || 135} phút
                                        </span>
                                    ) : khuyenNhom1 ? (
                                        <span className="px-2 py-0.5 rounded-control text-xs font-bold bg-accent-soft text-accent">
                                            Khuyên dùng N1
                                        </span>
                                    ) : exam.weekNum === 16 ? (
                                        <span className="px-2 py-0.5 rounded-control text-xs font-bold bg-ok-soft text-ok">
                                            Mới mở: bisect
                                        </span>
                                    ) : null}
                                </div>
                                {isThiThu && exam.subtitle && (
                                    <p className="text-xs font-medium text-ink-2 mb-3 leading-relaxed">{exam.subtitle}</p>
                                )}
                                {moi && dang(exam.title) && (
                                    <p className={`text-xs font-bold ${tong.chu} mb-3 ${daDat ? 'pr-12' : ''}`}>{dang(exam.title)}</p>
                                )}
                                {exam.lockedByDate ? (
                                    <div className="mb-3 pt-3 border-t border-dashed border-rule-2 text-xs text-ink-2 space-y-1">
                                        <p className="font-bold text-ink flex items-center gap-1.5">
                                            <IconClock className="w-3.5 h-3.5 text-luyende shrink-0" />
                                            <span>{conNgay > 0 ? `Còn ${conNgay} ngày nữa tự động mở khóa` : 'Chuẩn bị mở khóa'} ({dinhDangNgay(exam.unlockDate || '')})</span>
                                        </p>
                                        <p className="text-xs text-ink-muted leading-relaxed">
                                            Đề thi thử 4 câu / 180 phút (thang 20 điểm chuẩn Tỉnh). Thi trực tiếp trên PyScripter + Themis đúng ngày thi, sau đó mở trên web để chấm lại và vá lỗi.
                                        </p>
                                    </div>
                                ) : exam.problems.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mb-4">
                                        {exam.problems.map((prob, pIdx) => {
                                            const kq = layKetQua(tienDo, 'DE_THI', exam.week, prob);
                                            const tt = ttBai[pIdx];
                                            const tier = PROBLEM_TIER_NOTE[prob];
                                            return (
                                                <span
                                                    key={prob}
                                                    title={(kq ? `Tốt nhất ${kq.d}/${kq.t} test` : 'Chưa nộp') + (tier ? `: ${tier.tip}` : '')}
                                                    className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-paper text-ink-2 font-mono font-semibold text-xs rounded-control border border-rule"
                                                >
                                                    <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${tt === 'dat' ? 'bg-danger' : tt === 'dang' ? 'border border-danger bg-paper-2' : 'bg-rule-2'}`} />
                                                    <span>{pIdx + 1}. {prob}</span>
                                                    {tier && (
                                                        <span className="font-sans text-[11px] font-bold px-1 rounded bg-warn-soft text-warn">
                                                            {tier.badge}
                                                        </span>
                                                    )}
                                                </span>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                            {exam.lockedByDate ? (
                                <div className="pt-3 border-t border-rule text-xs font-semibold text-ink-2">
                                    Bảo mật đề đến ngày thi {dinhDangNgay(exam.unlockDate || '')}
                                </div>
                            ) : (
                                <div className="pt-3 border-t border-rule">
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => setSelectedExam(exam)}
                                            className={`h-9 px-3 rounded-control ${tong.nut} text-accent-ink font-bold text-xs transition-opacity whitespace-nowrap`}
                                        >
                                            Đọc đề
                                        </button>
                                        <button
                                            onClick={() => goToSubmitCode(exam.week)}
                                            className="h-9 px-3 rounded-control bg-paper hover:bg-accent-soft text-ink hover:text-accent font-bold text-xs border border-rule hover:border-accent/30 transition-colors whitespace-nowrap"
                                        >
                                            Chấm code
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap justify-between gap-2 pt-2.5 text-xs font-semibold">
                                        <a
                                            href={encodeURI(`/data/${exam.week}/TL_TU_HOC/hs-hsg-goi-y-tu-giai-de-tuan-${exam.weekNum}.pdf`)}
                                            target="_blank" rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-warn hover:underline font-bold"
                                            title="Định hướng ý tưởng theo 3 bậc, chỉ mở khi đã tự nghĩ 15 phút"
                                        >
                                            <IconBulb className="w-3.5 h-3.5" />
                                            <span>Gợi ý 3 bậc</span>
                                        </a>
                                        {exam.docxUrl && (
                                            <a href={exam.docxUrl} download className="inline-flex items-center gap-1 text-ink-2 hover:text-ink transition-colors">
                                                <IconDownload className="w-3.5 h-3.5" />
                                                <span>Tải Word</span>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                        </article>
                    );
                };

                return (
                    <div className="space-y-10 pb-12">
                        {/* KHU VỰC 1: THI THỬ TỔNG DUYỆT */}
                        {thiThu.length > 0 && (
                            <section>
                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                    <h2 className="text-lg sm:text-xl font-extrabold text-ink flex items-center gap-2.5 max-w-none">
                                        <span aria-hidden="true" className="w-1.5 h-5 rounded-full bg-luyende" />
                                        Thi thử tổng duyệt
                                    </h2>
                                    <span className="text-sm text-ink-muted font-medium">Đề 4 câu, 180 phút, thang 20 điểm chuẩn đề Tỉnh Lâm Đồng</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                                    {thiThu.map((e, i) => theDe(e, i, 'thithu'))}
                                </div>
                            </section>
                        )}

                        {/* KHU VỰC 2: GIAI ĐOẠN 2 */}
                        {gd2.length > 0 && (
                            <section>
                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                    <h2 className="text-lg sm:text-xl font-extrabold text-ink flex items-center gap-2.5 max-w-none">
                                        <span aria-hidden="true" className="w-1.5 h-5 rounded-full bg-gd2" />
                                        Giai đoạn 2
                                    </h2>
                                    <span className="text-sm text-ink-muted font-medium">Đề 19, 20, 24 tổng hợp Dạng 1, 2, 3 (135 phút); Đề 21, 22, 23 chuyên sâu Dạng 3 (làm trước)</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                                    {gd2.map((e, i) => theDe(e, i, 'moi'))}
                                </div>
                            </section>
                        )}

                        {/* KHU VỰC 3: GIAI ĐOẠN 1 TRỌNG TÂM */}
                        <section>
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                <h2 className="text-lg sm:text-xl font-extrabold text-ink flex items-center gap-2.5 max-w-none">
                                    <span aria-hidden="true" className="w-1.5 h-5 rounded-full bg-gd1" />
                                    Giai đoạn 1
                                </h2>
                                <span className="text-sm text-ink-muted font-medium">Đề 2 câu (Dạng 1 và 2): {gd1Mo.length} đề trọng tâm nước rút (đã mở Đề 16: bisect và 2 con trỏ)</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
                                {gd1Mo.map((e, i) => theDe(e, i, 'gd1'))}
                            </div>

                            {/* KHU VỰC 4: KHO ĐỀ BỔ TRỢ NHÓM 1 */}
                            {boTro.length > 0 && (
                                <div className="mt-8 bg-paper-2 rounded-card border border-rule p-5 shadow-card">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                                                <IconBook className="w-4 h-4 text-accent" />
                                                <span>Kho đề bổ trợ ({boTro.length} đề dành cho Nhóm 1 luyện thêm)</span>
                                            </h3>
                                            <p className="text-xs text-ink-muted mt-1">
                                                Khuyên làm trước sau khi xong trọng tâm: <strong className="text-ink">Đề 5</strong> (HOANHAO), <strong className="text-ink">Đề 7</strong> (XAUDOIXUNG), <strong className="text-ink">Đề 14</strong> (GHEPCAP). Nhóm 2 không bắt buộc.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setMoKhoBoTro(v => !v)}
                                            aria-expanded={moKhoBoTro}
                                            className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-control bg-paper hover:bg-paper-3 text-ink font-bold text-xs border border-rule hover:border-rule-2 transition-colors shrink-0 whitespace-nowrap"
                                        >
                                            <span>{moKhoBoTro ? 'Thu gọn kho bổ trợ' : `Mở ${boTro.length} đề bổ trợ`}</span>
                                            <IconChevronDown className={`w-4 h-4 transition-transform motion-reduce:transition-none ${moKhoBoTro ? 'rotate-180' : ''}`} />
                                        </button>
                                    </div>
                                    {moKhoBoTro && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-5 pt-5 border-t border-rule items-start">
                                            {boTro.map((e, i) => theDe(e, i, 'botro'))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </section>
                    </div>
                );
            })()}
        </div>
    );
}
