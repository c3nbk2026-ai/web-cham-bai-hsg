"use client";
import { useState, useEffect, useRef } from "react";
import { TEN_CO_BAN, TEN_NANG_CAO } from "@/lib/tenBuoi";
import { useMode } from "@/components/ModeContext";
import ReactMarkdown from "react-markdown";
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import {
  IconArrowLeft,
  IconBolt,
  IconBook,
  IconCheck,
  IconClose,
  IconDocument,
  IconSpark,
  IconSpinner,
} from "@/components/Icons";

export default function TuHocPage() {
    const { mode } = useMode();
    const [docsTree, setDocsTree] = useState<any>({});
    // Đội tuyển: tên các bài trong đề từng tuần (thay cho tên "Hướng dẫn tự học tuần n")
    const [baiTheoTuan, setBaiTheoTuan] = useState<Record<string, string[]>>({});
    useEffect(() => {
        fetch('/api/exams', { cache: 'no-store' }).then(r => r.json()).then((ds: any[]) => {
            const m: Record<string, string[]> = {};
            (Array.isArray(ds) ? ds : []).forEach(e => { if (e?.week && Array.isArray(e.problems)) m[e.week] = e.problems; });
            setBaiTheoTuan(m);
        }).catch(() => {});
    }, []);
    const [selectedDoc, setSelectedDoc] = useState<any>(null);
    // Nhóm tài liệu đang xem: LYTHUYET (hướng dẫn tự học) | GOIY (gợi ý tự giải đề) | SOTAY
    const [nhom, setNhom] = useState<string>('LYTHUYET');
    const [isLoading, setIsLoading] = useState(true);
    
    // Progress tracking
    const [completedDocs, setCompletedDocs] = useState<string[]>([]);
    
    // Chat feature
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatMessages, setChatMessages] = useState<{role: 'user'|'model', text: string, attachment?: {data: string, mimeType: string, name?: string}}[]>([]);
    const [chatInput, setChatInput] = useState("");
    const [attachedFile, setAttachedFile] = useState<{data: string, mimeType: string, name: string} | null>(null);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch("/api/docs")
            .then(res => res.json())
            .then(data => {
                setDocsTree(data);
                setIsLoading(false);
            })
            .catch(() => setIsLoading(false));
            
        const savedProgress = localStorage.getItem(`completedDocs_${mode}`);
        if (savedProgress) {
            try { setCompletedDocs(JSON.parse(savedProgress)); } catch(e) {}
        }
    }, [mode]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    const toggleComplete = (docUrl: string, e?: any) => {
        if (e) e.stopPropagation();
        setCompletedDocs(prev => {
            const newProgress = prev.includes(docUrl) ? prev.filter(u => u !== docUrl) : [...prev, docUrl];
            localStorage.setItem(`completedDocs_${mode}`, JSON.stringify(newProgress));
            return newProgress;
        });
    };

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
        e.target.value = ''; // Reset input
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const file = items[i].getAsFile();
                if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        const result = reader.result as string;
                        const base64Data = result.split(',')[1];
                        setAttachedFile({
                            data: base64Data,
                            mimeType: file.type,
                            name: "image_pasted.png"
                        });
                    };
                    reader.readAsDataURL(file);
                }
            }
        }
    };

    const handleSendMessage = async (e?: any) => {
        if (e) e.preventDefault();
        if ((!chatInput.trim() && !attachedFile) || !selectedDoc) return;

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
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: controller.signal,
                body: JSON.stringify({
                    message: newMsg.text,
                    documentName: selectedDoc.displayName || selectedDoc.name,
                    history: chatMessages,
                    attachment: attachedFile || undefined
                })
            });
            const data = await res.json().catch(() => ({ error: "Trợ giảng AI đang bận, em hỏi lại sau ít phút nhé." }));
            if (data.error) throw new Error(data.error);
            
            setChatMessages([...newHistory, { role: 'model', text: data.reply }]);
        } catch (err: any) {
            const text = err?.name === 'AbortError'
                ? "Trợ giảng AI đang trả lời chậm, em bấm gửi lại câu hỏi nhé."
                : err.message;
            setChatMessages([...newHistory, { role: 'model', text }]);
        } finally {
            clearTimeout(timeoutId);
            setIsChatLoading(false);
        }
    };

    const filteredDocsTree: any = {};
    const allFlatDocs: any[] = [];
    let totalDocs = 0;
    let completedCount = 0;

    const weekNum = (w: string) => parseInt(w.replace(/[^0-9]/g, '')) || 0;
    Object.keys(docsTree).sort((a, b) => weekNum(a) - weekNum(b)).forEach(week => {
        // Cơ bản: tài liệu hs-hs; Nâng cao (lớp 11): hs-nc + hướng dẫn bộ cũ hs-hsg; Luyện đề (đội tuyển): toàn bộ hs-hsg
        const thay = (doc: any) => {
            const ten = String(doc.name || '').toLowerCase();
            if (!doc.mode || doc.mode === 'ALL') return true;
            if (mode === 'DAI_TRA') return doc.mode === 'DAI_TRA';
            if (mode === 'DOI_TUYEN') return ten.startsWith('hs-nc-');   // Nâng cao chỉ dùng tài liệu lớp 11
            return doc.mode === 'DOI_TUYEN' && !ten.startsWith('hs-nc-');
        };
        const filtered = docsTree[week].filter(thay);
        if (filtered.length > 0) {
            filteredDocsTree[week] = filtered;
            filtered.forEach((d: any) => {
                allFlatDocs.push({ ...d, weekName: week });
            });
            totalDocs += filtered.length;
            completedCount += filtered.filter((d:any) => completedDocs.includes(d.url)).length;
        }
    });

    // Phân nhóm tài liệu theo tên tệp để dễ tra cứu
    const nhomCua = (d: any) => {
        const n = String(d.name || '').toLowerCase();
        if (n.includes('goi-y-tu-giai')) return 'GOIY';
        if (n.includes('so-tay')) return 'SOTAY';
        return 'LYTHUYET';
    };
    const NHOM = [
        { key: 'LYTHUYET', ten: 'Hướng dẫn tự học', moTa: 'Lý thuyết, ví dụ và bài khởi động theo tuần.' },
        { key: 'GOIY', ten: 'Gợi ý tự giải đề', moTa: 'Gợi ý 3 bậc cho đề luyện tập – chỉ mở khi đã tự nghĩ 15 phút.' },
        { key: 'SOTAY', ten: 'Sổ tay ôn thi', moTa: 'Quy trình tự học, tự sinh test, chiến thuật phòng thi.' },
    ];
    const daThay = new Set<string>();
    const docTheoNhom: any = { LYTHUYET: [], GOIY: [], SOTAY: [] };
    allFlatDocs.forEach((d: any) => {
        const k = nhomCua(d);
        if (k === 'SOTAY') { if (daThay.has(d.name)) return; daThay.add(d.name); }   // sổ tay chỉ hiện 1 lần
        docTheoNhom[k].push(d);
    });
    const nhomCoTaiLieu = NHOM.filter(g => docTheoNhom[g.key].length > 0);
    const nhomHienTai = docTheoNhom[nhom]?.length ? nhom : (nhomCoTaiLieu[0]?.key || 'LYTHUYET');
    // Trong cùng một tuần: tài liệu hướng dẫn buổi học đứng trước đề kiểm tra
    const thuTu = (d: any) => /huong-dan/i.test(d.name) ? 0 : 1;
    const hienThi = [...(docTheoNhom[nhomHienTai] || [])].sort((x: any, y: any) => weekNum(x.weekName) - weekNum(y.weekName) || thuTu(x) - thuTu(y));
    const moTaNhom = NHOM.find(g => g.key === nhomHienTai)?.moTa || '';
    // Thẻ Cơ bản / Nâng cao: xếp tài liệu thành 3 khu theo giai đoạn (buổi 1–8, 9–16, 17–24)
    const MO_TA_GD: any = mode === 'DOI_TUYEN'
        ? ['Làm bài như thi thật: đọc/ghi tệp, chấm theo subtask – buổi 8 có đề kiểm tra', 'Kỹ thuật Dạng 2 – buổi 16 có đề kiểm tra', 'Quy hoạch động, BFS, chia để trị – buổi 21–24 là đề luyện']
        : ['Nền tảng lập trình theo SGK Tin 10 – buổi 8 có đề kiểm tra', 'Số học và thuật toán cơ bản – buổi 16 có đề kiểm tra', 'Chuyên đề và luyện đề Dạng 1'];
    const phanGD: { ten: string | null; moTa: string; ds: any[] }[] = (mode !== 'LUYEN_DE' && nhomHienTai !== 'SOTAY')
        ? [[1, 8], [9, 16], [17, 24]].map(([tu, den], i) => ({
            ten: `Giai đoạn ${i + 1}`, moTa: `Buổi ${tu}–${den} · ${MO_TA_GD[i]}`,
            ds: hienThi.filter((d: any) => { const n = weekNum(d.weekName); return n >= tu && n <= den; }),
        })).filter(g => g.ds.length > 0)
        : (mode === 'LUYEN_DE' && nhomHienTai !== 'SOTAY')
            // Đội tuyển: chia như trang Luyện đề, Giai đoạn 2 (đề 19–24) lên trước
            ? [{ ten: 'Giai đoạn 2', moTa: 'Tuần 19–24 · Đề 3 câu theo khung đề Tỉnh – làm trước', tu: 19, den: 99 },
               { ten: 'Giai đoạn 1', moTa: 'Tuần 1–18 · Đề 2 câu (Dạng 1 & 2)', tu: 1, den: 18 }].map(g => ({
                ten: g.ten, moTa: g.moTa,
                ds: hienThi.filter((d: any) => { const n = weekNum(d.weekName); return n >= g.tu && n <= g.den; }),
            })).filter(g => g.ds.length > 0)
            : [{ ten: null, moTa: '', ds: hienThi }];

    const progressPercent = totalDocs === 0 ? 0 : Math.round((completedCount / totalDocs) * 100);

    // Bìa tài liệu: mỗi giai đoạn một tông màu rắn sắc nét
    const BIA_GD = ["bg-gd1", "bg-gd2", "bg-gd3"];
    const VACH_GD = ["bg-gd1", "bg-gd2", "bg-gd3"];
    const giaiDoanCua = (n: number) => mode === 'LUYEN_DE' ? (n >= 19 ? 1 : 0) : (n <= 8 ? 0 : n <= 16 ? 1 : 2);

    // RENDER DOCUMENT VIEWER + CHAT
    if (selectedDoc) {
        return (
            <div className="w-full max-w-[1440px] mx-auto p-4 h-[calc(100vh-64px)] flex flex-col md:flex-row gap-4">
                {/* Left: Document Viewer */}
                <div className={`flex-1 bg-paper-2 rounded-card shadow-card border border-rule overflow-hidden flex flex-col ${isChatOpen ? 'md:w-2/3' : 'w-full'}`}>
                    <div className="bg-paper border-b border-rule px-4 py-2.5 flex justify-between items-center gap-3 shrink-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <button
                                onClick={() => { setSelectedDoc(null); setIsChatOpen(false); setChatMessages([]); }}
                                aria-label="Quay lại thư viện"
                                className="p-2 hover:bg-paper-3 rounded-control transition-colors text-ink-2 hover:text-ink shrink-0"
                            >
                                <IconArrowLeft className="w-5 h-5" />
                            </button>
                            <h3 className="font-bold text-ink text-sm truncate">
                                {selectedDoc.displayName || selectedDoc.name.replace(/^hs-hsg[-_ ]?/i, '').replace(/^hs-hs[-_ ]?/i, '').replace('.pdf', '').replace(/[-_]/g, ' ')}
                            </h3>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                onClick={() => toggleComplete(selectedDoc.url)}
                                className={`h-9 flex items-center gap-1.5 px-3 rounded-control text-xs font-bold transition-colors border whitespace-nowrap ${
                                    completedDocs.includes(selectedDoc.url)
                                        ? 'bg-ok-soft text-ok border-ok/30'
                                        : 'bg-paper-2 text-ink-2 border-rule hover:border-rule-2 hover:text-ink'
                                }`}
                            >
                                <IconCheck className="w-4 h-4" />
                                <span className="hidden sm:inline">{completedDocs.includes(selectedDoc.url) ? 'Đã hoàn thành' : 'Đánh dấu xong'}</span>
                            </button>
                            <button
                                onClick={() => setIsChatOpen(!isChatOpen)}
                                className={`h-9 flex items-center gap-1.5 px-3 rounded-control text-xs font-bold transition-colors whitespace-nowrap ${
                                    isChatOpen
                                        ? 'bg-accent text-accent-ink hover:bg-accent-hover'
                                        : 'bg-accent-soft text-accent hover:bg-rule'
                                }`}
                            >
                                <IconSpark className="w-4 h-4" />
                                <span className="hidden sm:inline">Trợ giảng AI</span>
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 w-full h-full relative bg-paper-3">
                        <iframe src={`${selectedDoc.url}#toolbar=1&navpanes=0&scrollbar=1`} className="absolute inset-0 w-full h-full border-0" title="PDF Viewer" />
                    </div>
                </div>

                {/* Right: AI Chat */}
                {isChatOpen && (
                    <aside className="w-full md:w-1/3 bg-exam-surface rounded-card border border-exam-rule overflow-hidden flex flex-col h-[50vh] md:h-[calc(100vh-96px)] relative z-20 font-sans">
                        <div className="bg-exam-bg px-4 py-3.5 text-exam-ink shrink-0 border-b border-exam-rule">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 bg-accent text-accent-ink rounded-control flex items-center justify-center">
                                        <IconBolt className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm text-exam-ink leading-tight">Trợ giảng AI</h3>
                                        <p className="text-xs text-exam-muted">Hỏi bất cứ điều gì về tài liệu này</p>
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
                                    <p className="font-medium text-sm text-exam-muted">Chào em! Cô có thể giúp gì cho em trong bài học này?</p>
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
                            <div className="flex flex-col gap-2">
                                {attachedFile && (
                                    <div className="relative inline-block self-start">
                                        {attachedFile.mimeType.startsWith('image/') ? (
                                            <img src={`data:${attachedFile.mimeType};base64,${attachedFile.data}`} className="h-14 max-w-[100px] object-cover rounded-control border border-exam-rule" alt="Xem trước tệp" />
                                        ) : (
                                            <div className="h-9 px-3 bg-exam-surface text-exam-ink rounded-control flex items-center border border-exam-rule text-xs font-bold gap-2">
                                                <IconDocument className="w-4 h-4" />
                                                <span>{attachedFile.name}</span>
                                            </div>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setAttachedFile(null)}
                                            aria-label="Xóa tệp đính kèm"
                                            className="absolute -top-2 -right-2 bg-danger text-accent-ink rounded-full w-5 h-5 flex items-center justify-center hover:bg-danger-dark transition-colors"
                                        >
                                            <IconClose className="w-3 h-3" />
                                        </button>
                                    </div>
                                )}
                                <div className="relative flex items-center gap-2">
                                    <label
                                        title="Đính kèm ảnh hoặc tài liệu"
                                        className="cursor-pointer h-10 w-10 flex items-center justify-center text-exam-muted hover:text-exam-ink transition-colors bg-exam-surface border border-exam-rule rounded-control shrink-0"
                                    >
                                        <IconDocument className="w-4 h-4" />
                                        <input type="file" accept="image/*,.docx,.txt" className="hidden" onChange={handleFileAttach} />
                                    </label>
                                    <input
                                        type="text"
                                        value={chatInput}
                                        onChange={e => setChatInput(e.target.value)}
                                        onPaste={handlePaste}
                                        placeholder="Nhập câu hỏi hoặc dán ảnh…"
                                        className="w-full h-10 pl-3.5 pr-11 bg-exam-surface border border-exam-rule rounded-control text-sm text-exam-ink font-medium placeholder:text-exam-muted transition-colors"
                                    />
                                    <button
                                        type="submit"
                                        disabled={(!chatInput.trim() && !attachedFile) || isChatLoading}
                                        aria-label="Gửi tin nhắn"
                                        className="absolute right-1.5 h-7 px-2.5 bg-accent text-accent-ink rounded-[6px] hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-bold"
                                    >
                                        Gửi
                                    </button>
                                </div>
                            </div>
                        </form>
                    </aside>
                )}
            </div>
        );
    }

    // RENDER MAIN DASHBOARD
    return (
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[calc(100vh-64px)]">
            {/* Đầu trang căn trái + khối tiến độ gọn bên phải */}
            <header className="mb-8 pb-6 border-b border-rule flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                    <p className="text-sm font-bold text-accent">
                        {mode === 'DAI_TRA' ? 'Cơ bản, Lớp 10: Hành trình tự học' : mode === 'DOI_TUYEN' ? 'Nâng cao, Lớp 11: Hành trình tự học' : 'Luyện đề, Đội tuyển HSG: Thư viện tài liệu'}
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight max-w-none">
                        Thư viện bài giảng
                    </h1>
                </div>

                <div className="w-full lg:w-80 bg-paper-2 rounded-card p-4 border border-rule shadow-card shrink-0">
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-ink-2">Tiến độ hoàn thành</span>
                        <span className="text-xs font-bold text-accent tabular-nums">
                            {progressPercent}% ({completedCount}/{totalDocs} bài)
                        </span>
                    </div>
                    <div className="w-full h-2.5 bg-paper-3 rounded-full overflow-hidden">
                        <div className="h-full bg-accent rounded-full transition-transform duration-300 origin-left" style={{ transform: `scaleX(${progressPercent / 100})` }} />
                    </div>
                </div>
            </header>

            {isLoading ? (
                <div className="flex items-center justify-center gap-2.5 py-20 text-sm font-medium text-ink-muted">
                    <IconSpinner className="w-5 h-5 text-accent animate-spin motion-reduce:animate-none" />
                    <span>Đang tải thư viện bài giảng…</span>
                </div>
            ) : totalDocs === 0 ? (
                <div className="p-12 text-center border border-dashed border-rule-2 bg-paper-2 rounded-card">
                    <IconBook className="w-10 h-10 text-rule-2 mx-auto mb-3" />
                    <p className="text-ink-2 font-bold text-base">Chưa có tài liệu nào cho chế độ này.</p>
                </div>
            ) : (
                <div>
                    {nhomCoTaiLieu.length > 1 && (
                        <div role="tablist" aria-label="Phân loại tài liệu" className="flex flex-wrap gap-2 mb-6">
                            {nhomCoTaiLieu.map(g => (
                                <button
                                    key={g.key}
                                    role="tab"
                                    aria-selected={nhomHienTai === g.key}
                                    onClick={() => setNhom(g.key)}
                                    className={`h-9 px-4 rounded-control text-sm font-bold border transition-colors whitespace-nowrap ${
                                        nhomHienTai === g.key
                                            ? 'bg-accent text-accent-ink border-accent'
                                            : 'bg-paper-2 text-ink-2 border-rule hover:border-rule-2 hover:text-ink'
                                    }`}
                                >
                                    {g.ten}{" "}
                                    <span className={nhomHienTai === g.key ? 'opacity-80 tabular-nums' : 'text-ink-muted tabular-nums'}>
                                        ({docTheoNhom[g.key].length})
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                    {moTaNhom && <p className="text-sm font-medium text-ink-muted -mt-2 mb-6">{moTaNhom}</p>}
                    <div className="space-y-10 pb-12">
                        {phanGD.map(sec => (
                            <section key={sec.ten || 'tat-ca'}>
                                {sec.ten && (
                                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                                        <h2 className="text-lg sm:text-xl font-extrabold text-ink flex items-center gap-2.5 max-w-none">
                                            <span aria-hidden="true" className={`w-1.5 h-5 rounded-full ${VACH_GD[Number(sec.ten.replace(/\D/g, '')) - 1] || 'bg-accent'}`} />
                                            {sec.ten}
                                        </h2>
                                        <span className="text-sm text-ink-muted font-medium">{sec.moTa}</span>
                                    </div>
                                )}
                                {/* Lưới 3 cột giúp 9 bài xếp tròn 3x3 không bị thẻ cô đơn (F20) và tên tiếng Việt thoáng hơn */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                    {sec.ds.map((doc: any, idx: number) => {
                                        const bia = nhomHienTai === 'SOTAY' ? 'bg-accent' : BIA_GD[giaiDoanCua(weekNum(doc.weekName))];
                                        const cleanName = doc.displayName || doc.name.replace(/^hs-hsg[-_ ]?/i, '').replace(/^hs-hs[-_ ]?/i, '').replace('.pdf', '').replace(/[-_]/g, ' ');
                                        const isCompleted = completedDocs.includes(doc.url);
                                        const so = weekNum(doc.weekName);
                                        const ten = String(doc.name || '').toLowerCase();
                                        const laDeKT = /de-kiem-tra/.test(ten) && !/goi-y/.test(ten);
                                        const loai = /so-tay/.test(ten)
                                            ? 'Đọc trước khi bắt đầu'
                                            : /goi-y/.test(ten)
                                            ? 'Gợi ý 3 bậc'
                                            : laDeKT
                                            ? 'Đề kiểm tra: làm như thi thật, chấm xong mới mở gợi ý'
                                            : mode === 'LUYEN_DE'
                                            ? `Tuần ${so}`
                                            : 'Tài liệu học';

                                        return (
                                            <div
                                                key={idx}
                                                className={`group relative bg-paper-2 rounded-card border transition-colors hover:border-rule-2 flex items-center gap-3 p-3.5 min-h-[4.75rem] shadow-card ${
                                                    isCompleted ? 'border-danger/40' : 'border-rule'
                                                }`}
                                            >
                                                <button
                                                    onClick={() => setSelectedDoc(doc)}
                                                    className="flex items-center gap-3 flex-1 min-w-0 text-left rounded-control"
                                                    title="Mở tài liệu"
                                                >
                                                    <span className={`w-11 h-11 shrink-0 rounded-control ${bia} text-accent-ink flex items-center justify-center font-extrabold text-lg tabular-nums`}>
                                                        {nhomHienTai !== 'SOTAY' && so > 0 ? so : <IconBook className="w-5 h-5" />}
                                                    </span>
                                                    <span className="min-w-0">
                                                        {mode === 'LUYEN_DE' && nhomHienTai !== 'SOTAY' && baiTheoTuan[doc.weekName]?.length ? (
                                                            <span className="block font-mono font-bold text-ink text-sm leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                                                                {baiTheoTuan[doc.weekName].join(', ')}
                                                            </span>
                                                        ) : (
                                                            <span className="block font-bold text-ink text-sm leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                                                                {(/^\s*(buổi|tuần)\s*\d+\s*$/i.test(cleanName) && mode !== 'LUYEN_DE' && (mode === 'DOI_TUYEN' ? TEN_NANG_CAO : TEN_CO_BAN)[so]) || cleanName}
                                                            </span>
                                                        )}
                                                        {laDeKT && <span className="block text-xs font-semibold line-clamp-2 text-danger mt-0.5">{loai}</span>}
                                                    </span>
                                                </button>
                                                <button
                                                    onClick={(e) => toggleComplete(doc.url, e)}
                                                    className={`shrink-0 w-9 h-9 rounded-control border flex items-center justify-center transition-colors ${
                                                        isCompleted
                                                            ? 'bg-danger border-danger text-accent-ink'
                                                            : 'bg-paper border-rule-2 text-ink-muted hover:text-danger hover:border-danger'
                                                    }`}
                                                    title={isCompleted ? 'Bỏ đánh dấu' : 'Đánh dấu hoàn thành'}
                                                    aria-label={isCompleted ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'}
                                                    aria-pressed={isCompleted}
                                                >
                                                    <IconCheck className="w-4 h-4" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
