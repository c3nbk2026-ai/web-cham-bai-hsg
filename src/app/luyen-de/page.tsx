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
            <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] w-full overflow-hidden bg-slate-100 p-2 md:p-4 gap-4 relative z-10">
                {/* Panel Đọc Đề */}
                <div className="flex-1 bg-white rounded-3xl shadow-xl border border-slate-200/80 flex flex-col overflow-hidden">
                    {/* Header Thanh Công Cụ */}
                    <div className="p-3 md:p-4 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 shadow-sm z-10">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => {
                                    setSelectedExam(null);
                                    setIsChatOpen(false);
                                }}
                                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs md:text-sm transition-all"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                                <span>Thư Viện Đề</span>
                            </button>
                            <div>
                                <h2 className="text-sm md:text-base font-black text-slate-800 line-clamp-1">{selectedExam.title}</h2>
                                <p className="text-[11px] font-semibold text-luyende">{selectedExam.week} • Đề thi chính thức HSG</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Nút vào chấm code */}
                            <button
                                onClick={() => goToSubmitCode(selectedExam.week)}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-muc-700 hover:bg-muc-600 text-white font-bold text-xs md:text-sm shadow-md shadow-muc-900/20 transition-all hover:scale-[1.02]"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                                <span>Nộp Code & Chấm Bài</span>
                            </button>

                            {/* Tải bản docx nếu có */}
                            {selectedExam.docxUrl && (
                                <a
                                    href={selectedExam.docxUrl}
                                    download
                                    className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all"
                                    title="Tải tệp Word .docx"
                                >
                                    <svg className="w-4 h-4 text-muc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                    <span>Tải Word</span>
                                </a>
                            )}

                            {/* Trợ giảng AI */}
                            <button
                                onClick={() => setIsChatOpen(!isChatOpen)}
                                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs md:text-sm font-bold transition-all shadow-sm ${isChatOpen ? 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
                                <span className="hidden sm:inline">Trợ giảng AI</span>
                            </button>
                        </div>
                    </div>

                    {/* Khung nhúng PDF Viewer */}
                    <div className="flex-1 w-full h-full relative bg-slate-800">
                        {selectedExam.pdfUrl ? (
                            <iframe
                                src={`${selectedExam.pdfUrl}#toolbar=1&navpanes=0&scrollbar=1&zoom=100`}
                                className="absolute inset-0 w-full h-full border-0 bg-white"
                                title="Nội dung đề thi"
                            />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center">
                                <p className="font-bold text-lg text-slate-200 mb-2">Đang xử lý tài liệu PDF đề thi...</p>
                                <p className="text-sm mb-4">Bạn có thể tải file Word gốc về máy để đọc:</p>
                                {selectedExam.docxUrl && (
                                    <a href={selectedExam.docxUrl} download className="px-5 py-2.5 bg-muc-600 hover:bg-muc-700 text-white font-bold rounded-xl text-sm transition-all shadow">
                                        Tải file Word (.docx)
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Panel AI Chat */}
                {isChatOpen && (
                    <div className="w-full md:w-1/3 bg-[#211A3D] rounded-3xl shadow-2xl border border-[#3A2F63] overflow-hidden flex flex-col h-[50vh] md:h-[calc(100vh-100px)] animate-in slide-in-from-right-8 duration-300 relative z-20 font-sans">
                        <div className="bg-[#1A1332] p-4 text-white shrink-0 shadow-md relative z-10 border-b border-[#3A2F63]">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-muc-500 rounded-lg flex items-center justify-center shadow-inner">
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                    </div>
                                    <h3 className="font-bold text-muc-300">Trợ giảng AI HSG</h3>
                                </div>
                                <button onClick={() => setIsChatOpen(false)} className="text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-lg transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>
                            <p className="text-xs text-slate-400 mt-2 font-medium">Hỏi gợi ý thuật toán, subtask, hoặc phân tích đề thi này</p>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-[#211A3D] scrollbar-thin scrollbar-thumb-[#3A2F63] scrollbar-track-transparent">
                            {chatMessages.length === 0 && (
                                <div className="text-center text-slate-400 mt-10 space-y-3">
                                    <div className="w-16 h-16 bg-[#1A1332] rounded-full flex items-center justify-center mx-auto mb-4 text-muc-300 shadow-inner border border-[#3A2F63]">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                                    </div>
                                    <p className="font-medium text-sm text-slate-400">Chào em! Em cần gợi ý ý tưởng hay phân tích subtask nào trong đề này?</p>
                                </div>
                            )}
                            {chatMessages.map((msg, i) => (
                                <div key={i} className={`flex gap-3 w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.role === 'model' && (
                                        <div className="w-8 h-8 rounded-lg bg-muc-600 text-white font-black flex items-center justify-center shrink-0 mt-1 shadow-sm text-xs tracking-tighter">
                                            AI
                                        </div>
                                    )}
                                    <div className={`max-w-[85%] ${msg.role === 'user' ? 'rounded-2xl px-4 py-2.5 text-sm shadow-md bg-muc-600 text-white rounded-tr-sm' : 'text-slate-200 text-sm w-full pt-1'}`}>
                                        {msg.role === 'model' ? (
                                            <div className="prose prose-sm prose-invert text-slate-200 max-w-none prose-p:leading-relaxed prose-p:text-slate-200 prose-li:text-slate-200 prose-p:mb-3 prose-pre:bg-[#1A1332] prose-pre:text-slate-200 prose-pre:border prose-pre:border-[#3A2F63] prose-pre:shadow-inner prose-code:text-muc-300 prose-code:bg-[#1A1332] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-strong:text-[#fbbf24] prose-strong:font-bold prose-a:text-muc-300 marker:text-muc-300">
                                                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{msg.text}</ReactMarkdown>
                                            </div>
                                        ) : (
                                            <div>
                                                {msg.attachment && (
                                                    <div className="mb-2">
                                                        {msg.attachment.mimeType.startsWith('image/') ? (
                                                            <img src={`data:${msg.attachment.mimeType};base64,${msg.attachment.data}`} className="max-w-[200px] rounded-lg border border-white/20 shadow-sm" alt="attachment" />
                                                        ) : (
                                                            <div className="bg-white/20 text-white p-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 border border-white/30 shadow-sm">
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
                                                                {msg.attachment.name}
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
                                <div className="flex justify-start gap-3 w-full">
                                    <div className="w-8 h-8 rounded-lg bg-muc-600 text-white font-black flex items-center justify-center shrink-0 mt-1 shadow-sm text-xs tracking-tighter">AI</div>
                                    <div className="px-1 py-3">
                                        <div className="flex gap-1.5">
                                            <div className="w-2 h-2 bg-muc-300 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-muc-300 rounded-full animate-bounce [animation-delay:-.3s]"></div>
                                            <div className="w-2 h-2 bg-muc-300 rounded-full animate-bounce [animation-delay:-.5s]"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        <form onSubmit={handleSendMessage} className="p-3 bg-[#1A1332] border-t border-[#3A2F63] shrink-0 shadow-lg relative z-10">
                            {attachedFile && (
                                <div className="mb-2 p-2 bg-[#211A3D] border border-[#3A2F63] rounded-xl flex items-center justify-between text-xs text-slate-300">
                                    <span className="truncate max-w-[200px]">{attachedFile.name}</span>
                                    <button type="button" onClick={() => setAttachedFile(null)} className="text-slate-400 hover:text-rose-400">✕</button>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <label className="cursor-pointer p-2 rounded-lg bg-[#211A3D] hover:bg-[#3A2F63] text-slate-300 transition-colors">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
                                    <input type="file" className="hidden" onChange={handleFileAttach} accept="image/*,.txt,.py" />
                                </label>
                                <input
                                    type="text"
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    placeholder="Hỏi trợ giảng AI..."
                                    className="flex-1 bg-[#211A3D] border border-[#3A2F63] rounded-xl px-4 py-2 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-muc-500/50"
                                />
                                <button type="submit" disabled={(!chatInput.trim() && !attachedFile) || isChatLoading} className="p-2 bg-muc-600 hover:bg-muc-500 text-white rounded-xl disabled:opacity-40 transition-colors">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        );
    }

    // GIAO DIỆN CHÍNH: DANH SÁCH ĐỀ THI THEO TUẦN
    return (
        <div className="w-full max-w-[1700px] mx-auto p-4 md:p-8 min-h-[calc(100vh-64px)] relative z-10">
            {/* Header Trang Luyện Đề */}
            <div className="mb-10 text-center space-y-4">
                <div className="inline-flex items-center justify-center p-1.5 bg-white/70 backdrop-blur-md rounded-full shadow-sm border border-white">
                    <span className="px-4 py-1.5 bg-luyende text-white font-black text-xs md:text-sm rounded-full">
                        Luyện Đề Thi HSG
                    </span>
                    <span className="px-4 py-1.5 text-slate-600 font-semibold text-xs md:text-sm">
                        Cấu trúc đề Tỉnh Lâm Đồng (Dạng 1 – 2 – 3)
                    </span>
                </div>

                <h1 className="text-3xl md:text-5xl font-black text-muc-900 tracking-tight leading-tight py-2">
                    Thư Viện Đề Thi Theo Tuần
                </h1>
                
                <p className="max-w-2xl mx-auto text-slate-500 text-sm md:text-base font-medium">
                    Học sinh có thể đọc toàn bộ đề thi chính thức từng tuần, xem các bài toán, bấm nộp bài để chấm trực tiếp trên hệ thống hoặc tải file Word về máy.
                </p>

                <div className="max-w-3xl mx-auto px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs md:text-sm font-medium shadow-sm space-y-1">
                    <div>
                        <span className="mr-1.5">🎯</span>
                        <strong>Lộ trình nước rút:</strong> ưu tiên <strong>Giai đoạn 2</strong> trước rồi khóa chắc <strong>08 đề trọng tâm GĐ1</strong>; mỗi đề làm như thi thật.
                    </div>
                    <div className="text-[11px] md:text-xs text-amber-800/90">
                        <strong>Phân luồng đội tuyển:</strong> <strong>Nhóm 1 (Mũi nhọn)</strong> đạt 10/10 mọi bài + mở <em>Kho đề bổ trợ</em> bên dưới · <strong>Nhóm 2 (Bảo toàn giải)</strong> khóa cứng 10/10 Dạng 1–2 &amp; Dạng 3 cốt lõi, bài có nhãn <span className="px-1.5 py-0.5 rounded bg-amber-200/70 font-bold text-amber-900">N2 ≥50%</span> đạt Subtask 1 là chuyển tiếp.
                    </div>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <a
                        href={encodeURI('/data/TUAN 9/TL_TU_HOC/hs-hsg-so-tay-tu-on-thi.pdf')}
                        target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs md:text-sm font-bold shadow-sm transition-colors"
                    >
                        📒 Sổ tay tự ôn thi – đọc trước khi luyện đề
                    </a>
                    <a
                        href={encodeURI('/data/TUAN 19/TL_TU_HOC/hs-hsg-huong-dan-tu-hoc-tuan-19.pdf')}
                        target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs md:text-sm font-bold shadow-sm transition-colors"
                    >
                        📅 Lịch tự học 16/12 – 14/01
                    </a>
                </div>
                <p className="text-xs text-slate-500">Mỗi đề có nút <strong>💡 Gợi ý 3 bậc</strong> (mở sau 15 phút tự nghĩ); đạt 10/10 sẽ tự mở <strong>Lời giải tối ưu</strong>.</p>
            </div>

            {/* Danh sách đề thi: Thi thử tổng duyệt (4 câu) – Giai đoạn 2 – Giai đoạn 1 – Kho đề bổ trợ Nhóm 1 */}
            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div className="w-12 h-12 border-4 border-muc-200 border-t-muc-600 rounded-full animate-spin shadow-lg"></div>
                </div>
            ) : exams.length === 0 ? (
                <div className="p-12 text-center border-2 border-dashed border-slate-300 bg-white/50 backdrop-blur-sm rounded-3xl shadow-sm max-w-md mx-auto">
                    <p className="text-slate-600 font-bold text-base">Chưa tìm thấy đề thi nào trong hệ thống!</p>
                </div>
            ) : (() => {
                // Hiệu ứng viền sáng cho đề giai đoạn 2
                const glowCss = `@keyframes vienSang{0%,100%{box-shadow:0 0 0 2px rgba(251,191,36,.9),0 0 14px 2px rgba(251,191,36,.45)}50%{box-shadow:0 0 0 2px rgba(16,185,129,.9),0 0 26px 6px rgba(16,185,129,.45)}}.vien-sang{animation:vienSang 2.4s ease-in-out infinite}`;
                const sorted = [...exams].sort((a, b) => a.weekNum - b.weekNum);
                const thiThu = sorted.filter(e => e.isMockExam);
                const thuong = sorted.filter(e => !e.isMockExam);
                const gd2 = thuong.filter(e => e.weekNum >= 19);
                const gd1 = thuong.filter(e => e.weekNum < 19);
                const gd1Mo = gd1.filter(e => isWeekAllowedInStrictMode(e.weekNum));
                const boTro = gd1.filter(e => !isWeekAllowedInStrictMode(e.weekNum));
                // Nhãn dạng đề rút gọn: "Dạng 1 – 2 – 3", "Dạng 3 chuyên sâu – ..."
                const dang = (t: string) => (t.match(/Dạng[^()]*/)?.[0] || '').trim();

                const theDe = (exam: ExamItem, idx: number, kieu: 'moi' | 'gd1' | 'botro' | 'thithu') => {
                    const moi = kieu === 'moi';
                    const isBoTro = kieu === 'botro';
                    const isThiThu = kieu === 'thithu';
                    const khuyenNhom1 = isBoTro && NHOM1_EXTRA_WEEKS.has(exam.weekNum);
                    // Mỗi giai đoạn một tông: Thi thử đỏ son, GĐ2 lam, GĐ1 ngọc lục, Bổ trợ trung tính
                    const gradient = isThiThu ? "bg-luyende" : moi ? "bg-gd2" : isBoTro ? "bg-slate-400" : "bg-gd1";
                    const tong = isThiThu
                        ? { chu: "text-luyende", nut: "bg-luyende hover:bg-luyende/90" }
                        : moi
                            ? { chu: "text-gd2", nut: "bg-gd2 hover:bg-gd2-dam" }
                            : isBoTro
                                ? { chu: "text-slate-600", nut: "bg-slate-700 hover:bg-slate-800" }
                                : { chu: "text-gd1", nut: "bg-gd1 hover:bg-gd1-dam" };
                    const ttBai = exam.problems.map(p => trangThai(layKetQua(tienDo, 'DE_THI', exam.week, p)));
                    const daDat = ttBai.length > 0 && ttBai.every(x => x === 'dat');
                    const conNgay = exam.unlockDate ? soNgayCon(exam.unlockDate) : 0;

                    return (
                        <div
                            key={exam.week}
                            className={`bg-white rounded-3xl p-5 shadow-sm hover:shadow-lg transition-shadow duration-300 border ${daDat ? 'border-son/30' : isThiThu ? 'border-luyende/30' : 'border-slate-200'} flex flex-col justify-between relative overflow-hidden group ${moi ? 'vien-sang' : ''}`}
                        >
                            <div className={`absolute top-0 left-0 right-0 h-1.5 ${gradient}`}></div>
                            {daDat && <div className="absolute right-4 top-[3.25rem]" title="Em đã đạt 10/10 tất cả các bài của đề này"><DauDat nho chu="10/10" /></div>}
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-2 pt-1">
                                    <h3 className="text-lg font-black text-slate-800">
                                        {isThiThu ? (exam.mockLabel || `Thi thử`) : `Đề số ${exam.weekNum}`}
                                    </h3>
                                    {isThiThu ? (
                                        <span className={`px-2 py-0.5 rounded-lg text-xs font-bold border ${exam.lockedByDate ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-rose-50 text-luyende border-rose-200'}`}>
                                            {exam.lockedByDate ? `🔒 Mở ${dinhDangNgay(exam.unlockDate || '')}` : `4 câu · ${exam.durationMin || 180}'`}
                                        </span>
                                    ) : moi ? (
                                        <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                            {exam.problems.length} câu · {exam.durationMin || 135}&apos;
                                        </span>
                                    ) : khuyenNhom1 ? (
                                        <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                            Khuyên dùng · N1
                                        </span>
                                    ) : exam.weekNum === 16 ? (
                                        <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                            Mới mở · bisect
                                        </span>
                                    ) : null}
                                </div>
                                {isThiThu && exam.subtitle && (
                                    <p className="text-xs font-semibold text-slate-600 mb-3 leading-relaxed">{exam.subtitle}</p>
                                )}
                                {moi && dang(exam.title) && (
                                    <p className={`text-xs font-bold ${tong.chu} mb-2.5 ${daDat ? 'pr-12' : ''}`}>{dang(exam.title)}</p>
                                )}
                                {exam.lockedByDate ? (
                                    <div className="mb-3 p-3 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-xs text-slate-600 space-y-1">
                                        <p className="font-bold text-slate-700">
                                            ⏳ {conNgay > 0 ? `Còn ${conNgay} ngày nữa tự động mở khóa` : 'Chuẩn bị mở khóa'} ({dinhDangNgay(exam.unlockDate || '')})
                                        </p>
                                        <p className="text-[11px] text-slate-500 leading-relaxed">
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
                                                    title={(kq ? `Tốt nhất ${kq.d}/${kq.t} test` : 'Chưa nộp') + (tier ? ` — ${tier.tip}` : '')}
                                                    className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 text-slate-600 font-mono font-bold text-xs rounded-md border border-slate-200"
                                                >
                                                    <span aria-hidden="true" className={`w-2 h-2 rounded-full ${tt === 'dat' ? 'bg-son' : tt === 'dang' ? 'border-2 border-son bg-white' : 'border border-slate-300 bg-white'}`} />
                                                    <span>{pIdx + 1}. {prob}</span>
                                                    {tier && (
                                                        <span className="font-sans text-[10px] font-bold px-1 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-200/80">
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
                                <div className="pt-3 border-t border-slate-100 text-center text-[11px] font-semibold text-slate-400">
                                    Bảo mật đề đến ngày thi {dinhDangNgay(exam.unlockDate || '')}
                                </div>
                            ) : (
                                <div className="pt-3 border-t border-slate-100">
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => setSelectedExam(exam)}
                                            className={`w-full py-2 px-3 rounded-xl ${tong.nut} text-white font-bold text-xs transition-colors`}
                                        >
                                            Đọc đề
                                        </button>
                                        <button
                                            onClick={() => goToSubmitCode(exam.week)}
                                            className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-muc-50 text-slate-700 hover:text-muc-700 font-bold text-xs border border-slate-200 hover:border-muc-200 transition-colors"
                                        >
                                            Chấm code
                                        </button>
                                    </div>
                                    <div className="flex justify-center gap-4 pt-2 text-[11px] font-medium">
                                        <a
                                            href={encodeURI(`/data/${exam.week}/TL_TU_HOC/hs-hsg-goi-y-tu-giai-de-tuan-${exam.weekNum}.pdf`)}
                                            target="_blank" rel="noopener noreferrer"
                                            className="text-amber-600 hover:text-amber-700 font-bold"
                                            title="Định hướng ý tưởng theo 3 bậc – chỉ mở khi đã tự nghĩ 15 phút"
                                        >
                                            💡 Gợi ý 3 bậc
                                        </a>
                                        {exam.docxUrl && (
                                            <a href={exam.docxUrl} download className="text-slate-400 hover:text-slate-700 transition-colors">
                                                Tải tệp Word
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                };

                return (
                    <div className="space-y-10 pb-20">
                        <style>{glowCss}</style>

                        {/* KHU VỰC 1: THI THỬ TỔNG DUYỆT 4 CÂU / 180 PHÚT */}
                        {thiThu.length > 0 && (
                            <section>
                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                    <h2 className="text-xl md:text-2xl font-black text-slate-800 flex items-center gap-2.5">
                                        <span aria-hidden="true" className="w-1.5 h-6 rounded-full bg-luyende" />
                                        Thi thử tổng duyệt
                                    </h2>
                                    <span className="text-sm text-slate-500 font-medium">Đề 4 câu · 180 phút · Thang 20 điểm chuẩn đề Tỉnh Lâm Đồng</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {thiThu.map((e, i) => theDe(e, i, 'thithu'))}
                                </div>
                            </section>
                        )}

                        {/* KHU VỰC 2: GIAI ĐOẠN 2 (ĐỀ 19 - 24) */}
                        {gd2.length > 0 && (
                            <section>
                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                    <h2 className="text-xl md:text-2xl font-black text-slate-800 flex items-center gap-2.5"><span aria-hidden="true" className="w-1.5 h-6 rounded-full bg-gd2" />Giai đoạn 2</h2>
                                    <span className="text-sm text-slate-500 font-medium">Đề 19, 20, 24: tổng hợp Dạng 1–2–3 (135&apos;) · Đề 21, 22, 23: chuyên sâu Dạng 3 – làm trước</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {gd2.map((e, i) => theDe(e, i, 'moi'))}
                                </div>
                            </section>
                        )}

                        {/* KHU VỰC 3: GIAI ĐOẠN 1 TRỌNG TÂM (8 ĐỀ) */}
                        <section>
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                <h2 className="text-xl md:text-2xl font-black text-slate-800 flex items-center gap-2.5"><span aria-hidden="true" className="w-1.5 h-6 rounded-full bg-gd1" />Giai đoạn 1</h2>
                                <span className="text-sm text-slate-500 font-medium">Đề 2 câu (Dạng 1 &amp; 2) – {gd1Mo.length} đề trọng tâm nước rút (đã mở Đề 16: bisect &amp; 2 con trỏ)</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                {gd1Mo.map((e, i) => theDe(e, i, 'gd1'))}
                            </div>

                            {/* KHU VỰC 4: KHO ĐỀ BỔ TRỢ NHÓM 1 (MỞ ĐƯỢC, THU GỌN MẶC ĐỊNH) */}
                            {boTro.length > 0 && (
                                <div className="mt-8 bg-white/80 rounded-3xl border border-slate-200 p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
                                                <span>📚</span>
                                                <span>Kho đề bổ trợ ({boTro.length} đề — dành cho Nhóm 1 luyện thêm &amp; rèn tốc độ)</span>
                                            </h3>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                Khuyên làm trước cho Nhóm 1 sau khi xong trọng tâm: <strong>Đề 5</strong> (HOANHAO), <strong>Đề 7</strong> (XAUDOIXUNG), <strong>Đề 14</strong> (GHEPCAP). Nhóm 2 không bắt buộc.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setMoKhoBoTro(v => !v)}
                                            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200 transition-colors shrink-0"
                                        >
                                            {moKhoBoTro ? 'Thu gọn kho bổ trợ ▲' : `Mở ${boTro.length} đề bổ trợ ▼`}
                                        </button>
                                    </div>
                                    {moKhoBoTro && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-5 pt-5 border-t border-slate-100">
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
