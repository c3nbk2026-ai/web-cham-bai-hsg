"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

import { useMode } from "@/components/ModeContext";
import { fingerprintOutput } from "@/lib/gradingShared";
import { PyRunner } from "@/lib/pyRunner";
import { PyDiagnostic, parseRuntimeTraceback } from "@/lib/pyDiagnostics";
import {
  isWeekAllowedInStrictMode,
  isMockExamWeek,
  isMockExamUnlocked,
  weekDisplayLabel,
  weekNumberOf,
} from "@/lib/sprintConfig";
import { ghiTienDo } from "@/lib/tienDo";
import {
  IconBolt,
  IconBook,
  IconCheck,
  IconClock,
  IconClose,
  IconCode,
  IconDocument,
  IconDownload,
  IconLock,
  IconPlay,
  IconSpinner,
  IconTarget,
  IconTerminal,
} from "@/components/Icons";

export default function Home() {
  const { mode, logout } = useMode();
  const [structure, setStructure] = useState<any>({});
  const [week, setWeek] = useState("");
  const [category, setCategory] = useState("TL_TU_HOC");
  const [problem, setProblem] = useState("");
  const [code, setCode] = useState("# Viết code tại đây\n");
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Bộ chạy Python trong luồng riêng (chống treo trang khi code lặp vô hạn)
  const runnerRef = useRef<PyRunner | null>(null);
  const getRunner = () => {
    if (!runnerRef.current) runnerRef.current = new PyRunner();
    return runnerRef.current;
  };
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const lintReqIdRef = useRef(0);
  const [diagnostics, setDiagnostics] = useState<PyDiagnostic[]>([]);
  const [runtimeDiag, setRuntimeDiag] = useState<PyDiagnostic | null>(null);
  const [linterState, setLinterState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [showProblems, setShowProblems] = useState(true);

  const applyMonacoMarkers = (items: PyDiagnostic[]) => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;
    const lineCount = model.getLineCount();
    const markers = items.map((d) => {
      const startLineNumber = Math.min(Math.max(1, d.line), lineCount);
      const endLineNumber = Math.min(Math.max(startLineNumber, d.endLine || d.line), lineCount);
      const maxStartCol = model.getLineMaxColumn(startLineNumber);
      const maxEndCol = model.getLineMaxColumn(endLineNumber);
      const startColumn = Math.min(Math.max(1, d.col || 1), maxStartCol);
      const endColumn = Math.min(
        Math.max(startLineNumber === endLineNumber ? startColumn + 1 : 1, d.endCol || startColumn + 1),
        Math.max(2, maxEndCol)
      );
      const fullMsg = `${d.code}: ${d.message}`;
      return {
        severity: d.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
        startLineNumber,
        startColumn,
        endLineNumber,
        endColumn,
        message: fullMsg,
        source: 'Python',
      };
    });
    monaco.editor.setModelMarkers(model, 'python-lint', markers);
  };

  const jumpToDiagnostic = (d: PyDiagnostic) => {
    const editor = editorRef.current;
    if (!editor) return;
    const line = Math.max(1, d.line || 1);
    const col = Math.max(1, d.col || 1);
    editor.revealLineInCenter(line);
    editor.setPosition({ lineNumber: line, column: col });
    editor.focus();
  };

  // Tải sẵn trình biên dịch Python khi vào trang để báo lỗi cú pháp ngay lúc gõ
  useEffect(() => {
    let cancelled = false;
    getRunner()
      .warmup()
      .then(() => { if (!cancelled) setLinterState('ready'); })
      .catch(() => { if (!cancelled) setLinterState('error'); });
    return () => { cancelled = true; };
  }, []);

  // Kiểm tra cú pháp & biến chưa khai báo theo thời gian thực (debounce 350ms)
  useEffect(() => {
    if (linterState !== 'ready' || isLoading) return;
    const reqId = ++lintReqIdRef.current;
    const timer = setTimeout(() => {
      getRunner()
        .lint(code)
        .then((diags) => {
          if (lintReqIdRef.current !== reqId) return;
          setDiagnostics(diags);
        })
        .catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  }, [code, linterState, isLoading]);

  // Đồng bộ danh sách lỗi/cảnh báo lên gạch chân sóng của Monaco Editor
  useEffect(() => {
    const combined = runtimeDiag ? [runtimeDiag, ...diagnostics] : diagnostics;
    applyMonacoMarkers(combined);
  }, [diagnostics, runtimeDiag]);

  const [progress, setProgress] = useState("");
  // Đăng nhập bằng mã PIN: studentName = tên đã đăng nhập ("" = chưa đăng nhập)
  const [loginName, setLoginName] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    fetch("/api/login", { cache: 'no-store' })
      .then(r => r.json())
      .then(d => { if (d.name) setStudentName(d.name); })
      .catch(() => {});
  }, []);

  const handleLogin = async () => {
    if (!loginName) return setLoginError("Em chọn tên của mình.");
    if (!/^\d{6}$/.test(pinInput.trim())) return setLoginError("Mã PIN gồm 6 chữ số.");
    setIsLoggingIn(true);
    setLoginError("");
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: loginName, pin: pinInput.trim() })
      });
      const d = await r.json();
      if (r.ok && d.name) {
        setStudentName(d.name);
        setPinInput("");
      } else {
        setLoginError(d.error || "Đăng nhập không thành công.");
      }
    } catch (e) {
      setLoginError("Lỗi kết nối, em thử lại nhé.");
    }
    setIsLoggingIn(false);
  };

  const handleLogout = async () => {
    await logout();
    setStudentName("");
    setResults([]);
    setSubtaskSummary(null);
  };
  const [subtaskSummary, setSubtaskSummary] = useState<any>(null);
  // Lời giải tối ưu: chỉ mở khi đạt 10/10 bài trong DE_THI (máy chủ kiểm tra chữ ký điểm)
  const [coLoiGiai, setCoLoiGiai] = useState(false);
  const [loiGiai, setLoiGiai] = useState<any>(null);
  const [xemLoiGiai, setXemLoiGiai] = useState(false);
  useEffect(() => {
    setLoiGiai(null); setXemLoiGiai(false); setCoLoiGiai(false);
    if (!week || !problem || category !== 'DE_THI') return;
    try {
      const daLuu = localStorage.getItem(`loiGiai_${week}_${problem}`);
      if (daLuu) { setLoiGiai(JSON.parse(daLuu)); setCoLoiGiai(true); return; }
    } catch (e) {}
    fetch(`/api/solution?week=${encodeURIComponent(week)}&problem=${encodeURIComponent(problem)}`, { cache: 'no-store' })
      .then(r => r.json()).then(d => setCoLoiGiai(!!d.coLoiGiai)).catch(() => {});
  }, [week, category, problem]);
  const [timeLimitMs, setTimeLimitMs] = useState(2000);
  // Chấm chuẩn HSG (giới hạn thời gian, TLE, điểm theo subtask) chỉ áp dụng cho Nâng Cao và Luyện Đề
  const strictMode = mode === 'DOI_TUYEN' || mode === 'LUYEN_DE';

  // Bộ bài riêng (CO_BAN lớp 10, NANG_CAO lớp 11): chỉ hiện tuần có bài;
  // Riêng mục Đề thi (DE_THI): cho phép chấm cả Kho đề bổ trợ Nhóm 1, nhưng vẫn tôn trọng khóa ngày của Thi thử tổng duyệt.
  const boRieng = category === 'CO_BAN' || category === 'NANG_CAO';
  const weekOk = (w: string) => {
    if (w === 'DE_KTGK') return false;
    if (isMockExamWeek(w) && !isMockExamUnlocked(w)) return false;
    if (boRieng) return (structure[w]?.[category]?.length || 0) > 0;
    if (category === 'DE_THI') return (structure[w]?.DE_THI?.length || 0) > 0;
    return !strictMode || isWeekAllowedInStrictMode(w);
  };
  const availableWeeks = Object.keys(structure)
    .filter(weekOk)
    .sort((a, b) => weekNumberOf(a) - weekNumberOf(b));

  // Vào thẻ Nâng cao: mặc định bộ bài lớp 11
  useEffect(() => {
    if (mode === 'DOI_TUYEN') setCategory('NANG_CAO');
  }, [mode]);

  // Lớp Cơ bản dùng bộ bài tự học riêng (CO_BAN); Nâng cao / Luyện đề dùng TL_TU_HOC
  useEffect(() => {
    // Lớp Cơ bản (lớp 10) không hiện mục Đề thi HSG theo tuần
    if (mode === 'DAI_TRA' && (category === 'TL_TU_HOC' || category === 'DE_THI')) setCategory('CO_BAN');
    // Nâng cao (lớp 11) không còn mục Đề thi: đề của đội tuyển nằm ở thẻ Luyện đề
    if (mode === 'DOI_TUYEN' && category === 'DE_THI') setCategory('NANG_CAO');
    if (mode !== 'DAI_TRA' && category === 'CO_BAN') setCategory(mode === 'DOI_TUYEN' ? 'NANG_CAO' : 'TL_TU_HOC');
    if (mode === 'DOI_TUYEN' && (category === 'TL_TU_HOC' || category === 'DE_THI')) setCategory('NANG_CAO');   // thẻ Nâng cao chỉ dùng bộ lớp 11
    if (mode !== 'DOI_TUYEN' && category === 'NANG_CAO') setCategory(mode === 'DAI_TRA' ? 'CO_BAN' : 'TL_TU_HOC');
  }, [mode, category]);

  useEffect(() => {
    const allowed = Object.keys(structure)
      .filter(weekOk)
      .sort((a, b) => weekNumberOf(a) - weekNumberOf(b));
    if (allowed.length > 0 && !allowed.includes(week)) {
      setWeek(allowed[0]);
    }
  }, [strictMode, structure, week, category]);

  useEffect(() => {
    return () => { runnerRef.current?.dispose(); };
  }, []);
  
  const [studentName, setStudentName] = useState("");
  const baiTuUrl = useRef("");
  const [students, setStudents] = useState<string[]>([]);
  const [docsTree, setDocsTree] = useState<any>({});
  const [examsList, setExamsList] = useState<any[]>([]);
  const [showTheoryModal, setShowTheoryModal] = useState(false);
  const [theoryUrl, setTheoryUrl] = useState('');
  const [modalTitle, setModalTitle] = useState('Lý thuyết đang học');

  useEffect(() => {
    fetch("/api/tests", { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        setStructure(data);
        const searchParams = new URLSearchParams(window.location.search);
        const paramWeek = searchParams.get('week');
        const paramCat = searchParams.get('cat');
        if (paramCat) setCategory(paramCat);
        baiTuUrl.current = searchParams.get('bai') || "";

        const weeks = Object.keys(data)
          .filter(w => w !== 'DE_KTGK')
          .sort((a, b) => {
            const numA = parseInt(a.replace(/[^0-9]/g, '')) || 0;
            const numB = parseInt(b.replace(/[^0-9]/g, '')) || 0;
            return numA - numB;
          });

        if (paramWeek && weeks.includes(paramWeek)) {
          setWeek(paramWeek);
        } else if (weeks.length > 0) {
          setWeek(weeks[0]);
        }
      });

    fetch("/api/docs", { cache: 'no-store' })
      .then(res => res.json())
      .then(data => setDocsTree(data))
      .catch(() => console.log("Không thể tải tài liệu lý thuyết"));

    fetch("/api/exams", { cache: 'no-store' })
      .then(res => res.json())
      .then(data => setExamsList(data))
      .catch(() => console.log("Không thể tải danh sách đề thi"));

    fetch("/data/students.json", { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
          setStudents(data);
          if (data.length > 0) setLoginName(data[0]);
      })
      .catch(() => console.log("Không tìm thấy file danh sách học sinh"));
  }, []);

  useEffect(() => {
    if (structure[week] && structure[week][category]) {
      const ds = structure[week][category];
      // Mở từ ô tìm nhanh: chọn đúng bài trên URL (chỉ một lần)
      if (baiTuUrl.current && ds.includes(baiTuUrl.current)) {
        setProblem(baiTuUrl.current);
        baiTuUrl.current = "";
        return;
      }
      setProblem(ds[0] || "");
    }
  }, [week, category, structure]);

  // ===== Chế độ phòng thi: toàn màn hình, đồng hồ đếm ngược, ẩn tài liệu và lời giải =====
  // Lưu trên máy: phongThi_<tuần> = { batDau, phut }; code từng bài: phongThi_code_<tuần>_<bài>
  const [phongThi, setPhongThi] = useState(false);
  const [phutThi, setPhutThi] = useState(135);
  const [phienCu, setPhienCu] = useState<{ batDau: number; phut: number } | null>(null);
  const [batDauThi, setBatDauThi] = useState(0);
  const [bayGio, setBayGio] = useState(0);
  const CODE_MAU = "# Viết code tại đây\n";
  const khoaPhien = `phongThi_${week}`;
  const khoaCode = (p: string) => `phongThi_code_${week}_${p}`;
  // Thời lượng gợi ý: đề 3 câu giai đoạn 2 làm 135 phút, Đề 23 (2 câu) 90 phút, đề giai đoạn 1 120 phút
  useEffect(() => {
    const n = weekNumberOf(week);
    setPhutThi(n === 23 ? 90 : n >= 19 ? 135 : 120);
    try {
      const cu = JSON.parse(localStorage.getItem(`phongThi_${week}`) || 'null');
      setPhienCu(cu && cu.batDau + cu.phut * 60000 > Date.now() ? cu : null);
    } catch (e) { setPhienCu(null); }
  }, [week]);
  useEffect(() => {
    if (!phongThi) return;
    setBayGio(Date.now());
    const t = setInterval(() => setBayGio(Date.now()), 1000);
    document.body.classList.add('phong-thi');
    return () => { clearInterval(t); document.body.classList.remove('phong-thi'); };
  }, [phongThi]);
  // Đổi bài trong phòng thi: nạp lại code đã viết của bài đó
  const baiTruoc = useRef("");
  useEffect(() => {
    if (phongThi && problem && baiTruoc.current && baiTruoc.current !== problem) {
      setCode(localStorage.getItem(khoaCode(problem)) || CODE_MAU);
      setResults([]); setSubtaskSummary(null);
    }
    baiTruoc.current = problem;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem, phongThi]);
  const conLaiMs = phongThi ? Math.max(0, batDauThi + phutThi * 60000 - bayGio) : 0;
  const hetGio = phongThi && bayGio > 0 && conLaiMs <= 0;
  const dongHo = (() => {
    const g = Math.floor(conLaiMs / 1000), h = Math.floor(g / 3600), m = Math.floor((g % 3600) / 60), x = g % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`;
  })();
  const vaoPhongThi = (tiepTuc: boolean) => {
    let phien = tiepTuc && phienCu ? phienCu : { batDau: Date.now(), phut: phutThi };
    if (!tiepTuc) {
      // Làm lại từ đầu: xóa code cũ của các bài trong đề
      (structure[week]?.[category] || []).forEach((p: string) => localStorage.removeItem(khoaCode(p)));
      setCode(CODE_MAU);
    } else {
      setCode(localStorage.getItem(khoaCode(problem)) || CODE_MAU);
    }
    localStorage.setItem(khoaPhien, JSON.stringify(phien));
    setPhutThi(phien.phut); setBatDauThi(phien.batDau); setPhienCu(phien);
    setResults([]); setSubtaskSummary(null); setXemLoiGiai(false);
    baiTruoc.current = problem;
    setPhongThi(true);
    try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (e) {}
  };
  const thoatPhongThi = () => {
    setPhongThi(false);
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
  };

  const getTestUrl = (testName: string, ext: string) => {
    const subfolder = category === "DE_THI" ? "TestCases" : "BO_TEST";
    const problemName = problem.replace("TEST_", "");
    return `/data/${week}/${category}/${subfolder}/${problem}/${testName}/${problemName}.${ext}`;
  };

  const submitCode = async () => {
    if (!studentName) return alert("Em đăng nhập bằng mã PIN trước khi nộp bài nhé.");
    if (!problem) return alert("Vui lòng chọn bài!");
    setIsLoading(true);
    setResults([]);
    setSubtaskSummary(null);

    const strict = strictMode;
    let limitMs = strict ? 2000 : 10000; // Cơ Bản: chỉ chặn vòng lặp vô hạn, không tính TLE chặt
    const subtaskOf = new Map<string, number>();

    try {
      if (strict) {
        try {
          const infoRes = await fetch(`/api/grade?week=${encodeURIComponent(week)}&category=${encodeURIComponent(category)}&problem=${encodeURIComponent(problem)}`);
          const info = await infoRes.json();
          if (infoRes.ok) {
            if (info.timeLimitMs) limitMs = info.timeLimitMs;
            (info.subtasks || []).forEach((st: any, i: number) => (st.tests || []).forEach((tn: string) => subtaskOf.set(tn, i)));
          }
        } catch (e) {}
        setTimeLimitMs(limitMs);
      }

      // Chỉ tải dữ liệu vào (.INP). Đáp án (.OUT) nằm trên máy chủ: máy chủ tự so và tính điểm.
      setProgress("Đang tải dữ liệu test...");
      const testCases: { name: string, inp: string }[] = [];
      const maxTests = (category === "TL_TU_HOC" || category === "CO_BAN") ? 10 : 20;
      for (let i = 1; i <= maxTests; i++) {
        const testFolder = `Test${i.toString().padStart(2, "0")}`;
        try {
          const inpRes = await fetch(getTestUrl(testFolder, "INP"));
          if (!inpRes.ok) break;
          testCases.push({ name: testFolder, inp: await inpRes.text() });
        } catch(e) {
          break;
        }
      }

      if (testCases.length === 0) {
        throw new Error("Không tìm thấy dữ liệu Test Case cho bài này.");
      }

      setProgress("Đang chuẩn bị Python...");
      const runner = getRunner();
      await runner.warmup();
      setLinterState('ready');
      setRuntimeDiag(null);

      // Kiểm tra lỗi cú pháp trước khi chạy hàng loạt test (giống Thonny / PyScripter / VS Code)
      setProgress("Đang kiểm tra cú pháp...");
      const preDiags = await runner.lint(code);
      setDiagnostics(preDiags);
      const syntaxErr = preDiags.find((d) => d.severity === 'error');
      if (syntaxErr) {
        const caretPad = " ".repeat(Math.max(0, (syntaxErr.col || 1) - 1));
        const snippet = syntaxErr.sourceLine !== undefined
          ? `  File "bai_lam.py", line ${syntaxErr.line}\n    ${syntaxErr.sourceLine}\n    ${caretPad}^\n${syntaxErr.code}: ${syntaxErr.message}`
          : `  File "bai_lam.py", line ${syntaxErr.line}, column ${syntaxErr.col}\n${syntaxErr.code}: ${syntaxErr.message}`;
        setResults([
          {
            name: `Line ${syntaxErr.line}, Col ${syntaxErr.col}`,
            status: "LỖI CÚ PHÁP",
            err: snippet,
          },
        ]);
        setShowProblems(true);
        jumpToDiagnostic(syntaxErr);
        return;
      }

      const localRuns: { name: string, actual?: string, err?: string, ms?: number, tle?: boolean, skipped?: boolean }[] = [];
      const fingerprints: any[] = [];
      const tleStreak = new Map<number, number>();
      const pName = problem.replace("TEST_", "");

      for (let idx = 0; idx < testCases.length; idx++) {
        const t = testCases[idx];
        const st = subtaskOf.get(t.name) ?? -1;
        // 2 test liên tiếp cùng subtask đã quá thời gian: bỏ qua các test còn lại của subtask đó cho đỡ chờ
        if ((tleStreak.get(st) || 0) >= 2) {
          localRuns.push({ name: t.name, tle: true, skipped: true });
          continue;
        }
        setProgress(`Đang chạy ${t.name} (${idx + 1}/${testCases.length})...`);

        let smartInp = t.inp;
        // Chỉ tách mỗi số một dòng khi dữ liệu toàn là số (bài xâu có dấu cách phải giữ nguyên dòng)
        if (mode === 'DAI_TRA' && /^[-+0-9.\s]*$/.test(t.inp || '') && !code.includes('split(') && !code.includes('split()') && !code.includes('sys.stdin.read')) {
            smartInp = (t.inp || "").trim().replace(/[ \t]+/g, '\n');
        }

        const r = await runner.run(code, smartInp, pName, limitMs, { strictFileIO: strict });
        if (r.status === 'TLE') {
          tleStreak.set(st, (tleStreak.get(st) || 0) + 1);
          localRuns.push({ name: t.name, tle: true, ms: r.ms });
          continue;
        }
        tleStreak.set(st, 0);
        if (r.status === 'RE') {
          if ((r.err || '').startsWith('Không tải được Python')) throw new Error(r.err);
          localRuns.push({ name: t.name, err: r.err, ms: r.ms });
          continue;
        }
        localRuns.push({ name: t.name, actual: r.out, ms: r.ms });
        fingerprints.push({ name: t.name, ...(await fingerprintOutput(r.out)) });
      }

      // Gửi dấu vân tay kết quả lên máy chủ chấm (so theo từ: "4 2" và "4\n2" như nhau)
      setProgress("Đang gửi kết quả lên máy chấm...");
      const gradeRes = await fetch('/api/grade', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'HSG', strict, week, category, problem, code, results: fingerprints })
      });
      const grade = await gradeRes.json();
      if (!gradeRes.ok || !grade.token) {
          throw new Error(grade.error || "Máy chấm không phản hồi");
      }

      const fmt = (ms?: number) => (ms === undefined ? "" : (ms / 1000).toFixed(2) + "s");
      const verdictOf = new Map<string, any>((grade.tests || []).map((v: any) => [v.name, v]));
      const testResults: any[] = localRuns.map(run => {
          if (run.tle) {
              return {
                  name: run.name, status: "QUÁ THỜI GIAN", css: "bg-orange-50 border-orange-200 text-orange-700", ms: run.skipped ? undefined : limitMs,
                  time: run.skipped ? "bỏ qua" : "> " + (limitMs / 1000) + "s",
                  note: run.skipped ? "Không chạy vì 2 test trước cùng subtask đã quá thời gian." : "Thuật toán chưa đủ nhanh với dữ liệu lớn."
              };
          }
          if (run.err !== undefined) {
              return { name: run.name, status: "LỖI CHẠY CODE", css: "bg-amber-50 border-amber-200 text-amber-700", err: run.err, time: fmt(run.ms), ms: run.ms };
          }
          const v = verdictOf.get(run.name);
          if (v && v.status === "DUNG") {
              return { name: run.name, status: "ĐÚNG", css: "bg-emerald-50 border-emerald-200 text-emerald-700", time: fmt(run.ms), ms: run.ms };
          }
          return { name: run.name, status: "SAI", css: "bg-rose-50 border-rose-200 text-rose-700", expected: v?.expected, actual: run.actual, time: fmt(run.ms), ms: run.ms };
      });
      const passedCount = grade.passed;
      ghiTienDo(category, week, problem, grade.passed, grade.total);

      // Đạt toàn bộ test của đề luyện: xin máy chủ mở lời giải tối ưu, lưu lại để xem lần sau
      if (category === 'DE_THI' && grade.total > 0 && grade.passed === grade.total) {
          try {
              const lgRes = await fetch('/api/solution', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ week, problem, token: grade.token })
              });
              if (lgRes.ok) {
                  const lg = await lgRes.json();
                  setLoiGiai(lg);
                  localStorage.setItem(`loiGiai_${week}_${problem}`, JSON.stringify(lg));
              }
          } catch (e) {}
      }

      setResults(testResults);
      const firstRuntimeErr = localRuns.find((r) => r.err);
      if (firstRuntimeErr?.err) {
        const parsedRe = parseRuntimeTraceback(firstRuntimeErr.err);
        if (parsedRe) setRuntimeDiag(parsedRe);
      }
      if (grade.subtasks) {
          // Đếm số test quá thời gian trong từng subtask để học sinh hiểu vì sao mất điểm
          const tleOf: number[] = grade.subtasks.map(() => 0);
          testResults.forEach((r: any) => {
              const i = subtaskOf.get(r.name);
              if (r.status === "QUÁ THỜI GIAN" && i !== undefined && i < tleOf.length) tleOf[i]++;
          });
          setSubtaskSummary({
              subtasks: grade.subtasks.map((st: any, i: number) => ({ ...st, tle: tleOf[i] })),
              score: grade.score, maxScore: grade.maxScore
          });
      }

      // Lưu lịch sử
      const history = JSON.parse(localStorage.getItem('submissionHistory') || '[]');
      history.unshift({ date: new Date().toLocaleString('vi-VN'), week, problem, score: strict ? grade.score : passedCount, maxScore: grade.maxScore, code });
      localStorage.setItem('submissionHistory', JSON.stringify(history.slice(0, 30)));

      const nTle = testResults.filter((r: any) => r.status === "QUÁ THỜI GIAN").length;
      const subtaskNote = grade.subtasks
          ? grade.subtasks.map((st: any) => `${st.ten}: ${st.dung}/${st.tong} test (${st.dat}/${st.diem}đ)`).join("; ") + (nTle ? `; ${nTle} test quá thời gian` : "") + ". "
          : "";
      const firstError = subtaskNote + ((testResults.find((r: any) => r.err)?.err || "").slice(0, 300) || (passedCount < grade.total ? "Sai Logic / Không khớp Output" : "Hoàn hảo"));

      await fetch('/api/sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
              studentName,
              mode,
              week,
              category,
              problem,
              score: grade.score,
              maxScore: grade.maxScore,
              errorMsg: firstError,
              code: code,
              gradedCode: code,
              gradeToken: grade.token
          })
      });

    } catch (e: any) {
      alert("Lỗi: " + e.message);
    } finally {
      setIsLoading(false);
      setProgress("");
    }
  };

  const nopRef = useRef<() => void>(() => {});
  nopRef.current = () => { if (!isLoading && !hetGio) submitCode(); };
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); nopRef.current(); }
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, []);

  const exportResults = () => {
      let content = `=======================================\n`;
      content += `PHIẾU CHẤM BÀI - HỆ THỐNG THI HSG\n`;
      content += `=======================================\n`;
      content += `Học sinh: ${studentName}\n`;
      content += `Tuần: ${week} | Loại: ${category === "DE_THI" ? "Đề Thi" : "Tự Học"}\n`;
      content += `Bài thi: ${problem}\n`;
      content += `Thời gian nộp: ${new Date().toLocaleString('vi-VN')}\n`;
      content += `---------------------------------------\n`;
      content += `Số test đúng: ${results.filter(r => r.status.includes('ĐÚNG')).length} / ${results.length}\n`;
      if (subtaskSummary) {
          content += `Điểm: ${subtaskSummary.score} / ${subtaskSummary.maxScore}\n`;
          subtaskSummary.subtasks.forEach((st: any) => {
              content += `   ${st.ten}: ${st.dung}/${st.tong} test -> ${st.dat}/${st.diem} điểm\n`;
          });
      }
      content += `---------------------------------------\n`;
      content += `CHI TIẾT TEST CASES:\n`;
      results.forEach(res => {
          content += `[${res.name}] - ${res.status}\n`;
          if (res.expected) {
              content += `   + Mẫu:    ${res.expected.replace(/\n/g, ' ')}\n`;
              content += `   + Lỗi do: ${res.actual.replace(/\n/g, ' ')}\n`;
          }
          if (res.err) {
              content += `   + Lỗi:    ${res.err}\n`;
          }
      });
      content += `=======================================\n`;
      content += `MÃ NGUỒN (SOURCE CODE):\n`;
      content += `${code}\n`;

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `PhieuCham_${studentName}_${problem}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
  };

  return (
    <div className={"min-h-screen p-4 font-sans " + (phongThi ? "bg-exam-bg text-exam-ink md:p-6" : "bg-paper text-ink md:p-8")}>

      {/* Thanh phòng thi: đề, các bài, đồng hồ */}
      {phongThi && (
        <div className="max-w-[1440px] mx-auto mb-5 flex flex-wrap items-center gap-3 text-exam-ink border-b border-exam-rule pb-4">
          <div className="mr-2">
            <p className="text-xs font-semibold text-exam-muted">Phòng thi{studentName ? `, thí sinh ${studentName}` : ""}</p>
            <p className="text-lg font-extrabold">Đề số {weekNumberOf(week)}</p>
          </div>
          <div className="flex gap-1.5 flex-wrap" role="tablist" aria-label="Các bài trong đề">
            {(structure[week]?.[category] || []).map((p: string, i: number) => (
              <button
                key={p}
                role="tab"
                aria-selected={p === problem}
                onClick={() => setProblem(p)}
                className={`px-3 py-1.5 rounded-control text-sm font-bold border transition-colors whitespace-nowrap ${
                  p === problem ? "bg-paper-2 text-ink border-paper-2" : "border-exam-rule text-exam-muted hover:text-exam-ink hover:bg-exam-surface"
                }`}
              >
                Bài {i + 1}. <span className="font-mono">{p.replace(/^TEST_/, "")}</span>
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div
              className={`px-4 py-1.5 rounded-control border tabular-nums font-extrabold text-2xl ${
                hetGio ? "border-danger bg-danger text-accent-ink" : conLaiMs < 10 * 60000 ? "border-exam-danger text-exam-danger" : "border-exam-rule text-exam-ink"
              }`}
              aria-live="off"
              title="Thời gian còn lại"
            >
              {hetGio ? "Hết giờ" : dongHo}
            </div>
            <button
              onClick={thoatPhongThi}
              className="px-3 py-2 rounded-control text-sm font-semibold text-exam-muted hover:text-exam-ink hover:bg-exam-surface border border-exam-rule transition-colors whitespace-nowrap"
            >
              Thoát phòng thi
            </button>
          </div>
          {!studentName && (
            <p className="w-full text-sm font-semibold text-exam-danger">
              Em chưa đăng nhập nên chưa nộp được bài. Thoát phòng thi, đăng nhập bằng mã PIN rồi bấm “Tiếp tục”.
            </p>
          )}
          {hetGio && (
            <p className="w-full text-sm font-semibold text-exam-danger">
              Đã hết {phutThi} phút. Khung code đã khóa, kết quả lần nộp cuối là điểm của em. Bấm Thoát phòng thi để về trang Chấm code.
            </p>
          )}
        </div>
      )}

      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Cột trái: Thiết lập bài & đăng nhập */}
        <aside className={"lg:col-span-4 flex-col gap-5 " + (phongThi ? "hidden" : "flex")}>
          <section className="bg-paper-2 p-6 rounded-card border border-rule shadow-card">
            <div className="flex items-center gap-3 pb-5 mb-5 border-b border-rule">
              <div className="w-10 h-10 rounded-control bg-accent text-accent-ink flex items-center justify-center shrink-0">
                <IconCode className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-extrabold text-ink leading-tight">Chấm code</h1>
                <p className="text-xs font-medium text-ink-muted mt-0.5">
                  {mode === "DAI_TRA" ? "Cơ bản, Lớp 10" : mode === "DOI_TUYEN" ? "Nâng cao, Lớp 11" : "Luyện đề, Đội tuyển HSG"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1.5">Học sinh</label>
                {studentName ? (
                  <div className="flex items-center gap-2.5 px-3 py-2.5 bg-ok-soft border border-ok/30 rounded-control">
                    <IconCheck className="w-4 h-4 text-ok shrink-0" />
                    <span className="flex-1 text-sm text-ink font-bold truncate">{studentName}</span>
                    <button
                      onClick={handleLogout}
                      className="text-xs font-semibold text-ink-2 hover:text-danger px-2 py-1 rounded-control hover:bg-paper-2 transition-colors whitespace-nowrap"
                    >
                      Đăng xuất
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <select
                      className="w-full h-10 px-3 bg-paper border border-rule hover:border-rule-2 rounded-control text-sm text-ink font-semibold cursor-pointer transition-colors"
                      value={loginName}
                      onChange={e => setLoginName(e.target.value)}
                    >
                      {students.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="off"
                        className="flex-1 min-w-0 h-10 px-3 bg-paper border border-rule hover:border-rule-2 rounded-control text-sm text-ink font-bold placeholder:font-normal placeholder:text-ink-muted transition-colors"
                        value={pinInput}
                        onChange={e => setPinInput(e.target.value.replace(/\D/g, ""))}
                        onKeyDown={e => { if (e.key === "Enter") handleLogin(); }}
                        placeholder="Mã PIN 6 số"
                      />
                      <button
                        onClick={handleLogin}
                        disabled={isLoggingIn}
                        className="h-10 px-4 rounded-control bg-accent hover:bg-accent-hover text-accent-ink text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        {isLoggingIn ? "Đang gửi…" : "Đăng nhập"}
                      </button>
                    </div>
                    {loginError && <p className="text-xs font-semibold text-danger">{loginError}</p>}
                    <p className="text-xs text-ink-muted">Mã PIN 6 số do giáo viên phát. Đăng nhập một lần, máy nhớ 30 ngày.</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-ink-2 mb-1.5">Tuần / Đề</label>
                  <select
                    className="w-full h-10 px-3 bg-paper border border-rule hover:border-rule-2 rounded-control text-sm text-ink font-semibold cursor-pointer transition-colors"
                    value={week}
                    onChange={(e) => setWeek(e.target.value)}
                  >
                    {(mode === "DAI_TRA" || category === "NANG_CAO")
                      ? (mode === "DAI_TRA"
                        ? [
                            ["Giai đoạn 1: Nền tảng (buổi 1 đến 8)", 1, 8],
                            ["Giai đoạn 2: Số học, thuật toán (buổi 9 đến 16)", 9, 16],
                            ["Giai đoạn 3: Chuyên đề, luyện đề Dạng 1 (buổi 17 đến 24)", 17, 24],
                          ]
                        : [
                            ["Lớp 11, GĐ1: Làm bài như thi thật (buổi 1 đến 8)", 1, 8],
                            ["Lớp 11, GĐ2: Kỹ thuật Dạng 2 (buổi 9 đến 16)", 9, 16],
                            ["Lớp 11, GĐ3: Tiếp cận Dạng 3 (buổi 17 đến 24)", 17, 24],
                          ]
                      ).map(([nhan, tu, den]: any) => (
                        <optgroup key={nhan} label={nhan}>
                          {availableWeeks.filter(w => weekNumberOf(w) >= tu && weekNumberOf(w) <= den).map((w) => (
                            <option key={w} value={w}>{w}</option>
                          ))}
                        </optgroup>
                      ))
                      : category === "DE_THI"
                        ? (() => {
                            const nhomThiThu = availableWeeks.filter(w => isMockExamWeek(w));
                            const nhomGD2 = availableWeeks.filter(w => !isMockExamWeek(w) && weekNumberOf(w) >= 19);
                            const nhomGD1 = availableWeeks.filter(w => !isMockExamWeek(w) && weekNumberOf(w) < 19 && isWeekAllowedInStrictMode(w));
                            const nhomBoTro = availableWeeks.filter(w => !isMockExamWeek(w) && !isWeekAllowedInStrictMode(w));
                            return (
                              <>
                                {nhomThiThu.length > 0 && (
                                  <optgroup label="Thi thử tổng duyệt (4 câu, 180 phút)">
                                    {nhomThiThu.map((w) => <option key={w} value={w}>{weekDisplayLabel(w)}</option>)}
                                  </optgroup>
                                )}
                                {nhomGD2.length > 0 && (
                                  <optgroup label="Giai đoạn 2: Đề nước rút (Tuần 19 đến 24)">
                                    {nhomGD2.map((w) => <option key={w} value={w}>{w}</option>)}
                                  </optgroup>
                                )}
                                {nhomGD1.length > 0 && (
                                  <optgroup label="Giai đoạn 1: 08 đề trọng tâm">
                                    {nhomGD1.map((w) => <option key={w} value={w}>{w}</option>)}
                                  </optgroup>
                                )}
                                {nhomBoTro.length > 0 && (
                                  <optgroup label="Kho đề bổ trợ (Nhóm 1 luyện thêm)">
                                    {nhomBoTro.map((w) => <option key={w} value={w}>{w} (Bổ trợ)</option>)}
                                  </optgroup>
                                )}
                              </>
                            );
                          })()
                        : availableWeeks.map((w) => (
                            <option key={w} value={w}>{weekDisplayLabel(w)}</option>
                          ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink-2 mb-1.5">Loại bài</label>
                  <select
                    className="w-full h-10 px-3 bg-paper border border-rule hover:border-rule-2 rounded-control text-sm text-ink font-semibold cursor-pointer transition-colors"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {mode === "DAI_TRA" && <option value="CO_BAN">Tự học</option>}
                    {mode === "DOI_TUYEN" && <option value="NANG_CAO">Tự học</option>}
                    {mode === "LUYEN_DE" && <option value="TL_TU_HOC">Tự học</option>}
                    {mode === "LUYEN_DE" && <option value="DE_THI">Đề thi</option>}
                  </select>
                </div>
              </div>

              {strictMode && (
                <p className="flex items-start gap-2 text-xs font-medium text-ink-2 bg-accent-soft px-3 py-2.5 rounded-control">
                  <IconTarget className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>Lộ trình nước rút: 08 đề trọng tâm GĐ1 (9, 11 đến 13, 15 đến 18), 06 đề GĐ2 (19 đến 24) và kho đề bổ trợ Nhóm 1.</span>
                </p>
              )}

              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1.5">Chọn bài thi</label>
                <select
                  className="w-full h-10 px-3 bg-paper border border-rule hover:border-rule-2 rounded-control text-sm text-accent font-mono font-bold cursor-pointer transition-colors"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                >
                  {structure[week]?.[category]?.map((p: string) => (
                    <option key={p} value={p}>{structure[week]?.[category + "_NHAN"]?.[p] || p}</option>
                  ))}
                </select>
              </div>
            </div>

            {category === "DE_THI" && (
              <div className="mt-6 pt-5 border-t border-rule space-y-3">
                <div>
                  <h2 className="text-sm font-extrabold text-ink">Làm đề như thi thật</h2>
                  <p className="mt-1 text-xs text-ink-2 leading-relaxed">
                    Phòng thi mở toàn màn hình, có đồng hồ đếm ngược và ẩn tài liệu, gợi ý, lời giải. Hết giờ khung code tự khóa.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="phut-thi" className="text-xs font-semibold text-ink-2">Thời gian</label>
                  <select
                    id="phut-thi"
                    value={phutThi}
                    onChange={e => setPhutThi(Number(e.target.value))}
                    className="h-9 px-2.5 rounded-control bg-paper border border-rule text-sm font-bold text-ink"
                  >
                    {[60, 90, 120, 135, 150, 180].map(m => <option key={m} value={m}>{m} phút</option>)}
                  </select>
                  <button
                    onClick={() => vaoPhongThi(false)}
                    className="ml-auto h-9 px-3.5 rounded-control bg-exam-bg hover:bg-exam-surface text-exam-ink text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    {phienCu ? "Làm lại" : "Vào phòng thi"}
                  </button>
                </div>
                {phienCu && (
                  <button
                    onClick={() => vaoPhongThi(true)}
                    className="w-full h-9 px-3 rounded-control bg-danger hover:bg-danger-dark text-accent-ink text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    Tiếp tục bài thi (còn {Math.max(1, Math.round((phienCu.batDau + phienCu.phut * 60000 - Date.now()) / 60000))} phút)
                  </button>
                )}
              </div>
            )}

            {/* Ghi chú trình chấm — phân tách bằng đường kẻ ngang thay vì thẻ lồng trong thẻ */}
            <div className="mt-6 pt-5 border-t border-rule">
              <div className="flex items-center gap-2 text-xs font-bold text-ink">
                <IconBolt className="w-4 h-4 text-accent shrink-0" />
                <span>Trình chấm Serverless (Pyodide)</span>
              </div>
              <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">
                Mã nguồn chạy trực tiếp trong trình duyệt qua WebAssembly. Điểm số tự động đồng bộ lên bảng theo dõi của giáo viên.
              </p>
            </div>
          </section>
        </aside>

        {/* Cột phải: Khung soạn code & Báo cáo test cases */}
        <div className={"flex flex-col gap-6 " + (phongThi ? "lg:col-span-12" : "lg:col-span-8")}>
          <section className="bg-paper-2 rounded-card border border-rule shadow-card flex flex-col overflow-hidden">
            {/* Thanh công cụ Editor — bỏ 3 chấm macOS giả, thay bằng nhãn tệp thực tế */}
            <div className="px-4 py-3 bg-paper border-b border-rule flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2 min-w-0 text-sm font-semibold text-ink-2">
                <IconTerminal className="w-4 h-4 text-accent shrink-0" />
                <span className="font-mono text-xs font-bold text-ink truncate">
                  {problem ? `${problem.replace(/^TEST_/i, "").toLowerCase()}.py` : "solution.py"}
                </span>
                <span className="text-xs text-ink-muted hidden sm:inline">Python 3</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {category === "DE_THI" ? (
                  <button
                    onClick={() => {
                      const exam = examsList.find((e: any) => e.week === week);
                      if (exam && exam.pdfUrl) {
                        setTheoryUrl(exam.pdfUrl);
                        setModalTitle("Đề thi " + week + ": " + exam.title);
                        setShowTheoryModal(true);
                      } else if (exam && exam.docxUrl) {
                        window.open(exam.docxUrl, "_blank");
                      } else {
                        alert("Chưa có đề thi cho tuần này");
                      }
                    }}
                    className="h-9 flex items-center gap-1.5 bg-paper-2 hover:bg-paper-3 text-ink border border-rule hover:border-rule-2 px-3 rounded-control text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <IconDocument className="w-4 h-4 text-accent" />
                    <span>Đọc đề</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      const weekDocs = docsTree[week] || [];
                      const hop = weekDocs.filter((d: any) => d.mode === "ALL" || d.mode === mode || (mode === "LUYEN_DE" && d.mode === "DOI_TUYEN"));
                      const hop2 = hop.filter((d: any) => (category === "NANG_CAO") === /^hs-nc-/i.test(d.name));
                      const doc = hop2.find((d: any) => /huong-dan/i.test(d.name)) || hop2[0] || hop[0] || weekDocs[0];
                      if (doc) {
                        setTheoryUrl(doc.url);
                        setModalTitle("Lý thuyết đang học");
                        setShowTheoryModal(true);
                      } else {
                        alert("Chưa có lý thuyết cho tuần này");
                      }
                    }}
                    className="h-9 flex items-center gap-1.5 bg-paper-2 hover:bg-paper-3 text-ink border border-rule hover:border-rule-2 px-3 rounded-control text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <IconBook className="w-4 h-4 text-accent" />
                    <span>Lý thuyết</span>
                  </button>
                )}

                {results.length > 0 && (
                  <button
                    onClick={exportResults}
                    className="h-9 flex items-center gap-1.5 bg-paper-2 hover:bg-paper-3 text-ink border border-rule hover:border-rule-2 px-3 rounded-control text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <IconDownload className="w-4 h-4 text-accent" />
                    <span>Xuất phiếu</span>
                  </button>
                )}

                <button
                  onClick={submitCode}
                  disabled={isLoading || hetGio}
                  title="Chạy và chấm code (Ctrl+Enter)"
                  className="h-9 flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-accent-ink px-4 rounded-control text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {isLoading ? (
                    <>
                      <IconSpinner className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                      <span>{progress || "Đang chấm…"}</span>
                    </>
                  ) : (
                    <>
                      <IconPlay className="w-4 h-4" />
                      <span>Chạy code</span>
                      <kbd className="phim phim-toi hidden md:inline-block ml-1">Ctrl Enter</kbd>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Code Editor */}
            <div className={"w-full relative bg-exam-bg " + (phongThi ? "h-[62vh]" : "h-[400px]")}>
              <Editor
                height="100%"
                defaultLanguage="python"
                theme="vs-dark"
                loading={
                  <div className="h-full w-full flex items-center justify-center bg-exam-bg text-exam-muted text-sm gap-2">
                    <IconSpinner className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                    <span>Đang khởi tạo trình soạn thảo…</span>
                  </div>
                }
                value={code}
                onMount={(editor: any, monaco: any) => {
                  editorRef.current = editor;
                  monacoRef.current = monaco;
                  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => nopRef.current());
                  applyMonacoMarkers(runtimeDiag ? [runtimeDiag, ...diagnostics] : diagnostics);
                }}
                onChange={(val) => {
                  setCode(val || "");
                  setRuntimeDiag(null);
                  if (phongThi && problem) localStorage.setItem(khoaCode(problem), val || "");
                  getRunner().warmup().then(() => setLinterState('ready')).catch(() => {});
                }}
                options={{
                  readOnly: hetGio,
                  minimap: { enabled: false },
                  fontSize: 15,
                  wordWrap: "on",
                  scrollBeyondLastLine: false,
                  padding: { top: 16 },
                  glyphMargin: true,
                  renderValidationDecorations: "on",
                }}
              />
            </div>

            {/* Thanh Vấn đề / Báo lỗi cú pháp (giống VS Code / Thonny / PyScripter) */}
            {(() => {
              const allProblems = runtimeDiag ? [runtimeDiag, ...diagnostics] : diagnostics;
              const errCount = allProblems.filter((d) => d.severity === 'error').length;
              const warnCount = allProblems.filter((d) => d.severity === 'warning').length;
              return (
                <div className="bg-exam-surface border-t border-exam-rule text-exam-ink text-xs">
                  <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => allProblems.length > 0 && setShowProblems((v) => !v)}
                      className="flex items-center gap-3 font-semibold text-left"
                    >
                      {linterState === 'loading' && allProblems.length === 0 ? (
                        <span className="flex items-center gap-1.5 text-exam-muted">
                          <IconSpinner className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
                          <span>Đang khởi động trình kiểm tra cú pháp Python…</span>
                        </span>
                      ) : allProblems.length === 0 ? (
                        <span className="flex items-center gap-1.5 text-emerald-400">
                          <IconCheck className="w-3.5 h-3.5" />
                          <span>Không có lỗi cú pháp</span>
                        </span>
                      ) : (
                        <>
                          {errCount > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30 tabular-nums">
                              <IconClose className="w-3 h-3" />
                              <span>{errCount} lỗi</span>
                            </span>
                          )}
                          {warnCount > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 tabular-nums">
                              <span>⚠ {warnCount} cảnh báo</span>
                            </span>
                          )}
                          <span className="text-exam-muted font-normal hidden sm:inline">
                            {showProblems ? "Thu gọn" : "Xem chi tiết"}
                          </span>
                        </>
                      )}
                    </button>
                    {allProblems.length > 0 && (
                      <span className="text-[11px] text-exam-muted">
                        Bấm vào lỗi để nhảy tới dòng tương ứng
                      </span>
                    )}
                  </div>

                  {allProblems.length > 0 && showProblems && (
                    <div className="border-t border-exam-rule max-h-40 overflow-y-auto divide-y divide-exam-rule/60">
                      {allProblems.map((d, idx) => {
                        const isErr = d.severity === 'error';
                        return (
                          <button
                            key={`${d.line}-${d.col}-${d.code}-${idx}`}
                            type="button"
                            onClick={() => jumpToDiagnostic(d)}
                            className="w-full px-4 py-2 text-left hover:bg-exam-surface2 transition-colors flex items-start gap-2.5"
                          >
                            <span
                              className={
                                "mt-0.5 shrink-0 font-bold " +
                                (isErr ? "text-rose-400" : "text-amber-300")
                              }
                              aria-hidden="true"
                            >
                              {isErr ? "✕" : "⚠"}
                            </span>
                            <div className="min-w-0 flex-1 font-mono">
                              <span
                                className={
                                  "font-bold " +
                                  (isErr ? "text-rose-300" : "text-amber-200")
                                }
                              >
                                {d.code}:
                              </span>{" "}
                              <span className="text-exam-ink">{d.message}</span>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] px-1.5 py-0.5 rounded bg-exam-bg text-exam-muted border border-exam-rule tabular-nums">
                              Ln {d.line}, Col {d.col}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </section>

          {/* Bảng kết quả test cases */}
          <section className="bg-paper-2 rounded-card border border-rule shadow-card p-6 flex flex-col max-h-[38rem]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-rule shrink-0">
              <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                <IconDocument className="w-4 h-4 text-accent" />
                <span>Báo cáo kiểm thử</span>
              </h2>
              {results.length > 0 && (
                <span className="px-2.5 py-0.5 bg-accent-soft text-accent rounded-full text-xs font-bold tabular-nums">
                  Đạt {results.filter(r => r.status === "ĐÚNG").length}/{results.length} test
                </span>
              )}
            </div>

            {strictMode && (
              <div className="mb-4 flex items-start gap-2 text-xs font-medium text-warn bg-warn-soft border border-warn/25 rounded-control px-3 py-2.5 shrink-0">
                <IconClock className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Chấm chuẩn Themis (HSG): đọc/ghi đúng tệp{" "}
                  <code className="font-mono font-bold text-ink">{(problem ? problem.replace(/^TEST_/i, "").toUpperCase() : "TENBAI")}.INP</code> /{" "}
                  <code className="font-mono font-bold text-ink">{(problem ? problem.replace(/^TEST_/i, "").toUpperCase() : "TENBAI")}.OUT</code> (viết HOA, không dùng input()/print()), so khớp từng dòng, giới hạn{" "}
                  {(timeLimitMs / 1000).toLocaleString("vi-VN")}s/test, tính điểm theo subtask (thang 10)
                  {category === "DE_THI" ? ", ẩn đáp án mẫu" : ""}.
                </span>
              </div>
            )}

            {/* Khung chấm: mỗi test một ô + điểm khoanh đỏ viết tay (Signature) */}
            {results.length > 0 && (() => {
              const soDung = results.filter(r => r.status === "ĐÚNG").length;
              const diem = subtaskSummary ? subtaskSummary.score : soDung;
              const toiDa = subtaskSummary ? subtaskSummary.maxScore : results.length;
              const fmtSo = (x: any) => Number(x).toLocaleString("vi-VN", { maximumFractionDigits: 2 });
              const kieu: Record<string, { k: string; c: string }> = {
                "ĐÚNG": { k: "✓", c: "bg-ok-soft border-ok text-ok" },
                "SAI": { k: "✗", c: "bg-danger-soft border-danger text-danger" },
                "QUÁ THỜI GIAN": { k: "T", c: "bg-warn-soft border-warn text-warn" },
                "LỖI CHẠY CODE": { k: "!", c: "bg-warn-soft border-warn text-warn" },
                "LỖI CÚ PHÁP": { k: "!", c: "bg-danger-soft border-danger text-danger" },
              };
              return (
                <div className="mb-4 flex flex-wrap items-center gap-5 shrink-0">
                  <div className="flex-1 min-w-[16rem]">
                    <div className="grid grid-cols-10 gap-1.5 max-w-md">
                      {results.map((r, i) => {
                        const kq = kieu[r.status] || kieu["SAI"];
                        const so = parseInt(String(r.name).replace(/\D/g, ""), 10) || i + 1;
                        return (
                          <button
                            key={i}
                            type="button"
                            title={`${r.name}: ${r.status}`}
                            aria-label={`${r.name}: ${r.status}`}
                            onClick={() => document.getElementById("kq-" + i)?.scrollIntoView({ behavior: "smooth", block: "nearest" })}
                            className={"o-test aspect-square rounded-control border flex flex-col items-center justify-center leading-none transition-colors " + kq.c}
                            style={{ animationDelay: `${i * 50}ms` }}
                          >
                            <span className="text-sm font-extrabold">{kq.k}</span>
                            <span className="text-[10px] font-semibold mt-0.5 tabular-nums">{so}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs font-medium text-ink-muted">Đúng {soDung}/{results.length} test. Bấm vào một ô để xem chi tiết.</p>
                    {strictMode && (() => {
                      const coTg = results.filter(r => typeof r.ms === "number" && r.status !== "QUÁ THỜI GIAN");
                      if (!coTg.length) return null;
                      const cham = coTg.reduce((a, b) => (b.ms > a.ms ? b : a));
                      const tile = cham.ms / timeLimitMs;
                      return (
                        <p className={"mt-1 text-xs font-semibold tabular-nums " + (tile >= 0.75 ? "text-warn" : "text-ink-muted")}>
                          Test chạy lâu nhất: {cham.name}, {(cham.ms / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} giây ({Math.round(tile * 100)}% giới hạn {(timeLimitMs / 1000).toLocaleString("vi-VN")} giây)
                          {tile >= 0.75 ? ". Sát giới hạn, nên tối ưu thêm." : "."}
                        </p>
                      );
                    })()}
                  </div>
                  <div className="relative w-36 h-24 flex items-center justify-center shrink-0">
                    <svg aria-hidden="true" viewBox="0 0 144 96" className="absolute inset-0 w-full h-full">
                      <ellipse
                        className="ve-vong"
                        cx="72"
                        cy="50"
                        rx="64"
                        ry="40"
                        fill="none"
                        stroke="var(--color-error)"
                        strokeWidth="3"
                        transform="rotate(-6 72 50)"
                        style={{ animationDelay: `${results.length * 50}ms` }}
                      />
                    </svg>
                    <span className="diem-tay text-5xl text-danger leading-none tabular-nums" style={{ animationDelay: `${results.length * 50 + 250}ms` }}>
                      {fmtSo(diem)}<span className="text-xl">/{fmtSo(toiDa)}</span>
                    </span>
                  </div>
                </div>
              );
            })()}

            {subtaskSummary && (
              <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
                {subtaskSummary.subtasks.map((st: any) => (
                  <div
                    key={st.ten}
                    className={
                      "p-3 rounded-control border flex flex-col justify-center " +
                      (st.dung === st.tong
                        ? "bg-ok-soft border-ok/30 text-ok"
                        : st.dung === 0
                        ? "bg-danger-soft border-danger/30 text-danger"
                        : "bg-warn-soft border-warn/30 text-warn")
                    }
                  >
                    <span className="text-xs font-bold">{st.ten}</span>
                    <span className="text-lg font-extrabold tabular-nums">{st.dat} / {st.diem} điểm</span>
                    <span className="text-xs font-medium text-ink-2">
                      {st.dung}/{st.tong} test đúng{st.tle > 0 ? `, ${st.tle} test quá thời gian` : ""}
                    </span>
                  </div>
                ))}
                {subtaskSummary.subtasks.some((st: any) => st.tle > 0) && (
                  <div className="sm:col-span-2 flex items-start gap-2 text-xs font-medium text-warn bg-warn-soft border border-warn/25 rounded-control px-3 py-2">
                    <IconClock className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Code có test chạy quá {(timeLimitMs / 1000).toLocaleString("vi-VN")} giây: thuật toán chưa đủ nhanh với dữ liệu lớn. Thử giảm vòng lặp lồng nhau (dùng sort(), dict, set, mảng cộng dồn).
                    </span>
                  </div>
                )}
              </div>
            )}

            {category === "DE_THI" && coLoiGiai && !phongThi && (
              <div className="mb-4 shrink-0">
                {loiGiai ? (
                  <button
                    onClick={() => setXemLoiGiai(v => !v)}
                    className="w-full h-10 rounded-control bg-warn hover:opacity-90 text-accent-ink font-bold text-sm transition-opacity flex items-center justify-center gap-2"
                  >
                    <IconBook className="w-4 h-4" />
                    <span>{xemLoiGiai ? "Ẩn lời giải tối ưu" : "Đạt 10/10: Xem lời giải tối ưu kèm giải thích"}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-medium text-ink-2 bg-paper border border-rule rounded-control px-3 py-2.5">
                    <IconLock className="w-4 h-4 text-ink-muted shrink-0" />
                    <span>Đạt 10/10 bài này để mở lời giải tối ưu kèm giải thích. Đang bí, hãy mở mục “Gợi ý 3 bậc” ở trang Luyện đề.</span>
                  </div>
                )}
                {loiGiai && xemLoiGiai && (
                  <div className="mt-3 p-4 rounded-control bg-warn-soft border border-warn/25 text-ink text-sm space-y-2">
                    <p><span className="font-extrabold">Kỹ thuật:</span> {loiGiai.kyThuat}</p>
                    <p><span className="font-extrabold">Ý tưởng:</span> {loiGiai.yTuong}</p>
                    <p><span className="font-extrabold">Độ phức tạp:</span> {loiGiai.doPhucTap}</p>
                    {Array.isArray(loiGiai.loiHayGap) && loiGiai.loiHayGap.length > 0 && (
                      <div>
                        <p className="font-extrabold">Lỗi hay gặp:</p>
                        <ul className="list-disc pl-5">{loiGiai.loiHayGap.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul>
                      </div>
                    )}
                    <pre className="mt-2 p-3 rounded-control bg-exam-bg text-exam-ink text-xs overflow-x-auto whitespace-pre">{loiGiai.code}</pre>
                    <p className="text-xs italic text-ink-2">{loiGiai.ghiChu}</p>
                  </div>
                )}
              </div>
            )}

            {results.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center py-10 flex-1 text-ink-muted text-center">
                <IconTerminal className="w-8 h-8 mb-2.5 text-rule-2" />
                <p className="text-sm font-medium text-ink-2">Chưa có kết quả chấm cho bài này.</p>
                <p className="text-xs text-ink-muted mt-1">Viết lời giải ở khung trên rồi bấm “Chạy code” hoặc nhấn Ctrl+Enter.</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto pr-1 pb-2">
              {results.map((res, i) => (
                <div
                  key={i}
                  id={"kq-" + i}
                  className={
                    "p-3.5 rounded-control border flex flex-col scroll-mt-2 " +
                    (res.status === "ĐÚNG"
                      ? "bg-ok-soft border-ok/30 text-ink"
                      : res.status === "SAI" || res.status === "LỖI CÚ PHÁP"
                      ? "bg-danger-soft border-danger/30 text-ink"
                      : "bg-warn-soft border-warn/30 text-ink")
                  }
                >
                  <div className="font-bold flex items-center gap-2 text-sm">
                    {res.status === "ĐÚNG" ? (
                      <IconCheck className="w-4 h-4 text-ok shrink-0" />
                    ) : (
                      <IconClose className="w-4 h-4 text-danger shrink-0" />
                    )}
                    <span>{res.name}: {res.status}</span>
                    {res.time && <span className="ml-auto text-xs font-mono font-semibold text-ink-muted tabular-nums">{res.time}</span>}
                  </div>
                  {strictMode && typeof res.ms === "number" && (() => {
                    const tile = Math.min(1, res.ms / timeLimitMs);
                    const mau = tile >= 1 ? "bg-danger" : tile >= 0.75 ? "bg-warn" : "bg-ok";
                    return (
                      <div
                        className="mt-2 flex items-center gap-2"
                        title={`Chạy ${(res.ms / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} giây, giới hạn ${(timeLimitMs / 1000).toLocaleString("vi-VN")} giây`}
                      >
                        <div className="flex-1 h-1.5 rounded-full bg-paper-3 overflow-hidden">
                          <div className={"thanh-tg h-full rounded-full " + mau} style={{ width: `${Math.max(3, tile * 100)}%`, animationDelay: `${i * 40}ms` }} />
                        </div>
                        <span className="text-[11px] font-semibold text-ink-muted tabular-nums w-16 text-right">{Math.round(tile * 100)}%</span>
                      </div>
                    );
                  })()}
                  {res.note && <div className="mt-2 text-xs font-medium text-ink-2">{res.note}</div>}
                  {res.expected && (
                    <div className="mt-2.5 text-xs bg-paper-2 p-2.5 rounded-control border border-rule space-y-1.5 flex-1">
                      <div className="flex gap-2">
                        <span className="text-ink-muted font-semibold w-14 shrink-0">Mẫu:</span>
                        <span className="whitespace-pre-wrap font-mono font-bold flex-1 text-ok">{res.expected}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-ink-muted font-semibold w-14 shrink-0">Output:</span>
                        <span className="whitespace-pre-wrap font-mono font-bold flex-1 text-danger">{res.actual}</span>
                      </div>
                    </div>
                  )}
                  {!res.expected && res.status === "SAI" && (
                    <div className="mt-2.5 text-xs bg-paper-2 p-2.5 rounded-control border border-rule flex-1">
                      <span className="text-ink-muted font-semibold">Output của em: </span>
                      <span className="whitespace-pre-wrap font-mono font-bold text-danger">{(res.actual || "(trống)").slice(0, 500)}</span>
                    </div>
                  )}
                  {res.err && (
                    <div className="mt-2.5 text-xs font-mono bg-paper-2 p-2.5 rounded-control border border-rule whitespace-pre-wrap flex-1 text-danger font-semibold">
                      {res.err}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {showTheoryModal && (
        <div
          className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-exam-bg/60"
          onClick={() => setShowTheoryModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modalTitle}
            className="bg-paper-2 rounded-card shadow-modal w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-rule flex justify-between items-center bg-paper">
              <h3 className="font-bold text-base text-ink">{modalTitle}</h3>
              <button
                onClick={() => setShowTheoryModal(false)}
                aria-label="Đóng cửa sổ tài liệu"
                className="p-1.5 rounded-control text-ink-muted hover:text-danger hover:bg-paper-3 transition-colors"
              >
                <IconClose className="w-5 h-5" />
              </button>
            </div>
            <iframe src={theoryUrl + "#toolbar=1&navpanes=0"} className="w-full flex-1 border-0" title={modalTitle} />
          </div>
        </div>
      )}
    </div>
  );
}
