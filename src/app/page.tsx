"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

import { useMode } from "@/components/ModeContext";
import { fingerprintOutput } from "@/lib/gradingShared";
import { PyRunner } from "@/lib/pyRunner";
import {
  isWeekAllowedInStrictMode,
  isMockExamWeek,
  isMockExamUnlocked,
  weekDisplayLabel,
  weekNumberOf,
} from "@/lib/sprintConfig";
import { ghiTienDo } from "@/lib/tienDo";

export default function Home() {
  const { mode } = useMode();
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
    try { await fetch("/api/login", { method: "DELETE" }); } catch (e) {}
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
    <main className={"min-h-screen p-4 font-sans text-slate-800 selection:bg-indigo-500/20 " + (phongThi ? "bg-[#15102A] md:p-6" : "bg-giay md:p-10")}>

      {/* Thanh phòng thi: đề, các bài, đồng hồ */}
      {phongThi && (
        <div className="max-w-[1500px] mx-auto mb-4 flex flex-wrap items-center gap-3 text-white">
          <div className="mr-2">
            <p className="text-xs font-semibold text-muc-300">Phòng thi{studentName ? `, thí sinh ${studentName}` : ""}</p>
            <p className="text-lg font-black">Đề số {weekNumberOf(week)}</p>
          </div>
          <div className="flex gap-1.5 flex-wrap" role="tablist" aria-label="Các bài trong đề">
            {(structure[week]?.[category] || []).map((p: string, i: number) => (
              <button key={p} role="tab" aria-selected={p === problem} onClick={() => setProblem(p)}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold font-mono border transition-colors ${p === problem ? 'bg-white text-muc-900 border-white' : 'border-white/20 text-white/80 hover:bg-white/10'}`}>
                Bài {i + 1}. {p.replace(/^TEST_/, '')}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className={`px-4 py-1.5 rounded-xl border tabular-nums font-black text-2xl ${hetGio ? 'border-son bg-son text-white' : conLaiMs < 10 * 60000 ? 'border-son/60 text-[#FF8A8F]' : 'border-white/20 text-white'}`} aria-live="off" title="Thời gian còn lại">
              {hetGio ? 'Hết giờ' : dongHo}
            </div>
            <button onClick={thoatPhongThi} className="px-3 py-2 rounded-xl text-sm font-bold text-white/80 hover:text-white hover:bg-white/10 border border-white/20">Thoát phòng thi</button>
          </div>
          {!studentName && <p className="w-full text-sm font-semibold text-amber-300">Em chưa đăng nhập nên chưa nộp được bài. Thoát phòng thi, đăng nhập bằng mã PIN rồi bấm "Tiếp tục".</p>}
          {hetGio && <p className="w-full text-sm font-semibold text-[#FF8A8F]">Đã hết {phutThi} phút. Khung code đã khóa, kết quả lần nộp cuối là điểm của em. Bấm Thoát phòng thi để về trang Chấm code.</p>}
        </div>
      )}

      <div className={"mx-auto flex flex-col lg:flex-row gap-6 " + (phongThi ? "max-w-[1500px]" : "max-w-7xl")}>
        
        {/* Panel trái: Cài đặt */}
        <div className={"w-full lg:w-1/3 flex-col gap-6 " + (phongThi ? "hidden" : "flex")}>
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 shadow-xl shadow-muc-900/5">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-muc-700 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
              </div>
              <div>
                <h1 className="text-2xl font-black text-muc-900">Chấm code</h1>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">{mode === 'DAI_TRA' ? 'Cơ bản · Lớp 10' : mode === 'DOI_TUYEN' ? 'Nâng cao · Lớp 11' : 'Luyện đề · Đội tuyển HSG'}</p>
              </div>
            </div>
            
            <div className="space-y-5">
              <div>
                    <label className="block text-sm font-bold text-slate-600 mb-1.5">Học sinh</label>
                    {studentName ? (
                      <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl shadow-sm">
                        <span className="flex-1 text-emerald-900 font-bold">✅ {studentName}</span>
                        <button onClick={handleLogout} className="text-xs font-bold text-slate-500 hover:text-rose-600 px-2 py-1 rounded-lg hover:bg-white">Đăng xuất</button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 appearance-none text-indigo-900 font-bold cursor-pointer shadow-sm" value={loginName} onChange={e => setLoginName(e.target.value)}>
                          {students.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <div className="flex gap-2">
                          <input type="password" inputMode="numeric" maxLength={6} autoComplete="off" className="flex-1 min-w-0 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-indigo-900 font-bold tracking-[0.4em] shadow-sm" value={pinInput} onChange={e => setPinInput(e.target.value.replace(/\D/g, ''))} onKeyDown={e => { if (e.key === 'Enter') handleLogin(); }} placeholder="Mã PIN" />
                          <button onClick={handleLogin} disabled={isLoggingIn} className="px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow disabled:opacity-50">{isLoggingIn ? "..." : "Đăng nhập"}</button>
                        </div>
                        {loginError && <p className="text-xs font-semibold text-rose-600">{loginError}</p>}
                        <p className="text-[11px] text-slate-400">Mã PIN 6 số do giáo viên phát. Đăng nhập một lần, máy nhớ 30 ngày.</p>
                      </div>
                    )}
                  </div>

                <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-600 mb-1.5">Tuần / Đề</label>
                  <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 appearance-none text-slate-700 font-semibold cursor-pointer shadow-sm" value={week} onChange={(e) => setWeek(e.target.value)}>
                    {(mode === 'DAI_TRA' || category === 'NANG_CAO')
                      ? (mode === 'DAI_TRA' ? [['Giai đoạn 1 – Nền tảng (buổi 1–8)', 1, 8], ['Giai đoạn 2 – Số học, thuật toán (buổi 9–16)', 9, 16], ['Giai đoạn 3 – Chuyên đề, luyện đề Dạng 1 (buổi 17–24)', 17, 24]] : [['Lớp 11 · GĐ1 – Làm bài như thi thật (buổi 1–8)', 1, 8], ['Lớp 11 · GĐ2 – Kỹ thuật Dạng 2 (buổi 9–16)', 9, 16], ['Lớp 11 · GĐ3 – Tiếp cận Dạng 3 (buổi 17–24)', 17, 24]]).map(([nhan, tu, den]: any) => (
                          <optgroup key={nhan} label={nhan}>
                            {availableWeeks.filter(w => weekNumberOf(w) >= tu && weekNumberOf(w) <= den).map((w) => (
                              <option key={w} value={w}>{w}</option>
                            ))}
                          </optgroup>
                        ))
                      : category === 'DE_THI'
                        ? (() => {
                            const nhomThiThu = availableWeeks.filter(w => isMockExamWeek(w));
                            const nhomGD2 = availableWeeks.filter(w => !isMockExamWeek(w) && weekNumberOf(w) >= 19);
                            const nhomGD1 = availableWeeks.filter(w => !isMockExamWeek(w) && weekNumberOf(w) < 19 && isWeekAllowedInStrictMode(w));
                            const nhomBoTro = availableWeeks.filter(w => !isMockExamWeek(w) && !isWeekAllowedInStrictMode(w));
                            return (
                              <>
                                {nhomThiThu.length > 0 && (
                                  <optgroup label="Thi thử tổng duyệt (4 câu · 180 phút)">
                                    {nhomThiThu.map((w) => <option key={w} value={w}>{weekDisplayLabel(w)}</option>)}
                                  </optgroup>
                                )}
                                {nhomGD2.length > 0 && (
                                  <optgroup label="Giai đoạn 2 – Đề nước rút (Tuần 19–24)">
                                    {nhomGD2.map((w) => <option key={w} value={w}>{w}</option>)}
                                  </optgroup>
                                )}
                                {nhomGD1.length > 0 && (
                                  <optgroup label="Giai đoạn 1 – 08 đề trọng tâm">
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
                  <label className="block text-sm font-bold text-slate-600 mb-1.5">Loại Bài</label>
                  <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 appearance-none text-slate-700 font-semibold cursor-pointer shadow-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
                    {mode === 'DAI_TRA' && <option value="CO_BAN">Tự học</option>}
                    {mode === 'DOI_TUYEN' && <option value="NANG_CAO">Tự học</option>}
                    {mode === 'LUYEN_DE' && <option value="TL_TU_HOC">Tự học</option>}
                    {mode === 'LUYEN_DE' && <option value="DE_THI">Đề thi</option>}
                  </select>
                </div>
              </div>
              {strictMode && (
                <p className="text-[11px] font-semibold text-muc-800 bg-muc-50 border border-muc-100 rounded-xl px-3 py-2">
                  🎯 Lộ trình nước rút: 08 đề trọng tâm GĐ1 (9, 11–13, 15–18), 06 đề GĐ2 (19–24) + Kho đề bổ trợ Nhóm 1.
                </p>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-600 mb-1.5">Chọn Bài Thi</label>
                <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 appearance-none text-indigo-700 font-mono font-bold cursor-pointer shadow-sm" value={problem} onChange={(e) => setProblem(e.target.value)}>
                  {structure[week]?.[category]?.map((p: string) => (
                    <option key={p} value={p}>{structure[week]?.[category + '_NHAN']?.[p] || p}</option>
                  ))}
                </select>
              </div>
            </div>

            {category === 'DE_THI' && (
              <div className="mt-6 p-5 rounded-2xl bg-muc-900 text-white">
                <h3 className="text-base font-black">Làm đề như thi thật</h3>
                <p className="mt-1 text-xs text-muc-200 leading-relaxed">Phòng thi mở toàn màn hình, có đồng hồ đếm ngược và ẩn tài liệu, gợi ý, lời giải. Mỗi bài giữ code riêng. Hết giờ thì khung code khóa lại.</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label htmlFor="phut-thi" className="text-xs font-semibold text-muc-200">Thời gian</label>
                  <select id="phut-thi" value={phutThi} onChange={e => setPhutThi(Number(e.target.value))}
                    className="px-2 py-1.5 rounded-lg bg-white/10 border border-white/20 text-sm font-bold text-white">
                    {[60, 90, 120, 135, 150, 180].map(m => <option key={m} value={m} className="text-slate-900">{m} phút</option>)}
                  </select>
                  <button onClick={() => vaoPhongThi(false)} className="ml-auto px-4 py-2 rounded-xl bg-white text-muc-900 text-sm font-black hover:bg-muc-50">
                    {phienCu ? 'Làm lại từ đầu' : 'Vào phòng thi'}
                  </button>
                </div>
                {phienCu && (
                  <button onClick={() => vaoPhongThi(true)} className="mt-2 w-full px-4 py-2 rounded-xl bg-son hover:bg-son-dam text-white text-sm font-black">
                    Tiếp tục bài đang thi (còn {Math.max(1, Math.round((phienCu.batDau + phienCu.phut * 60000 - Date.now()) / 60000))} phút)
                  </button>
                )}
              </div>
            )}

            <div className="mt-8 bg-indigo-50/80 border border-indigo-100 p-5 rounded-2xl relative overflow-hidden group hover:bg-indigo-100/50 transition-all">
              <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
              <h3 className="text-sm font-bold text-indigo-800 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                Trình chấm Serverless
              </h3>
              <p className="text-xs text-indigo-700/80 leading-relaxed font-medium">Mã nguồn được biên dịch và chạy an toàn qua môi trường WebAssembly (Pyodide). Điểm số được tự động đồng bộ lên hệ thống Google Sheets của giáo viên.</p>
            </div>
          </div>
        </div>

        {/* Panel phải: Editor & Kết quả */}
        <div className={"w-full flex flex-col gap-6 " + (phongThi ? "" : "lg:w-2/3")}>
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-muc-900/5 flex flex-col overflow-hidden">
            
            {/* Thanh công cụ / Top Bar */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
              </div>
              <div className="flex gap-3">
                {category === 'DE_THI' ? (
                  <button onClick={() => {
                    const exam = examsList.find((e: any) => e.week === week);
                    if (exam && exam.pdfUrl) {
                      setTheoryUrl(exam.pdfUrl);
                      setModalTitle('Đề Thi ' + week + ' - ' + exam.title);
                      setShowTheoryModal(true);
                    } else if (exam && exam.docxUrl) {
                      window.open(exam.docxUrl, '_blank');
                    } else {
                      alert('Chưa có đề thi cho tuần này');
                    }
                  }} className="flex items-center gap-2 bg-muc-50 hover:bg-muc-100 text-muc-800 border border-muc-100 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm">
                    📄 Đọc Đề Thi
                  </button>
                ) : (
                  <button onClick={() => {
                    const weekDocs = docsTree[week] || [];
                    const hop = weekDocs.filter((d: any) => d.mode === 'ALL' || d.mode === mode || (mode === 'LUYEN_DE' && d.mode === 'DOI_TUYEN'));
                    // Tự học lớp 11 dùng tài liệu hs-nc-*, các mục khác không lấy tài liệu lớp 11
                    const hop2 = hop.filter((d: any) => (category === 'NANG_CAO') === /^hs-nc-/i.test(d.name));
                    const doc = hop2.find((d: any) => /huong-dan/i.test(d.name)) || hop2[0] || hop[0] || weekDocs[0];
                    if(doc) {
                      setTheoryUrl(doc.url);
                      setModalTitle('Lý thuyết đang học');
                      setShowTheoryModal(true);
                    } else {
                      alert('Chưa có lý thuyết cho tuần này');
                    }
                  }} className="flex items-center gap-2 bg-muc-50 hover:bg-muc-100 text-muc-800 border border-muc-100 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm">
                    📖 Lý Thuyết
                  </button>
                )}
                {results.length > 0 && (
                  <button onClick={exportResults} className="flex items-center gap-2 bg-white hover:bg-slate-50 text-indigo-600 px-4 py-2 rounded-xl text-sm font-bold transition-all border border-slate-200 shadow-sm hover:shadow">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    Xuất Phiếu Điểm
                  </button>
                )}
                <button 
                    onClick={submitCode} 
                    disabled={isLoading || hetGio}
                    title="Chạy và chấm code (Ctrl+Enter)"
                    className="flex items-center gap-2 bg-muc-700 hover:bg-muc-600 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-md shadow-muc-900/20 transition-colors disabled:opacity-50 disabled:shadow-none">
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      {progress || "Đang chấm..."}
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      Chạy Code
                      <kbd className="phim phim-toi hidden md:inline-block ml-1">Ctrl Enter</kbd>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Code Editor (Giữ giao diện tối mờ cho giống VS Code) */}
            <div className={"w-full relative " + (phongThi ? "h-[62vh]" : "h-96")}>
              <Editor
                height="100%"
                defaultLanguage="python"
                theme="vs-dark"
                value={code}
                onMount={(editor: any, monaco: any) => {
                  // Ctrl+Enter trong khung code: chạy và chấm
                  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => nopRef.current());
                }}
                onChange={(val) => {
                  setCode(val || "");
                  if (phongThi && problem) localStorage.setItem(khoaCode(problem), val || "");
                  // Bắt đầu tải Python ngầm khi học sinh bắt đầu gõ code, lúc chấm không phải chờ
                  getRunner().warmup().catch(() => {});
                }}
                options={{
                  readOnly: hetGio,
                  minimap: { enabled: false },
                  fontSize: 15,
                  wordWrap: 'on',
                  scrollBeyondLastLine: false,
                  padding: { top: 16 }
                }}
              />
            </div>
          </div>

          {/* Bảng kết quả chia 2 cột */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-muc-900/5 p-6 flex flex-col max-h-[36rem]">
            <h3 className="text-base font-black text-slate-800 mb-4 flex items-center gap-2 shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
              Báo Cáo Test Cases {results.length > 0 && <span className="ml-1 px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs tabular-nums">(Đạt {results.filter(r => r.status === "ĐÚNG").length}/{results.length})</span>}
            </h3>
            
            {strictMode && (
              <div className="mb-3 text-xs font-semibold text-orange-800 bg-orange-50 border border-orange-200 rounded-xl px-3 py-2 shrink-0">
                ⏱️ Chấm chuẩn Themis (HSG): bắt buộc đọc/ghi đúng tệp <span className="font-mono font-bold">{(problem ? problem.replace(/^TEST_/i, "").toUpperCase() : "TENBAI")}.INP</span> / <span className="font-mono font-bold">{(problem ? problem.replace(/^TEST_/i, "").toUpperCase() : "TENBAI")}.OUT</span> (viết HOA, không dùng input()/print()), so khớp chuẩn từng dòng, giới hạn {(timeLimitMs / 1000).toLocaleString('vi-VN')}s/test, tính điểm theo subtask (thang 10){category === 'DE_THI' ? ', ẩn đáp án mẫu' : ''}.
              </div>
            )}

            {/* Khung chấm: mỗi test một ô, điểm khoanh đỏ như thầy cô phê */}
            {results.length > 0 && (() => {
              const soDung = results.filter(r => r.status === "ĐÚNG").length;
              const diem = subtaskSummary ? subtaskSummary.score : soDung;
              const toiDa = subtaskSummary ? subtaskSummary.maxScore : results.length;
              const fmtSo = (x: any) => Number(x).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
              const kieu: Record<string, { k: string; c: string }> = {
                "ĐÚNG": { k: "✓", c: "bg-emerald-50 border-emerald-600 text-emerald-800" },
                "SAI": { k: "✗", c: "bg-rose-50 border-rose-600 text-rose-800" },
                "QUÁ THỜI GIAN": { k: "⏱", c: "bg-orange-50 border-orange-600 text-orange-800" },
                "LỖI CHẠY CODE": { k: "!", c: "bg-amber-50 border-amber-600 text-amber-900" },
              };
              return (
                <div className="mb-4 flex flex-wrap items-center gap-5 shrink-0">
                  <div className="flex-1 min-w-[16rem]">
                    <div className="grid grid-cols-10 gap-1.5 max-w-md">
                      {results.map((r, i) => {
                        const kq = kieu[r.status] || kieu["SAI"];
                        const so = parseInt(String(r.name).replace(/\D/g, ''), 10) || i + 1;
                        return (
                          <button key={i} type="button" title={`${r.name}: ${r.status}`} aria-label={`${r.name}: ${r.status}`}
                            onClick={() => document.getElementById('kq-' + i)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })}
                            className={"o-test aspect-square rounded border-[1.5px] flex flex-col items-center justify-center leading-none focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 " + kq.c}
                            style={{ animationDelay: `${i * 60}ms` }}>
                            <span className="text-sm font-black">{kq.k}</span>
                            <span className="text-[10px] font-semibold mt-0.5">{so}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-slate-500">Đúng {soDung}/{results.length} test. Bấm vào một ô để xem chi tiết test đó.</p>
                    {strictMode && (() => {
                      // Test chạy lâu nhất: cho biết bài có "sát nút" quá thời gian không
                      const coTg = results.filter(r => typeof r.ms === 'number' && r.status !== "QUÁ THỜI GIAN");
                      if (!coTg.length) return null;
                      const cham = coTg.reduce((a, b) => (b.ms > a.ms ? b : a));
                      const tile = cham.ms / timeLimitMs;
                      return (
                        <p className={"mt-1 text-xs font-semibold tabular-nums " + (tile >= 0.75 ? "text-amber-700" : "text-slate-500")}>
                          Test chạy lâu nhất: {cham.name}, {(cham.ms / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} giây ({Math.round(tile * 100)}% giới hạn {(timeLimitMs / 1000).toLocaleString('vi-VN')} giây){tile >= 0.75 ? ". Sát giới hạn, máy chấm thi có thể chậm hơn: nên tối ưu thêm." : "."}
                        </p>
                      );
                    })()}
                  </div>
                  <div className="relative w-36 h-24 flex items-center justify-center shrink-0">
                    <svg aria-hidden="true" viewBox="0 0 144 96" className="absolute inset-0 w-full h-full">
                      <ellipse className="ve-vong" cx="72" cy="50" rx="64" ry="40" fill="none" stroke="#D7263D" strokeWidth="3" transform="rotate(-6 72 50)" style={{ animationDelay: `${results.length * 60}ms` }} />
                    </svg>
                    <span className="diem-tay text-5xl text-[#D7263D] leading-none" style={{ animationDelay: `${results.length * 60 + 300}ms` }}>
                      {fmtSo(diem)}<span className="text-xl">/{fmtSo(toiDa)}</span>
                    </span>
                  </div>
                </div>
              );
            })()}

            {subtaskSummary && (
              <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
                {subtaskSummary.subtasks.map((st: any) => (
                  <div key={st.ten} className={"p-3 rounded-2xl border flex flex-col justify-center " + (st.dung === st.tong ? "bg-emerald-50 border-emerald-200 text-emerald-800" : st.dung === 0 ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-amber-50 border-amber-200 text-amber-800")}>
                    <span className="text-xs font-bold">{st.ten}</span>
                    <span className="text-lg font-black">{st.dat} / {st.diem} điểm</span>
                    <span className="text-xs font-semibold opacity-80">{st.dung}/{st.tong} test đúng{st.tle > 0 ? ` · ${st.tle} test quá thời gian` : ""}</span>
                  </div>
                ))}
                {subtaskSummary.subtasks.some((st: any) => st.tle > 0) && (
                  <div className="sm:col-span-2 text-xs font-semibold text-orange-800 bg-orange-50 border border-orange-200 rounded-xl px-3 py-2">
                    ⏱️ Code có test chạy quá {(timeLimitMs / 1000).toLocaleString('vi-VN')} giây: kết quả có thể đúng với dữ liệu nhỏ nhưng thuật toán chưa đủ nhanh với dữ liệu lớn. Em thử tìm cách giảm số vòng lặp lồng nhau (ví dụ dùng sort(), dict, set, mảng cộng dồn).
                  </div>
                )}
              </div>
            )}

            {category === 'DE_THI' && coLoiGiai && !phongThi && (
              <div className="mb-4 shrink-0">
                {loiGiai ? (
                  <button onClick={() => setXemLoiGiai(v => !v)} className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow">
                    {xemLoiGiai ? 'Ẩn lời giải tối ưu' : '📘 Em đã đạt 10/10 – Xem lời giải tối ưu kèm giải thích'}
                  </button>
                ) : (
                  <div className="text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                    🔒 Đạt 10/10 bài này để mở lời giải tối ưu kèm giải thích. Đang bí? Mở "💡 Gợi ý 3 bậc" ở trang Luyện đề.
                  </div>
                )}
                {loiGiai && xemLoiGiai && (
                  <div className="mt-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-slate-800 text-sm space-y-2">
                    <p><span className="font-black">Kỹ thuật:</span> {loiGiai.kyThuat}</p>
                    <p><span className="font-black">Ý tưởng:</span> {loiGiai.yTuong}</p>
                    <p><span className="font-black">Độ phức tạp:</span> {loiGiai.doPhucTap}</p>
                    {Array.isArray(loiGiai.loiHayGap) && loiGiai.loiHayGap.length > 0 && (
                      <div>
                        <p className="font-black">Lỗi hay gặp:</p>
                        <ul className="list-disc pl-5">{loiGiai.loiHayGap.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul>
                      </div>
                    )}
                    <pre className="mt-2 p-3 rounded-xl bg-slate-900 text-emerald-200 text-xs overflow-x-auto whitespace-pre">{loiGiai.code}</pre>
                    <p className="text-xs italic text-slate-500">{loiGiai.ghiChu}</p>
                  </div>
                )}
              </div>
            )}

            {results.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center h-full flex-1 text-slate-400">
                <svg className="w-12 h-12 mb-3 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                <p className="text-sm font-medium">Kết quả chạy code sẽ hiển thị tại đây...</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pr-2 custom-scrollbar pb-4">
                {results.map((res, i) => (
                    <div key={i} id={'kq-' + i} className={"p-4 rounded-2xl border " + res.css + " flex flex-col shadow-sm scroll-mt-2"}>
                        <div className="font-bold flex items-center gap-2 text-sm">
                            {res.status === "ĐÚNG" ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            )}
                            {res.name}: {res.status}
                            {res.time && <span className="ml-auto text-xs font-mono font-semibold opacity-70 tabular-nums">{res.time}</span>}
                        </div>
                        {strictMode && typeof res.ms === 'number' && (() => {
                          // Phiếu kiểu Themis: thời gian chạy so với giới hạn của bài
                          const tile = Math.min(1, res.ms / timeLimitMs);
                          const mau = tile >= 1 ? 'bg-orange-500' : tile >= 0.75 ? 'bg-amber-500' : 'bg-emerald-500';
                          return (
                            <div className="mt-2 flex items-center gap-2" title={`Chạy ${(res.ms / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} giây, giới hạn ${(timeLimitMs / 1000).toLocaleString('vi-VN')} giây`}>
                              <div className="flex-1 h-1.5 rounded-full bg-black/10 overflow-hidden">
                                <div className={"thanh-tg h-full rounded-full " + mau} style={{ width: `${Math.max(3, tile * 100)}%`, animationDelay: `${i * 40}ms` }} />
                              </div>
                              <span className="text-[11px] font-semibold opacity-70 tabular-nums w-16 text-right">{Math.round(tile * 100)}% giới hạn</span>
                            </div>
                          );
                        })()}
                        {res.note && <div className="mt-2 text-xs font-semibold opacity-80">{res.note}</div>}
                        {res.expected && (
                            <div className="mt-3 text-xs bg-white/60 p-3 rounded-xl border border-black/5 space-y-2 flex-1 shadow-inner">
                                <div className="flex gap-2">
                                  <span className="opacity-60 font-semibold w-16 shrink-0">Mẫu:</span>
                                  <span className="whitespace-pre-wrap font-mono font-bold flex-1 text-emerald-700">{res.expected}</span>
                                </div>
                                <div className="flex gap-2">
                                  <span className="opacity-60 font-semibold w-16 shrink-0">Output:</span>
                                  <span className="whitespace-pre-wrap font-mono font-bold flex-1 text-rose-700">{res.actual}</span>
                                </div>
                            </div>
                        )}
                        {!res.expected && res.status === "SAI" && (
                            <div className="mt-3 text-xs bg-white/60 p-3 rounded-xl border border-black/5 flex-1 shadow-inner">
                                <span className="opacity-60 font-semibold">Output của em: </span>
                                <span className="whitespace-pre-wrap font-mono font-bold text-rose-700">{(res.actual || "(trống)").slice(0, 500)}</span>
                            </div>
                        )}
                        {res.err && <div className="mt-3 text-xs font-mono bg-white/60 p-3 rounded-xl border border-black/5 whitespace-pre-wrap flex-1 shadow-inner font-semibold">{res.err}</div>}
                    </div>
                ))}
            </div>
          </div>
        </div>

      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}} />
    {showTheoryModal && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          onClick={() => setShowTheoryModal(false)}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">{modalTitle}</h3>
              <button onClick={() => setShowTheoryModal(false)} className="text-slate-400 hover:text-rose-500">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <iframe src={theoryUrl + '#toolbar=1&navpanes=0'} className="w-full flex-1 border-0" />
          </div>
        </div>
      )}
</main>
  );
}
