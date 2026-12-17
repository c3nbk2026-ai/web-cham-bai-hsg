"use client";
import { useState, useEffect, useRef } from "react";
import { useMode } from "@/components/ModeContext";
import ReactMarkdown from "react-markdown";
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

export default function TuHocPage() {
    const { mode } = useMode();
    const [docsTree, setDocsTree] = useState<any>({});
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
        : [{ ten: null, moTa: '', ds: hienThi }];

    const progressPercent = totalDocs === 0 ? 0 : Math.round((completedCount / totalDocs) * 100);

    // Bìa tài liệu: mỗi giai đoạn một tông (GĐ1 ngọc lục, GĐ2 lam, GĐ3 tím mận); Sổ tay dùng mực tím
    const BIA_GD = ["from-gd1 to-gd1-dam", "from-gd2 to-gd2-dam", "from-gd3 to-gd3-dam"];
    const VACH_GD = ["bg-gd1", "bg-gd2", "bg-gd3"];
    const giaiDoanCua = (n: number) => mode === 'LUYEN_DE' ? (n >= 19 ? 1 : 0) : (n <= 8 ? 0 : n <= 16 ? 1 : 2);

    // RENDER DOCUMENT VIEWER + CHAT
    if (selectedDoc) {
        return (
            <div className="w-full max-w-[1800px] mx-auto p-4 h-[calc(100vh-64px)] flex flex-col md:flex-row gap-4">
                {/* Left: Document Viewer */}
                <div className={`flex-1 bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col transition-all duration-300 ${isChatOpen ? 'md:w-2/3' : 'w-full'}`}>
                    <div className="bg-slate-50 border-b border-slate-200 p-3 flex justify-between items-center shrink-0">
                        <div className="flex items-center gap-3">
                            <button onClick={() => { setSelectedDoc(null); setIsChatOpen(false); setChatMessages([]); }} className="p-2 hover:bg-slate-200 rounded-xl transition text-slate-600">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                            </button>
                            <h3 className="font-bold text-slate-800 text-sm truncate max-w-[200px] sm:max-w-md">
                                {selectedDoc.displayName || selectedDoc.name.replace(/^hs-hsg[-_ ]?/i, '').replace(/^hs-hs[-_ ]?/i, '').replace('.pdf', '').replace(/[-_]/g, ' ')}
                            </h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => toggleComplete(selectedDoc.url)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${completedDocs.includes(selectedDoc.url) ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                <span className="hidden sm:inline">{completedDocs.includes(selectedDoc.url) ? 'Đã hoàn thành' : 'Đánh dấu xong'}</span>
                            </button>
                            <button onClick={() => setIsChatOpen(!isChatOpen)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${isChatOpen ? 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
                                <span className="hidden sm:inline">Trợ giảng AI</span>
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 w-full h-full relative bg-slate-100">
                        <iframe src={`${selectedDoc.url}#toolbar=1&navpanes=0&scrollbar=1`} className="absolute inset-0 w-full h-full border-0" title="PDF Viewer" />
                    </div>
                </div>

                {/* Right: AI Chat */}
                {isChatOpen && (
                    <div className="w-full md:w-1/3 bg-[#211A3D] rounded-3xl shadow-2xl border border-[#3A2F63] overflow-hidden flex flex-col h-[50vh] md:h-[calc(100vh-100px)] animate-in slide-in-from-right-8 duration-300 relative z-20 font-sans">
                        <div className="bg-[#1A1332] p-4 text-white shrink-0 shadow-md relative z-10 border-b border-[#3A2F63]">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-[#6C57AA] rounded-lg flex items-center justify-center shadow-inner">
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                    </div>
                                    <h3 className="font-bold text-[#6C57AA]">Trợ giảng AI</h3>
                                </div>
                                <button onClick={() => setIsChatOpen(false)} className="text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-lg transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>
                            <p className="text-xs text-slate-400 mt-2 font-medium">Hỏi bất cứ điều gì về tài liệu này</p>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-[#211A3D] scrollbar-thin scrollbar-thumb-[#3A2F63] scrollbar-track-transparent">
                            {chatMessages.length === 0 && (
                                <div className="text-center text-slate-400 mt-10 space-y-3">
                                    <div className="w-16 h-16 bg-[#1A1332] rounded-full flex items-center justify-center mx-auto mb-4 text-[#6C57AA] shadow-inner border border-[#3A2F63]">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                                    </div>
                                    <p className="font-medium text-sm text-slate-400">Chào em! Cô có thể giúp gì cho em trong bài học này?</p>
                                </div>
                            )}
                            {chatMessages.map((msg, i) => (
                                <div key={i} className={`flex gap-3 w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.role === 'model' && (
                                        <div className="w-8 h-8 rounded-lg bg-[#6C57AA] text-white font-black flex items-center justify-center shrink-0 mt-1 shadow-sm text-xs tracking-tighter">
                                            AI
                                        </div>
                                    )}
                                    <div className={`max-w-[85%] ${msg.role === 'user' ? 'rounded-2xl px-4 py-2.5 text-sm shadow-md bg-[#6C57AA] text-white rounded-tr-sm' : 'text-slate-200 text-sm w-full pt-1'}`}>
                                        {msg.role === 'model' ? (
                                            <div className="prose prose-sm prose-invert text-slate-200 max-w-none prose-p:leading-relaxed prose-p:text-slate-200 prose-li:text-slate-200 prose-p:mb-3 prose-pre:bg-[#1A1332] prose-pre:text-slate-200 prose-pre:border prose-pre:border-[#3A2F63] prose-pre:shadow-inner prose-code:text-[#6C57AA] prose-code:bg-[#1A1332] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-strong:text-[#fbbf24] prose-strong:font-bold prose-a:text-[#6C57AA] marker:text-[#6C57AA]">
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
                                    <div className="w-8 h-8 rounded-lg bg-[#6C57AA] text-white font-black flex items-center justify-center shrink-0 mt-1 shadow-sm text-xs tracking-tighter">AI</div>
                                    <div className="px-1 py-3">
                                        <div className="flex gap-1.5">
                                            <div className="w-2 h-2 bg-[#6C57AA] rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-[#6C57AA] rounded-full animate-bounce [animation-delay:-.3s]"></div>
                                            <div className="w-2 h-2 bg-[#6C57AA] rounded-full animate-bounce [animation-delay:-.5s]"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        <form onSubmit={handleSendMessage} className="p-3 bg-[#1A1332] border-t border-[#3A2F63] shrink-0 shadow-lg relative z-10">
                            <div className="flex flex-col gap-2">
                                  {attachedFile && (
                                      <div className="relative inline-block self-start ml-12">
                                          {attachedFile.mimeType.startsWith('image/') ? (
                                              <img src={`data:${attachedFile.mimeType};base64,${attachedFile.data}`} className="h-16 max-w-[100px] object-cover rounded-lg border border-[#3A2F63] shadow-sm" alt="Preview" />
                                          ) : (
                                              <div className="h-10 px-3 bg-[#211A3D] text-slate-200 rounded-lg flex items-center justify-center border border-[#3A2F63] text-xs font-bold shadow-sm gap-2">
                                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                                                  {attachedFile.name}
                                              </div>
                                          )}
                                          <button type="button" onClick={() => setAttachedFile(null)} className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-md hover:bg-rose-600 z-10">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                          </button>
                                      </div>
                                  )}
                                  <div className="relative flex items-center gap-2">
                                      <label className="cursor-pointer p-2 text-slate-400 hover:text-[#6C57AA] transition-colors bg-[#211A3D] border border-[#3A2F63] rounded-xl shadow-sm shrink-0">
                                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
                                          <input type="file" accept="image/*,.docx,.txt" className="hidden" onChange={handleFileAttach} />
                                      </label>
                                      <input 
                                          type="text" 
                                          value={chatInput} 
                                          onChange={e => setChatInput(e.target.value)} 
                                          onPaste={handlePaste}
                                          placeholder="Nhập tin nhắn hoặc dán ảnh..." 
                                          className="w-full pl-4 pr-12 py-3 bg-[#211A3D] border border-[#3A2F63] rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#6C57AA] focus:border-[#6C57AA] transition-all shadow-inner text-slate-200 font-medium placeholder:text-slate-500"
                                      />
                                      <button type="submit" disabled={(!chatInput.trim() && !attachedFile) || isChatLoading} className="absolute right-2 p-2 bg-[#6C57AA] text-white rounded-lg hover:bg-muc-600 disabled:opacity-50 disabled:hover:bg-[#6C57AA] transition-colors shadow-sm">
                                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                                      </button>
                                  </div>
                              </div>
                        </form>
                    </div>
                )}
            </div>
        );
    }

    // RENDER MAIN DASHBOARD
    return (
        <div className="w-full max-w-[1800px] mx-auto p-4 md:p-8 min-h-[calc(100vh-64px)] relative z-10">
            {/* Header & Progress */}
            <div className="mb-10 text-center space-y-6">
                <div className="inline-flex items-center justify-center p-1.5 bg-white/60 backdrop-blur-md rounded-full shadow-sm border border-white">
                    <span className="px-4 py-1.5 bg-white rounded-full text-indigo-600 font-bold text-sm shadow-sm">
                        {mode === 'DAI_TRA' ? 'Cơ bản · Lớp 10' : mode === 'DOI_TUYEN' ? 'Nâng cao · Lớp 11' : 'Luyện đề · Đội tuyển HSG'}
                    </span>
                    <span className="px-4 py-1.5 text-slate-500 font-medium text-sm">
                        Hành trình học tập
                    </span>
                </div>

                <h1 className="text-4xl md:text-5xl font-black text-muc-900 tracking-tight leading-tight py-2">
                    Thư Viện Bài Giảng
                </h1>
                
                <div className="max-w-xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-white/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="flex justify-between items-end mb-3 relative z-10">
                        <div className="text-left">
                            <p className="text-sm font-bold text-slate-500 mb-1">Tiến độ hoàn thành</p>
                            <div className="flex items-baseline gap-1">
                                <p className="text-3xl font-black text-slate-700 tabular-nums">{progressPercent}<span className="text-xl">%</span></p>
                            </div>
                        </div>
                        <div className="bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                            <p className="text-sm font-bold text-indigo-600">{completedCount} / {totalDocs} bài</p>
                        </div>
                    </div>
                    <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner relative z-10 border border-slate-200/50">
                        <div className="h-full bg-muc-600 rounded-full transition-all duration-1000 ease-out relative" style={{ width: `${progressPercent}%` }}>
                            <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
                        </div>
                    </div>
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin shadow-lg"></div>
                </div>
            ) : totalDocs === 0 ? (
                <div className="p-12 text-center border-2 border-dashed border-slate-300 bg-white/50 backdrop-blur-sm rounded-3xl shadow-sm">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                    </div>
                    <p className="text-slate-500 font-bold text-lg">Chưa có tài liệu nào cho chế độ này!</p>
                </div>
            ) : (
                <div>
                {nhomCoTaiLieu.length > 1 && (
                    <div className="flex flex-wrap justify-center gap-2 mb-8">
                        {nhomCoTaiLieu.map(g => (
                            <button
                                key={g.key}
                                onClick={() => setNhom(g.key)}
                                className={`px-4 py-2 rounded-full text-sm font-bold border transition-all ${nhomHienTai === g.key ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'}`}
                            >
                                {g.ten} <span className={nhomHienTai === g.key ? 'text-indigo-200' : 'text-slate-400'}>({docTheoNhom[g.key].length})</span>
                            </button>
                        ))}
                    </div>
                )}
                <div className="space-y-10 pb-20">
                {phanGD.map(sec => (
                <section key={sec.ten || 'tat-ca'}>
                    {sec.ten && (
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                            <h2 className="text-xl md:text-2xl font-black text-slate-800 flex items-center gap-2.5"><span aria-hidden="true" className={`w-1.5 h-6 rounded-full ${VACH_GD[Number(sec.ten.replace(/\D/g, '')) - 1] || 'bg-muc-600'}`} />{sec.ten}</h2>
                            <span className="text-sm text-slate-500 font-medium">{sec.moTa}</span>
                        </div>
                    )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                    {sec.ds.map((doc: any, idx: number) => {
                        const gradient = nhomHienTai === 'SOTAY' ? "from-muc-600 to-muc-900" : BIA_GD[giaiDoanCua(weekNum(doc.weekName))];
                        const cleanName = doc.displayName || doc.name.replace(/^hs-hsg[-_ ]?/i, '').replace(/^hs-hs[-_ ]?/i, '').replace('.pdf', '').replace(/[-_]/g, ' ');
                        const isCompleted = completedDocs.includes(doc.url);

                        return (
                                        <div key={idx} className="group relative bg-white rounded-3xl p-2 shadow-md hover:shadow-2xl transition-all duration-300 border border-slate-100 hover:border-indigo-100 flex flex-col hover:-translate-y-1">
                                            {isCompleted && (
                                                <div className="absolute -top-3 -right-3 z-20 bg-son text-white w-9 h-9 rounded-full flex items-center justify-center shadow-md animate-in zoom-in border-2 border-white">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                                </div>
                                            )}
                                            
                                            {/* Bìa tài liệu: số buổi/tuần lớn + loại tài liệu, màu theo giai đoạn */}
                                            {(() => {
                                                const so = weekNum(doc.weekName);
                                                const ten = String(doc.name || '').toLowerCase();
                                                const nhanSo = nhomHienTai === 'SOTAY' ? 'Sổ tay' : mode === 'LUYEN_DE' ? 'Tuần' : 'Buổi';
                                                const loai = /so-tay/.test(ten) ? 'Đọc trước khi bắt đầu'
                                                    : /goi-y/.test(ten) ? 'Gợi ý 3 bậc'
                                                    : /de-kiem-tra/.test(ten) ? 'Đề kiểm tra'
                                                    : /huong-dan/.test(ten) ? 'Tài liệu học' : 'Tài liệu';
                                                return (
                                                    <div className={`relative h-28 rounded-2xl px-5 py-4 overflow-hidden flex-shrink-0 bg-gradient-to-br ${gradient} cursor-pointer text-white flex items-end justify-between`} onClick={() => setSelectedDoc(doc)}>
                                                        <div className="leading-none">
                                                            <span className="block text-xs font-semibold text-white/75 mb-1">{nhanSo}</span>
                                                            {nhomHienTai !== 'SOTAY' && so > 0
                                                                ? <span className="block text-5xl font-black tabular-nums tracking-tight">{so}</span>
                                                                : <svg aria-hidden="true" className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 6.5C10.5 5 8 4.5 4 4.5v13c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-13c-4 0-6.5.5-8 2zm0 0v13" /></svg>}
                                                        </div>
                                                        <span className="text-xs font-bold text-white/90 pb-1">{loai}</span>
                                                    </div>
                                                );
                                            })()}

                                            <div className="p-4 flex flex-col flex-1">
                                                <h3 className="font-bold text-slate-800 text-[15px] leading-snug line-clamp-2 mb-2 group-hover:text-indigo-600 transition-colors cursor-pointer" onClick={() => setSelectedDoc(doc)}>
                                                    {cleanName}
                                                </h3>
                                                <p className="text-slate-500 text-xs line-clamp-2 mb-5 flex-1 font-medium">
                                                    {/de-kiem-tra/i.test(doc.name) && !/goi-y/i.test(doc.name) ? 'Đề kiểm tra cuối giai đoạn – làm như thi thật, chấm xong mới mở gợi ý.' : moTaNhom}
                                                </p>
                                                <div className="flex items-center gap-2 mt-auto">
                                                    <button 
                                                        onClick={() => setSelectedDoc(doc)}
                                                        className="flex-1 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all text-center shadow-sm hover:shadow-md"
                                                    >
                                                        Vào học ngay
                                                    </button>
                                                    <button 
                                                        onClick={(e) => toggleComplete(doc.url, e)}
                                                        className={`p-2.5 rounded-xl border transition-all shadow-sm hover:shadow-md ${isCompleted ? 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-300' : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-emerald-500 hover:border-emerald-200'}`}
                                                        title={isCompleted ? "Bỏ đánh dấu" : "Đánh dấu hoàn thành"}
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                </div>
                </section>
                ))}
                </div>
                </div>
            )}
            
            <style dangerouslySetInnerHTML={{__html: `
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
            `}} />
        </div>
    );
}
