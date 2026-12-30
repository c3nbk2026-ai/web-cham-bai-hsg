"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

import Link from "next/link";
import Script from "next/script";
import { fingerprintOutput } from "@/lib/gradingShared";
import { LogoNBK } from "@/components/ConDau";
import {
  IconAlert,
  IconArrowLeft,
  IconCheck,
  IconClock,
  IconDocument,
  IconLock,
  IconPlay,
  IconSpark,
  IconTerminal,
} from "@/components/Icons";

// Kiểu dữ liệu đề thi từ API
interface ExamItem {
  file: string;        // "1.docx"
  deFolderName: string; // "De01"
  problemName: string;  // "DIEM"
  templateCode?: string; // Code mẫu điền khuyết
}

// BẢNG DỮ LIỆU ĐỀ THI GỐC (RENDER TRỰC TIẾP CHỮ TO RÕ NÉT, TÁCH BẠCH 2 DÒNG OUTPUT ĐẦU RA)
const EXAM_PREVIEW_DATA: Record<string, { title: string; desc: string; sampleIn: string; outLine1: string; outLine2: string }> = {
  "NHAPAM": {
    title: "ĐỀ SỐ 01: ĐIỀU KHIỂN NHẬP SỐ NGUYÊN ÂM",
    desc: "Viết chương trình yêu cầu nhập một số nguyên âm x từ bàn phím (kiểu int). Nếu người dùng nhập số không phải là số âm thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số nguyên âm thì dừng và in ra thông báo cùng giá trị x.",
    sampleIn: "5 3 2 -1",
    outLine1: "DA NHAP SO AM",
    outLine2: "-1"
  },
  "NHAPKHONGAM": {
    title: "ĐỀ SỐ 02: ĐIỀU KHIỂN NHẬP SỐ NGUYÊN KHÔNG ÂM",
    desc: "Viết chương trình yêu cầu nhập một số nguyên không âm y từ bàn phím (kiểu int). Nếu người dùng nhập số âm thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số không âm thì dừng và in ra thông báo cùng giá trị y.",
    sampleIn: "-5 -1 -3 4",
    outLine1: "DA NHAP SO KHONG AM",
    outLine2: "4"
  },
  "NHAPCANH": {
    title: "ĐỀ SỐ 03: NHẬP CẠNH HÌNH VUÔNG",
    desc: "Viết chương trình nhập vào độ dài cạnh của một hình vuông a từ bàn phím (kiểu float). Nếu độ dài cạnh không hợp lệ (không phải số dương) thì phải yêu cầu nhập lại liên tục cho đến khi nhận được giá trị hợp lệ thì dừng và in ra thông báo cùng giá trị a.",
    sampleIn: "-5.0 -2.0 -1.0 3.0",
    outLine1: "DA NHAP CANH HINH VUONG",
    outLine2: "3.0"
  },
  "NHAPBANKINH": {
    title: "ĐỀ SỐ 04: NHẬP BÁN KÍNH HÌNH TRÒN",
    desc: "Viết chương trình nhập vào bán kính của một hình tròn r từ bàn phím (kiểu float). Nếu bán kính không hợp lệ (không phải số dương) thì phải yêu cầu nhập lại liên tục cho đến khi nhận được giá trị hợp lệ thì dừng và in ra thông báo cùng giá trị r.",
    sampleIn: "-5.0 -2.0 -1.0 3.0",
    outLine1: "DA NHAP BAN KINH HINH TRON",
    outLine2: "3.0"
  },
  "NHAPCHAN": {
    title: "ĐỀ SỐ 05: NHẬP SỐ CHẴN",
    desc: "Viết chương trình yêu cầu nhập vào một số nguyên chẵn a từ bàn phím (kiểu int). Nếu người dùng nhập số lẻ thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số chẵn thì dừng và in ra thông báo cùng giá trị a.",
    sampleIn: "5 3 -7 2",
    outLine1: "DA NHAP SO CHAN",
    outLine2: "2"
  },
  "NHAPLE": {
    title: "ĐỀ SỐ 06: NHẬP SỐ LẺ",
    desc: "Viết chương trình yêu cầu nhập vào một số nguyên lẻ b từ bàn phím (kiểu int). Nếu người dùng nhập số chẵn thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số lẻ thì dừng và in ra thông báo cùng giá trị b.",
    sampleIn: "6 2 -4 1",
    outLine1: "DA NHAP SO LE",
    outLine2: "1"
  },
  "NHAPLECHUC": {
    title: "ĐỀ SỐ 07: NHẬP SỐ LẺ CHỤC (không chia hết cho 10)",
    desc: "Viết chương trình yêu cầu nhập vào một số lẻ chục c từ bàn phím (số nguyên không chia hết cho 10, kiểu int). Nếu người dùng nhập số tròn chục thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số lẻ chục thì dừng và in ra thông báo cùng giá trị c.",
    sampleIn: "60 20 -30 11",
    outLine1: "DA NHAP SO LE CHUC",
    outLine2: "11"
  },
  "NHAPTRONCHUC": {
    title: "ĐỀ SỐ 08: NHẬP SỐ TRÒN CHỤC",
    desc: "Viết chương trình yêu cầu nhập vào một số tròn chục d từ bàn phím (số nguyên chia hết cho 10, kiểu int). Nếu người dùng nhập số không tròn chục thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số tròn chục thì dừng và in ra thông báo cùng giá trị d.",
    sampleIn: "6 2 -7 10",
    outLine1: "DA NHAP SO TRON CHUC",
    outLine2: "10"
  },
  "NHAPDUONG": {
    title: "ĐỀ SỐ 09: NHẬP SỐ NGUYÊN DƯƠNG",
    desc: "Viết chương trình yêu cầu nhập vào một số nguyên dương n từ bàn phím (kiểu int). Nếu người dùng nhập số không phải là số dương thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số nguyên dương thì dừng và in ra thông báo cùng giá trị n.",
    sampleIn: "-5 -3 -1 7",
    outLine1: "DA NHAP SO DUONG",
    outLine2: "7"
  },
  "NHAPSOKHAC0": {
    title: "ĐỀ SỐ 10: NHẬP SỐ KHÁC 0",
    desc: "Viết chương trình yêu cầu nhập vào một số nguyên khác 0 n từ bàn phím (kiểu int). Nếu người dùng nhập số 0 thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số khác 0 thì dừng và in ra thông báo cùng giá trị n.",
    sampleIn: "0 0 5",
    outLine1: "DA NHAP SO KHAC 0",
    outLine2: "5"
  },
  "NHAPCHIA5": {
    title: "ĐỀ SỐ 11: NHẬP SỐ CHIA HẾT CHO 5",
    desc: "Viết chương trình yêu cầu nhập vào một số nguyên chia hết cho 5 n từ bàn phím (kiểu int). Nếu người dùng nhập số không chia hết cho 5 thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số chia hết cho 5 thì dừng và in ra thông báo cùng giá trị n.",
    sampleIn: "7 13 -8 25",
    outLine1: "DA NHAP SO CHIA HET CHO 5",
    outLine2: "25"
  },
  "NHAPCHIA3": {
    title: "ĐỀ SỐ 12: NHẬP SỐ CHIA HẾT CHO 3",
    desc: "Viết chương trình yêu cầu nhập vào một số nguyên chia hết cho 3 n từ bàn phím (kiểu int). Nếu người dùng nhập số không chia hết cho 3 thì phải yêu cầu nhập lại liên tục cho đến khi nhận được một số chia hết cho 3 thì dừng và in ra thông báo cùng giá trị n.",
    sampleIn: "8 10 -7 9",
    outLine1: "DA NHAP SO CHIA HET CHO 3",
    outLine2: "9"
  }
};

export default function ExamRoom() {
  const [structure, setStructure] = useState<any>({});
  const [className, setClassName] = useState("10A1");
  const [testFolder, setTestFolder] = useState("");
  const [examItem, setExamItem] = useState<ExamItem | null>(null);
  const [code, setCode] = useState("# Viết code tại đây\n");
  const [stdin, setStdin] = useState("");
  const [stdout, setStdout] = useState("");
  const [isOutputError, setIsOutputError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pyodide, setPyodide] = useState<any>(null);
  const [studentClass, setStudentClass] = useState("");
  const [studentName, setStudentName] = useState("");
  const [studentsData, setStudentsData] = useState<Record<string, string[]>>({});
  const [isStudentLocked, setIsStudentLocked] = useState(false);
  const [isExamStarted, setIsExamStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [violationCount, setViolationCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [submissionSuccessData, setSubmissionSuccessData] = useState<any>(null);
  const [isCheckingStudent, setIsCheckingStudent] = useState(false);
  const [examFontSize, setExamFontSize] = useState<number>(16);
  
  // Security Layer States
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [isCheckingCode, setIsCheckingCode] = useState(false);
  const [examConfig, setExamConfig] = useState<any>({});
  const [autoSubmitNotice, setAutoSubmitNotice] = useState<string>("");
  
  // State cho Modal Mật khẩu Giáo viên (Bảo mật ô B6 tab CauHinh)
  const [showTeacherUnlockModal, setShowTeacherUnlockModal] = useState(false);
  const [teacherPassInput, setTeacherPassInput] = useState("");
  const [teacherUnlockError, setTeacherUnlockError] = useState("");
  const [isVerifyingTeacherPass, setIsVerifyingTeacherPass] = useState(false);

  // State cho Modal Khôi phục Code Mẫu (In-app, chống mất Fullscreen)
  const [showResetCodeModal, setShowResetCodeModal] = useState(false);

  // Refs chống Stale Closure và phục vụ tự động nộp bài khi tắt trình duyệt / hết giờ
  const codeRef = useRef(code);
  const examItemRef = useRef(examItem);
  const studentNameRef = useRef(studentName);
  const classNameRef = useRef(className);
  const testFolderRef = useRef(testFolder);
  const violationCountRef = useRef(violationCount);
  const isFinishedRef = useRef(isFinished);
  const isSubmittingRef = useRef(isSubmitting);
  const stdoutRef = useRef(stdout);
  const isExamStartedRef = useRef(isExamStarted);
  const latestGradedScoreRef = useRef<{ score: string, maxScore: string, msg: string } | null>(null);

  useEffect(() => { codeRef.current = code; }, [code]);
  useEffect(() => { examItemRef.current = examItem; }, [examItem]);
  useEffect(() => { studentNameRef.current = studentName; }, [studentName]);
  useEffect(() => { classNameRef.current = className; }, [className]);
  useEffect(() => { testFolderRef.current = testFolder; }, [testFolder]);
  useEffect(() => { violationCountRef.current = violationCount; }, [violationCount]);
  useEffect(() => { isFinishedRef.current = isFinished; }, [isFinished]);
  useEffect(() => { isSubmittingRef.current = isSubmitting; }, [isSubmitting]);
  useEffect(() => { stdoutRef.current = stdout; }, [stdout]);
  useEffect(() => { isExamStartedRef.current = isExamStarted; }, [isExamStarted]);

  // Hàm tự động thu bài khẩn cấp khi học sinh đóng tab / tắt trình duyệt
  const submitEmergencyOnExit = () => {
    if (!isExamStartedRef.current || isFinishedRef.current) return;
    const curStudent = studentNameRef.current;
    const curClass = classNameRef.current;
    const curExam = examItemRef.current;
    if (!curStudent || !curExam) return;

    // Đánh dấu ngay lập tức
    isFinishedRef.current = true;
    isSubmittingRef.current = true;

    const curCode = codeRef.current || "";
    const fullSub = "--- MA NGUON (TU DONG THU KHI DONG TAB / TRINH DUYET) ---\n" + curCode + "\n\n--- KET QUA CHAY TAY ---\n" + (stdoutRef.current || "");
    const scoreObj = latestGradedScoreRef.current;
    const finalScore = scoreObj ? scoreObj.score : "0";
    const finalMax = scoreObj ? scoreObj.maxScore : "3";
    const finalMsg = "Tự động thu bài khi tắt trình duyệt. Vi phạm: " + violationCountRef.current + " lần." + (scoreObj ? (" [" + scoreObj.msg + "]") : " [Chờ GV chấm]");

    const payload = JSON.stringify({
      studentName: curStudent,
      mode: 'DE_THI',
      week: curClass,
      category: 'DE_THI',
      problem: curExam.problemName,
      score: finalScore,
      maxScore: finalMax,
      errorMsg: finalMsg,
      code: fullSub
    });

    // Ưu tiên navigator.sendBeacon chuẩn W3C cho việc gửi dữ liệu khi đóng trang
    let sent = false;
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      try {
        const blob = new Blob([payload], { type: 'application/json' });
        sent = navigator.sendBeacon('/api/sheets', blob);
      } catch(e) {}
    }

    if (!sent && typeof fetch !== 'undefined') {
      try {
        fetch('/api/sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true
        });
      } catch(e) {}
    }

    // Lưu dự phòng bản nháp vào localStorage để nếu học sinh tải lại trang (F5) thì khôi phục được ngay
    try {
      if (curCode && curClass && curStudent) {
        localStorage.setItem("draft_code_" + curClass + "_" + curStudent, curCode);
      }
    } catch(e) {}
  };

  const handleAuth = async () => {
    if (!roomCodeInput) return setAuthError("Vui lòng nhập Mã Phòng Thi!");
    setIsCheckingCode(true);
    setAuthError("");
    try {
        // Mã phòng thi được kiểm tra TRÊN MÁY CHỦ, trình duyệt không biết mã thật
        const res = await fetch("/api/exam-auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ kind: "room", value: roomCodeInput })
        });
        const auth = await res.json();
        const data = auth.config || {};
        if (auth.error) {
            setAuthError("Lỗi: " + auth.error);
        } else {
            if (auth.ok) {
                setExamConfig(data);
                if (data["ThoiGianThi"]) {
                    setTimeLeft(parseInt(data["ThoiGianThi"]) * 60);
                }
                if (data["LopDangThi"]) {
                    const activeClass = data["LopDangThi"].trim();
                    const isLocked = isStudentLocked || (typeof window !== 'undefined' && !!sessionStorage.getItem("locked_student_name"));
                    if (!isLocked) {
                        setClassName(activeClass);
                        if (studentsData[activeClass] && studentsData[activeClass].length > 0) {
                            setStudentName(studentsData[activeClass][0]);
                        }
                    }
                }
                // Xóa trạng thái nộp bài cũ của ca trước nếu có
                try {
                  sessionStorage.removeItem("exam_completed_submission");
                  localStorage.removeItem("exam_device_locked_student");
                } catch(e) {}
                setIsAuthorized(true);
            } else {
                setAuthError("Mã Phòng Thi không đúng!");
            }
        }
    } catch(e: any) {
        setAuthError("Lỗi kết nối máy chủ!");
    }
    setIsCheckingCode(false);
  };


  // Hàm thực hiện chuyển máy/đăng xuất nhường máy cho thí sinh tiếp theo (Ca 2)
  const handleLogoutForNextStudent = async () => {
    try {
      sessionStorage.clear();
      sessionStorage.removeItem("exam_completed_submission");
      sessionStorage.removeItem("locked_student_name");
      sessionStorage.removeItem("locked_student_class");
      localStorage.removeItem("exam_device_locked_student");
      if (className && studentName) {
        localStorage.removeItem(getAssignedExamKey(className, studentName));
        localStorage.removeItem("draft_code_" + className + "_" + studentName);
        localStorage.removeItem("exam_end_time_" + className + "_" + studentName.trim().toLowerCase());
      }
      if (typeof window !== 'undefined') {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch(e) {}

    // Reset toàn bộ trạng thái để thí sinh ca mới vào bốc đề
    setSubmissionSuccessData(null);
    setIsExamStarted(false);
    setIsFinished(false);
    setIsSubmitting(false);
    isFinishedRef.current = false;
    isSubmittingRef.current = false;
    setHasDrawn(false);
    setExamItem(null);
    setCode("# Viết code tại đây\n");
    setStdout("");
    setStdin("");
    setViolationCount(0);
    setIsStudentLocked(false);
    setAutoSubmitNotice("");

    // Tự động tải lại cấu hình phòng thi mới nhất từ Google Sheets (Lớp đang thi ca 2, thời gian thi)
    try {
      const res = await fetch("/api/exam-config?t=" + Date.now());
      const cfg = await res.json();
      if (!cfg.error) {
        setExamConfig(cfg);
        const duration = parseInt(cfg["ThoiGianThi"]) || 45;
        setTimeLeft(duration * 60);
        if (cfg["LopDangThi"]) {
          const activeClass = cfg["LopDangThi"].trim();
          setClassName(activeClass);
          if (studentsData[activeClass] && studentsData[activeClass].length > 0) {
            setStudentName(studentsData[activeClass][0]);
          }
        }
      }
    } catch(e) {
      setTimeLeft(45 * 60);
    }
  };

  const handleTeacherUnlock = async () => {
    if (!teacherPassInput.trim()) {
      setTeacherUnlockError("Vui lòng nhập mật khẩu Giáo viên!");
      return;
    }
    setIsVerifyingTeacherPass(true);
    setTeacherUnlockError("");
    try {
      // Mật khẩu giám thị được kiểm tra TRÊN MÁY CHỦ (không còn mật khẩu mặc định)
      const res = await fetch("/api/exam-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "teacher", value: teacherPassInput })
      });
      const verify = await res.json();
      const cfg = verify.config || {};

      if (verify.error) {
        setTeacherUnlockError(verify.error);
      } else if (verify.ok) {
        try {
          sessionStorage.clear();
          sessionStorage.removeItem("exam_completed_submission");
          sessionStorage.removeItem("locked_student_name");
          sessionStorage.removeItem("locked_student_class");
          localStorage.removeItem("exam_device_locked_student");
          if (className && studentName) {
            localStorage.removeItem(getAssignedExamKey(className, studentName));
            localStorage.removeItem("draft_code_" + className + "_" + studentName);
            localStorage.removeItem("exam_end_time_" + className + "_" + studentName.trim().toLowerCase());
          }
          if (typeof window !== 'undefined') {
            window.history.replaceState({}, '', window.location.pathname);
          }
        } catch(e) {}
        setSubmissionSuccessData(null);
        setIsExamStarted(false);
        setIsFinished(false);
        setIsSubmitting(false);
        isFinishedRef.current = false;
        isSubmittingRef.current = false;
        setHasDrawn(false);
        setExamItem(null);
        setCode("# Viết code tại đây\n");
        setStdout("");
        setStdin("");
        setViolationCount(0);
        setIsStudentLocked(false);
        setAutoSubmitNotice("");

        // Reset thời gian làm bài từ cấu hình
        const duration = parseInt(cfg["ThoiGianThi"]) || 45;
        setTimeLeft(duration * 60);
        if (cfg["LopDangThi"]) {
          const activeClass = cfg["LopDangThi"].trim();
          setClassName(activeClass);
          if (studentsData[activeClass] && studentsData[activeClass].length > 0) {
            setStudentName(studentsData[activeClass][0]);
          }
        }

        setShowTeacherUnlockModal(false);
        setTeacherPassInput("");
        alert("Đã mở khóa phòng thi thành công! Thí sinh có thể chọn tên và bắt đầu thi.");
      } else {
        setTeacherUnlockError("Mật khẩu Giáo viên không chính xác (kiểm tra dòng MatKhauGiamThi trong tab CauHinh)!");
      }
    } catch(e) {
      setTeacherUnlockError("Lỗi kết nối máy chủ để xác thực mật khẩu!");
    } finally {
      setIsVerifyingTeacherPass(false);
    }
  };

  const renderTeacherUnlockModal = () => {
    if (!showTeacherUnlockModal) return null;
    return (
      <div className="fixed inset-0 z-[99999999] bg-exam-bg/85 flex items-center justify-center p-4">
        <div role="dialog" aria-modal="true" aria-label="Xác thực giáo viên" className="bg-exam-surface border border-exam-rule rounded-card p-6 max-w-md w-full shadow-modal relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-control bg-accent text-accent-ink flex items-center justify-center shrink-0">
              <IconLock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-exam-ink">Xác thực Giáo viên / Giám thị</h3>
              <p className="text-xs text-exam-muted">Mật khẩu quy định tại ô B6 tab CauHinh</p>
            </div>
          </div>

          <p className="text-xs text-exam-muted mb-4 bg-exam-bg p-3 rounded-control border border-exam-rule leading-relaxed">
            Nhập mật khẩu Giáo viên để mở khóa máy tính cho học sinh thi lại hoặc chuyển máy cho thí sinh ca sau.
          </p>

          <div className="space-y-3 mb-5">
            <input
              type="password"
              autoFocus
              placeholder="Nhập mật khẩu Giáo viên…"
              value={teacherPassInput}
              onChange={e => {
                setTeacherPassInput(e.target.value);
                setTeacherUnlockError("");
              }}
              onKeyDown={e => e.key === 'Enter' && handleTeacherUnlock()}
              className="w-full h-11 bg-exam-bg border border-exam-rule rounded-control px-3.5 text-exam-ink text-sm placeholder:text-exam-muted"
            />
            {teacherUnlockError && (
              <div className="text-xs font-bold text-exam-danger bg-danger/15 border border-danger/30 p-2.5 rounded-control">
                {teacherUnlockError}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setShowTeacherUnlockModal(false);
                setTeacherPassInput("");
                setTeacherUnlockError("");
              }}
              className="h-10 px-4 rounded-control bg-exam-surface2 hover:bg-exam-rule text-exam-ink font-bold text-sm transition-colors cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              onClick={handleTeacherUnlock}
              disabled={isVerifyingTeacherPass}
              className="h-10 px-5 rounded-control bg-accent hover:bg-accent-hover disabled:opacity-50 text-accent-ink font-bold text-sm transition-colors cursor-pointer flex items-center gap-2"
            >
              {isVerifyingTeacherPass ? "Đang xác thực…" : "Xác nhận mở khóa"}
            </button>
          </div>
        </div>
      </div>
    );
  };


    const classes = ["10A1","10A2","10A3","10A4","10A5","10A6","10A7","10A8","10A9","10A10"];

  useEffect(() => {
    // 0. Dọn sạch cache đề cũ và khóa máy cục bộ để các ca thi dùng chung máy không bị chặn
    const BANK_VERSION = "2026_KTGK_V5_CLEAN_TEMPLATES";
    try {
      localStorage.removeItem("exam_device_locked_student");
      const currentVer = typeof window !== 'undefined' ? localStorage.getItem("exam_bank_version") : null;
      if (currentVer !== BANK_VERSION) {
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith("assigned_exam_") || key.startsWith("draft_code_") || key.startsWith("exam_device_locked_student")) {
            localStorage.removeItem(key);
          }
        });
        localStorage.setItem("exam_bank_version", BANK_VERSION);
      }
    } catch(e) {}

    // 1. Khôi phục trạng thái đã nộp từ sessionStorage (chỉ trong cùng phiên tab hiện tại, không khóa máy cho học sinh sau)
    try {
      const savedSub = typeof window !== 'undefined' ? sessionStorage.getItem("exam_completed_submission") : null;
      if (savedSub) {
        const parsed = JSON.parse(savedSub);
        if (parsed && parsed.studentName) {
          setSubmissionSuccessData(parsed);
          setStudentName(parsed.studentName);
          if (parsed.className) setClassName(parsed.className);
          setIsAuthorized(true);
          setIsExamStarted(true);
          setIsFinished(true);
          return;
        }
      }
    } catch(e) {}

    fetch("/api/tests").then(r => r.json()).then(setStructure);

    // Nhận diện học sinh từ URL hoặc phiên sessionStorage (dành cho chế độ thi liên tục lý thuyết -> thực hành)
    let initialStudentParam = "";
    let initialClassParam = "";
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const sParam = params.get('student');
      const cParam = params.get('class');
      
      if (sParam) {
        initialStudentParam = decodeURIComponent(sParam).normalize('NFC').trim();
        sessionStorage.setItem("locked_student_name", initialStudentParam);
      } else {
        initialStudentParam = (sessionStorage.getItem("locked_student_name") || "").normalize('NFC').trim();
      }

      if (cParam) {
        initialClassParam = decodeURIComponent(cParam).normalize('NFC').trim();
        sessionStorage.setItem("locked_student_class", initialClassParam);
      } else {
        initialClassParam = (sessionStorage.getItem("locked_student_class") || "").normalize('NFC').trim();
      }

      if (initialStudentParam) {
        setStudentName(initialStudentParam);
        setIsStudentLocked(true);
      }
      if (initialClassParam) {
        setClassName(initialClassParam);
      }

      // Xóa query param trên URL sau khi nạp để bảo mật và tránh lưu vết trên thanh địa chỉ
      if (sParam || cParam) {
        try {
          window.history.replaceState({}, '', window.location.pathname);
        } catch(e) {}
      }
    }

    // Tự động tải cấu hình ca thi mới nhất từ Google Sheets (LopDangThi, ThoiGianThi)
    fetch("/api/exam-config?t=" + Date.now())
      .then(r => r.json())
      .then(cfg => {
        if (!cfg.error) {
          setExamConfig(cfg);
          if (cfg["ThoiGianThi"]) {
            setTimeLeft(parseInt(cfg["ThoiGianThi"]) * 60);
          }
          // Chỉ áp dụng LopDangThi nếu học sinh KHÔNG bị khóa theo lớp từ phòng thi lý thuyết
          if (cfg["LopDangThi"] && !initialClassParam) {
            setClassName(cfg["LopDangThi"].trim());
          }
        }
      })
      .catch(() => {});

    fetch("/api/students?t=" + Date.now())
      .then(res => res.json())
      .then(data => {
        if (data.error) {
            console.error("Lỗi từ Google Sheets:", data.error);
            setStudentsData({"LỖI: Chưa cấp quyền": ["Vui lòng Share file cho email Bot"]});
            setStudentClass("LỖI: Chưa cấp quyền");
            setStudentName("Vui lòng Share file cho email Bot");
            return;
        }
        setStudentsData(data);

        // Nếu học sinh đã được khóa từ lý thuyết sang (chế độ thi liên tục)
        if (initialStudentParam) {
          setIsStudentLocked(true);
          const targetClass = initialClassParam && data[initialClassParam] 
            ? initialClassParam 
            : Object.keys(data).find(c => data[c].some((s: string) => s.normalize('NFC').trim().toLowerCase() === initialStudentParam.toLowerCase())) || initialClassParam;

          if (targetClass && data[targetClass]) {
            setClassName(targetClass);
            const exactMatch = data[targetClass].find((s: string) => s.normalize('NFC').trim().toLowerCase() === initialStudentParam.toLowerCase()
            );
            setStudentName(exactMatch || initialStudentParam);
          } else {
            setStudentName(initialStudentParam);
          }
        } else {
          // Chế độ tự do chọn học sinh
          const classes = Object.keys(data).sort();
          if (classes.length > 0) {
            setClassName(classes[0]);
            if (data[classes[0]].length > 0) {
              setStudentName(data[classes[0]][0]);
            }
          }
        }
      })
      .catch(() => console.log("Lỗi tải danh sách học sinh"));
  }, []);

  const findExamByProblemName = (pName: string) => {
    if (!pName) return null;
    const clean = pName.trim().toUpperCase();
    for (const folder of Object.keys(structure)) {
      if (Array.isArray(structure[folder]["DE_THI"])) {
        const found = structure[folder]["DE_THI"].find((it: ExamItem) => it.problemName.toUpperCase() === clean);
        if (found) return { folder, item: found };
      }
    }
    return null;
  };

  const checkStudentSubmissionStatus = async (targetStudent: string, targetClass: string) => {
    // 1. Cho phép dùng máy chung cho các ca thi khác nhau trong phòng máy (Google Sheets sẽ kiểm soát theo tên từng học sinh)

    // 2. Tra cứu tab DanhSachHS (cột F: MaDe) để kiểm tra lệnh mở khóa của Giáo viên
    let assignInfo = { found: false, assignedExam: null as string | null, rowIndex: 0 };
    try {
      const resAssign = await fetch(`/api/exam-assign?studentName=${encodeURIComponent(targetStudent)}&className=${encodeURIComponent(targetClass)}&t=${Date.now()}`);
      const assignData = await resAssign.json();
      if (assignData.found) {
        assignInfo = assignData;
      }
    } catch(err) {
      console.error("Lỗi kiểm tra mã đề trên DanhSachHS:", err);
    }

    // NẾU GIÁO VIÊN ĐÃ XÓA MÃ ĐỀ Ở CỘT F TRÊN TAB DanhSachHS HOẶC ĐÃ ĐƯỢC MỞ KHÓA -> CHO PHÉP THI LẠI!
    const isRetestUnlocked = typeof window !== "undefined" && sessionStorage.getItem("exam_retest_unlocked") === (targetStudent || "").trim().toLowerCase();

    if ((assignInfo.found && !assignInfo.assignedExam) || isRetestUnlocked) {
      try {
        sessionStorage.setItem("exam_retest_unlocked", (targetStudent || "").trim().toLowerCase());
        sessionStorage.removeItem("exam_completed_submission");
        localStorage.removeItem("exam_device_locked_student");
        localStorage.removeItem(getAssignedExamKey(targetClass, targetStudent));
        localStorage.removeItem("exam_end_time_" + targetClass + "_" + targetStudent.trim().toLowerCase());
      } catch(e) {}
      setSubmissionSuccessData(null);
      return { blocked: false, isUnlocked: true, rowIndex: assignInfo.rowIndex };
    }

    // 3. Nếu cột MaDe trên sheet vẫn còn -> Kiểm tra xem đã nộp bài trên sheet DiemThucHanh chưa
    try {
      const res = await fetch(`/api/sheets?studentName=${encodeURIComponent(targetStudent)}&className=${encodeURIComponent(targetClass)}&t=${Date.now()}`);
      const result = await res.json();
      if (result.submitted && result.data) {
        const d = result.data;
        alert(`CẢNH BÁO: Học sinh "${targetStudent}" (${targetClass}) ĐÃ NỘP BÀI THI vào lúc ${d.timestamp} (Đạt ${d.score}/3.0 điểm).\n\n(Nếu cần thi lại, vui lòng báo Giáo viên xóa ô Mã Đề tại cột F trong Google Sheet để mở khóa!)`);
        const subData = {
          score: d.score,
          maxScore: "3.0",
          problem: d.problem,
          passed: `${d.score}/3.0`,
          totalTests: 3,
          submittedAt: d.timestamp,
          studentName: targetStudent,
          className: targetClass
        };
        setSubmissionSuccessData(subData);
        try {
          sessionStorage.setItem("exam_completed_submission", JSON.stringify(subData));
        } catch(e) {}
        return { blocked: true, reason: "ALREADY_SUBMITTED" };
      }
    } catch (err) {
      console.error("Lỗi tra cứu bài nộp:", err);
    }

    return { blocked: false, assignedExam: assignInfo.assignedExam, rowIndex: assignInfo.rowIndex };
  };

  // Đảm bảo tên học sinh luôn thuộc lớp đang chọn, không bao giờ bị lệch sang lớp khác
  useEffect(() => {
    if (isStudentLocked) {
      // Đang ở chế độ khóa tên học sinh (chuyển từ lý thuyết sang):
      // Tuyệt đối không reset về học sinh đầu danh sách. Tự động chuẩn hóa về tên khớp trong danh sách lớp nếu có
      if (className && studentsData[className] && studentName) {
        const match = studentsData[className].find((s: string) => s.normalize('NFC').trim().toLowerCase() === studentName.normalize('NFC').trim().toLowerCase()
        );
        if (match && match !== studentName) {
          setStudentName(match);
        }
      }
      return;
    }

    if (className && studentsData[className] && studentsData[className].length > 0) {
      if (!studentName || !studentsData[className].includes(studentName)) {
        setStudentName(studentsData[className][0]);
      }
    }
  }, [className, studentsData, studentName, isStudentLocked]);

  // HÀM TỐI GIẢN CODE MẪU: Bỏ các dòng chú thích rườm rà, chỉ giữ lại code sạch và làm nổi bật dòng điều kiện lặp
  const cleanTemplateCode = (raw: string) => {
    if (!raw) return raw;
    const lines = raw.split("\n");
    const cleaned: string[] = [];
    for (const line of lines) {
      if (line.startsWith("# ĐỀ SỐ") || line.startsWith("# Điền biểu thức")) continue;
      if (line.includes("# Bước 2:") || line.includes("ĐIỀN ĐIỀU KIỆN")) {
        cleaned.push("# 👇 ĐIỀN ĐIỀU KIỆN LẶP DƯỚI ĐÂY:");
        continue;
      }
      if (line.startsWith("# Bước 1:") || line.startsWith("# Bước 3:")) continue;
      cleaned.push(line);
    }
    return cleaned.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  };

  // HÀM LÀM MỚI VÀ CẤP ĐỦ 100% THỜI GIAN THI QUY ĐỊNH (15 PHÚT)
  const resetTimerToFull = () => {
    const durationMinutes = parseInt(examConfig["ThoiGianThi"] || "15", 10) || 15;
    const totalSeconds = durationMinutes * 60;
    const timerKey = "exam_end_time_" + className + "_" + (studentName || "").trim().toLowerCase();
    try {
      const newEndTime = Date.now() + totalSeconds * 1000;
      localStorage.setItem(timerKey, newEndTime.toString());
    } catch(e) {}
    setTimeLeft(totalSeconds);
  };

  // Tự động nạp code mẫu điền khuyết khi có đề thi (chỉ khôi phục bản nháp khi học sinh đang thi bị F5)
  useEffect(() => {
    if (examItem && examItem.templateCode) {
      if (isExamStarted) {
        try {
          const savedDraft = localStorage.getItem("draft_code_" + className + "_" + studentName);
          if (savedDraft && savedDraft.trim() && savedDraft !== "# Viết code tại đây\n") {
            if (savedDraft.includes("# ĐỀ SỐ") || savedDraft.includes("# Bước 1:")) {
              const cleaned = cleanTemplateCode(savedDraft);
              setCode(cleaned);
              return;
            }
            setCode(savedDraft);
            return;
          }
        } catch(e) {}
      }
      // Khi mới bốc đề hoặc chưa bắt đầu thi: LUÔN LUÔN nạp code mẫu tối giản chỉ 8 dòng
      setCode(cleanTemplateCode(examItem.templateCode));
    }
  }, [examItem, isExamStarted]);

  useEffect(() => {
    if (!isExamStarted || isFinished) return;
    const handleVisibility = () => {
      if (document.hidden) { setViolationCount(c => c + 1); alert("CẢNH BÁO GIAN LẬN: Bạn vừa chuyển tab! Vi phạm đã được ghi lại."); }
    };
    const handleFullscreen = () => {
      if (!document.fullscreenElement) { setViolationCount(c => c + 1); alert("CẢNH BÁO GIAN LẬN: Bạn vừa thoát toàn màn hình! Vi phạm đã được ghi lại."); }
    };
    const handleContext = (e: Event) => e.preventDefault();
    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("fullscreenchange", handleFullscreen);
    document.addEventListener("contextmenu", handleContext);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange", handleFullscreen);
      document.removeEventListener("contextmenu", handleContext);
    };
  }, [isExamStarted, isFinished]);

  
  // BẢO VỆ BÀI THI: CẢNH BÁO KHI TẢI LẠI TRANG / THOÁT VÀ TỰ ĐỘNG LƯU NHÁP REAL-TIME
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isExamStartedRef.current && !isFinishedRef.current) {
        // Lưu khẩn cấp bản nháp code vào localStorage
        try {
          if (classNameRef.current && studentNameRef.current && codeRef.current) {
            localStorage.setItem("draft_code_" + classNameRef.current + "_" + studentNameRef.current, codeRef.current);
          }
        } catch(err) {}

        const msg = "⚠️ BÀI THI ĐANG DIỄN RA! Bạn có chắc chắn muốn tải lại trang hoặc thoát không?";
        e.preventDefault();
        e.returnValue = msg;
        return msg;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    if (!isExamStarted || isFinished) return;
    const timerKey = "exam_end_time_" + className + "_" + (studentName || "").trim().toLowerCase();
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        try {
          const savedEndTime = localStorage.getItem(timerKey);
          if (savedEndTime) {
            const actualRemaining = Math.max(0, Math.floor((parseInt(savedEndTime, 10) - Date.now()) / 1000));
            if (actualRemaining <= 1) {
              clearInterval(timer);
              if (!isFinishedRef.current && !isSubmittingRef.current) {
                submitCode(true, "Hết thời gian làm bài");
              }
              return 0;
            }
            return actualRemaining;
          }
        } catch(e) {}

        if (prev <= 1) {
          clearInterval(timer);
          if (!isFinishedRef.current && !isSubmittingRef.current) {
            submitCode(true, "Hết thời gian làm bài");
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isExamStarted, isFinished, className, studentName]);

  const getAssignedExamKey = (cls: string, name: string) => "assigned_exam_" + (cls || "").trim() + "_" + (name || "").trim().toLowerCase();

  const loadSampleInput = async (itemToLoad = examItem, folderToLoad = testFolder) => {
    if (!itemToLoad || !folderToLoad) return;
    try {
      const sampleInpUrl = `/data/${folderToLoad}/Test_Case/${itemToLoad.deFolderName}/Test01/${itemToLoad.problemName}.INP`;
      const txt = await tryFetch(sampleInpUrl) || await tryFetch(sampleInpUrl.toLowerCase());
      if (txt && txt.trim()) {
        setStdin(txt.trim());
      }
    } catch(e) {}
  };

  // Tự động đối chiếu với Google Sheet (cột F) khi học sinh chọn tên hoặc F5 trang
  useEffect(() => {
    if (!className || !studentName || Object.keys(structure).length === 0) return;
    let isCancelled = false;

    const syncExamAssignment = async () => {
      try {
        const resAssign = await fetch(`/api/exam-assign?studentName=${encodeURIComponent(studentName)}&className=${encodeURIComponent(className)}&t=${Date.now()}`);
        const assignData = await resAssign.json();
        if (isCancelled) return;

        // 1. NẾU GIÁO VIÊN ĐÃ XÓA MÃ ĐỀ Ở CỘT F (để mở khóa thi lại hoặc chưa bốc đề bao giờ):
        if (assignData.found && !assignData.assignedExam) {
          try {
            localStorage.removeItem(getAssignedExamKey(className, studentName));
            localStorage.removeItem("draft_code_" + className + "_" + studentName);
            localStorage.removeItem("exam_end_time_" + className + "_" + studentName.trim().toLowerCase());
            sessionStorage.removeItem("exam_completed_submission");
            sessionStorage.setItem("exam_retest_unlocked", studentName.trim().toLowerCase());
          } catch(e) {}
          setHasDrawn(false);
          setExamItem(null);
          setSubmissionSuccessData(null);
          return;
        }

        // 2. NẾU CỘT F TRÊN GOOGLE SHEET ĐÃ CÓ MÃ ĐỀ: Cố định đúng mã đề đó!
        if (assignData.found && assignData.assignedExam) {
          const freshExam = findExamByProblemName(assignData.assignedExam);
          if (freshExam) {
            setExamItem(freshExam.item);
            setTestFolder(freshExam.folder);
            setHasDrawn(true);
            loadSampleInput(freshExam.item, freshExam.folder);
            return;
          }
        }
      } catch(err) {
        console.warn("Lỗi kiểm tra mã đề từ máy chủ:", err);
      }

      // 3. Fallback kiểm tra localStorage nếu mất kết nối mạng
      try {
        const savedExamStr = localStorage.getItem(getAssignedExamKey(className, studentName));
        if (savedExamStr) {
          const savedExam = JSON.parse(savedExamStr);
          const pName = savedExam?.item?.problemName || savedExam?.problemName;
          if (pName) {
            const freshExam = findExamByProblemName(pName);
            if (freshExam) {
              setExamItem(freshExam.item);
              setTestFolder(freshExam.folder);
              setHasDrawn(true);
              loadSampleInput(freshExam.item, freshExam.folder);
              return;
            }
          }
        }
      } catch(e) {}

      setHasDrawn(false);
      setExamItem(null);
    };

    syncExamAssignment();
    return () => { isCancelled = true; };
  }, [className, studentName, structure]);

  const drawExam = async () => {
    if (!studentName) return alert("Vui lòng chọn tên học sinh!");
    setIsCheckingStudent(true);
    const check = await checkStudentSubmissionStatus(studentName, className);
    setIsCheckingStudent(false);
    if (check.blocked) return;

    // 1. Nếu trên Google Sheet (cột F) ĐÃ CÓ MÃ ĐỀ: Cố định mã đề đó cho học sinh!
    if (check.assignedExam) {
      const found = findExamByProblemName(check.assignedExam);
      if (found) {
        setExamItem(found.item);
        setTestFolder(found.folder);
        setHasDrawn(true);
        if (found.item.templateCode && found.item.templateCode.trim()) {
          setCode(found.item.templateCode);
        }
        loadSampleInput(found.item, found.folder);
        alert(`Hệ thống ghi nhận bạn đã được giao bài: "${found.item.problemName}" (Đã lưu cố định trên Google Sheet).\nKhông thể đổi đề bằng cách tải lại trang!`);
        return;
      }
    }

    // 2. Nếu cột F trên Google Sheet ĐANG TRỐNG (chưa bốc lần nào hoặc vừa được Giáo viên xóa ô MaDe để mở khóa):
    let all: {folder: string, item: ExamItem}[] = [];
    const requiredTopic = examConfig["Chủ đề"];
    
    Object.keys(structure).forEach(folder => {
      let isMatch = false;
      if (requiredTopic) {
         isMatch = folder.includes(requiredTopic);
      } else {
         isMatch = folder.startsWith('DE_');
      }
      
      if (isMatch && Array.isArray(structure[folder]["DE_THI"])) {
        structure[folder]["DE_THI"].forEach((item: ExamItem) => all.push({folder, item}));
      }
    });
    
    if (all.length === 0) return alert(`Không tìm thấy bài thi nào ${requiredTopic ? 'cho chủ đề ' + requiredTopic : ''}!`);
    const r = all[Math.floor(Math.random() * all.length)];
    // Xóa sạch bản nháp cũ của thí sinh này để đảm bảo vào thi với code mẫu nguyên bản
    try {
      localStorage.removeItem("draft_code_" + className + "_" + studentName);
    } catch(e) {}
    setExamItem(r.item); 
    setTestFolder(r.folder); 
    setHasDrawn(true);
    if (r.item.templateCode && r.item.templateCode.trim()) {
      setCode(r.item.templateCode);
    }
    loadSampleInput(r.item, r.folder);

    // Tự động đồng bộ mã đề vừa bốc lên cột F tab DanhSachHS trên Google Sheet của Giáo viên!
    fetch('/api/exam-assign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName,
        className,
        examName: r.item.problemName,
        rowIndex: check.rowIndex
      })
    }).catch(err => console.error("Lỗi đồng bộ mã đề lên Google Sheet:", err));

    // Lưu dự phòng vào localStorage
    try {
      localStorage.setItem(getAssignedExamKey(className, studentName), JSON.stringify({ item: r.item, folder: r.folder }));
    } catch(e) {}
  };

  const startExam = async () => {
    if (!studentName) return alert("Vui lòng chọn tên học sinh!");
    if (!examItem) return alert("Vui lòng bốc thăm đề thi trước!");
    // Nếu chưa từng bốc đề trong phiên thì mới kiểm tra trạng thái thí sinh
    if (!hasDrawn) {
      setIsCheckingStudent(true);
      const check = await checkStudentSubmissionStatus(studentName, className);
      setIsCheckingStudent(false);
      if (check.blocked) return;
    }

    if (examItem && examItem.templateCode && (!code || code === "# Viết code tại đây\n" || code.includes("# ĐỀ SỐ"))) {
      setCode(cleanTemplateCode(examItem.templateCode));
    }

    // ĐẢM BẢO QUYỀN LỢI THỜI GIAN THI CHO CA 2 THEO ĐÚNG TAB CAUHINH TRÊN GOOGLE SHEETS
    let durationMinutes = parseInt(examConfig?.["ThoiGianThi"]) || 45;
    try {
      const res = await fetch("/api/exam-config?t=" + Date.now());
      const latestCfg = await res.json();
      if (!latestCfg.error && latestCfg["ThoiGianThi"]) {
        durationMinutes = parseInt(latestCfg["ThoiGianThi"]) || 45;
        setExamConfig(latestCfg);
      }
    } catch(err) {
      console.warn("Dùng cấu hình thời gian hiện tại:", err);
    }

    const totalSeconds = durationMinutes * 60;
    const timerKey = "exam_end_time_" + className + "_" + studentName.trim().toLowerCase();
    
    // Dọn sạch mọi timestamp của học sinh ca trước trên máy tính này để đảm bảo không bị trừ giờ oan
    try {
      Object.keys(localStorage).forEach(k => {
        if (k.startsWith("exam_end_time_") && k !== timerKey) {
          localStorage.removeItem(k);
        }
      });
    } catch(e) {}

    const isRetestUnlocked = typeof window !== "undefined" && sessionStorage.getItem("exam_retest_unlocked") === studentName.trim().toLowerCase();

    let currentRemaining = totalSeconds;
    try {
      if (isRetestUnlocked) {
        // Thí sinh được Giáo viên mở khóa cho thi lại: CẤP MỚI TRỌN VẸN 100% THỜI GIAN THI!
        const newEndTime = Date.now() + totalSeconds * 1000;
        localStorage.setItem(timerKey, newEndTime.toString());
        sessionStorage.removeItem("exam_retest_unlocked");
        currentRemaining = totalSeconds;
      } else {
        const savedEndTime = localStorage.getItem(timerKey);
        if (savedEndTime) {
          const diff = Math.floor((parseInt(savedEndTime, 10) - Date.now()) / 1000);
          // Nếu chính thí sinh này đang làm dở mà bị F5/reload: giữ nguyên số giây còn lại
          if (diff > 5 && diff <= totalSeconds) {
            currentRemaining = diff;
          } else {
            // Nếu mốc cũ đã hết hoặc không hợp lệ: cấp mới thời gian thi
            const newEndTime = Date.now() + totalSeconds * 1000;
            localStorage.setItem(timerKey, newEndTime.toString());
            currentRemaining = totalSeconds;
          }
        } else {
          // Lần đầu vào thi: cấp mới thời gian thi
          const newEndTime = Date.now() + totalSeconds * 1000;
          localStorage.setItem(timerKey, newEndTime.toString());
          currentRemaining = totalSeconds;
        }
      }
    } catch(e) {
      currentRemaining = totalSeconds;
    }

    setTimeLeft(currentRemaining);
    isFinishedRef.current = false;
    isSubmittingRef.current = false;
    setIsFinished(false);
    setIsSubmitting(false);

    document.documentElement.requestFullscreen().then(() => setIsExamStarted(true)).catch(() => setIsExamStarted(true));
  };

  const initPyodide = async () => {
    if (pyodide) return pyodide;
    if (!(window as any).loadPyodide) return null;
    const py = await (window as any).loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/" });
    setPyodide(py); return py;
  };

  const runCode = async () => {
    if (!code.trim()) return;

    // 0. Kiểm tra nếu học sinh chưa điền điều kiện lặp (vẫn còn dấu ba chấm "..." trong chính câu lệnh while)
    const lines = code.split("\n");
    const hasEllipsisInWhile = lines.some(l => {
      const trimmed = l.trim();
      if (trimmed.startsWith("#")) return false; // Tuyệt đối bỏ qua dòng chú thích
      return trimmed.startsWith("while") && (trimmed.includes("...") || trimmed.includes("…"));
    });

    if (hasEllipsisInWhile) {
      setIsOutputError(true);
      setStdout(
        "⚠️ BẠN CHƯA ĐIỀN ĐIỀU KIỆN LẶP CHO VÒNG LẶP 'while':\n\n" +
        "👉 Hiện tại bạn vẫn đang để dấu ba chấm '...' ở dòng câu lệnh 'while ...:'.\n" +
        "👉 Hãy xóa dấu '...' và điền biểu thức điều kiện lặp thích hợp của đề bài trước khi bấm 'CHẠY CODE'!\n\n" +
        "💡 Lưu ý: Khi chưa điền điều kiện mà để dấu '...', máy tính sẽ coi điều kiện luôn Đúng và lặp vô tận khiến cạn kiệt dữ liệu."
      );
      return;
    }

    setIsLoading(true); setIsOutputError(false); setStdout("Đang nạp dữ liệu mẫu và chạy thử chương trình...");
    try {
      const py = await initPyodide();
      if (!py) throw new Error("Chưa tải được Python.");

      let currentStdin = stdin;
      let sampleInputData = "";

      // 1. Tự động lấy dữ liệu Test 01 của đề thi làm dữ liệu mẫu
      if (examItem && testFolder) {
        try {
          const sampleInpUrl = `/data/${testFolder}/Test_Case/${examItem.deFolderName}/Test01/${examItem.problemName}.INP`;
          const fetchedInp = await tryFetch(sampleInpUrl) || await tryFetch(sampleInpUrl.toLowerCase());
          if (fetchedInp && fetchedInp.trim()) {
            sampleInputData = fetchedInp.trim();
          }
        } catch(e) {}
      }

      // Nếu ô STDIN đang trống, tự động nạp Test 01 mẫu
      if (!currentStdin.trim() && sampleInputData) {
        currentStdin = sampleInputData;
        setStdin(currentStdin);
      }

      py.globals.set("custom_input_data", currentStdin);
      py.globals.set("sample_input_data", sampleInputData);
      py.globals.set("student_code", code);

      await py.runPythonAsync(`
import sys, io, traceback, json

custom_input = str(custom_input_data or "")
fallback_input = str(sample_input_data or "")

def execute_code(inp_text):
    sys.stdin = io.StringIO(inp_text)
    sys.stdout = io.StringIO()
    exec(student_code, {})
    return sys.stdout.getvalue()

output_body = ""
used_input = custom_input
is_fallback_used = False
is_err = False

try:
    output_body = execute_code(custom_input)
except EOFError:
    is_err = True
    if "..." in student_code or "…" in student_code:
        output_body = (
            "⚠️ BẠN CHƯA ĐIỀN ĐIỀU KIỆN LẶP (Dòng while vẫn còn dấu '...'):\\n\\n"
            "Trong Python, cú pháp 'while ...:' tương đương với 'while True:' khiến chương trình bị lặp vô tận và nuốt sạch dữ liệu.\\n"
            "👉 Hãy xóa dấu '...' và điền biểu thức điều kiện lặp đúng của đề bài!"
        )
    else:
        output_body = (
            "⚠️ VÒNG LẶP KHÔNG THỂ DỪNG LẠI (EOFError):\\n\\n"
            "Chương trình đã đọc hết tất cả các số trong 'Dữ liệu đầu vào' nhưng vòng lặp 'while' vẫn tiếp tục đòi nhập thêm.\\n"
            "👉 NGUYÊN NHÂN: Điều kiện lặp sau câu lệnh 'while' của bạn chưa chính xác (bị ngược hoặc luôn Đúng), khiến máy tính lặp vô tận không có điểm dừng!\\n"
            "👉 Hãy kiểm tra lại biểu thức điều kiện lặp của bạn."
        )
except SyntaxError as se:
    is_err = True
    msg = f"❌ LỖI CÚ PHÁP (SyntaxError): {se.msg} (dòng {se.lineno})"
    if "=" in student_code and "==" not in student_code:
        msg += "\\n👉 Lưu ý: So sánh bằng trong Python phải dùng hai dấu bằng '==' chứ không dùng một dấu '=' bạn nhé!"
    output_body = msg
except IndentationError as ie:
    is_err = True
    output_body = f"❌ LỖI THỤT ĐẦU DÒNG (IndentationError): {ie.msg} (dòng {ie.lineno})\\n👉 Bạn hãy kiểm tra lại khoảng cách thụt lề sau câu lệnh while."
except NameError as ne:
    is_err = True
    output_body = f"❌ LỖI TÊN BIẾN (NameError): {ne}\\n👉 Biến bạn dùng trong vòng lặp không trùng với biến đề bài đã cho ở Bước 1. Hãy kiểm tra lại!"
except Exception:
    is_err = True
    buf = io.StringIO()
    traceback.print_exc(file=buf)
    output_body = "--- CHƯƠNG TRÌNH BÁO LỖI ---\\n" + buf.getvalue()

formatted_res = ""
if not is_err:
    input_lines = [line.strip() for line in used_input.splitlines() if line.strip()]
    formatted_res = ">>> DỮ LIỆU ĐÃ NHẬP VÀO:\\n"
    if input_lines:
        for line in input_lines:
            formatted_res += f"  > {line}\\n"
    else:
        formatted_res += "  (Không có dữ liệu nhập)\\n"
    formatted_res += "----------------------------------------\\n"
    formatted_res += ">>> KẾT QUẢ CHƯƠNG TRÌNH XUẤT RA:\\n"
    formatted_res += (output_body.strip() if output_body.strip() else "<Chương trình không in ra kết quả nào>")
    if is_fallback_used:
        formatted_res += "\\n----------------------------------------\\n💡 Đã tự động dùng Test 01 của đề để chạy hoàn tất cho bạn."
else:
    formatted_res = output_body

py_run_result = json.dumps({"is_err": is_err, "output": formatted_res})
`);

      const jsonStr = await py.runPythonAsync("py_run_result");
      const parsed = JSON.parse(jsonStr);
      setIsOutputError(parsed.is_err);
      setStdout(parsed.output);
    } catch(e: any) { 
      setIsOutputError(true); 
      setStdout("LỖI HỆ THỐNG:\n" + e.toString()); 
    }
    finally { setIsLoading(false); }
  };

  const tryFetch = async (url: string) => {
    try { const r = await fetch(url); if (r.ok) return await r.text(); } catch(e: any) {}
    return null;
  };

  const getPyodideWithTimeout = async (timeoutMs = 8000) => {
    try {
      return await Promise.race([
        initPyodide(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs))
      ]);
    } catch(e) {
      return null;
    }
  };

  const submitCode = async (isAutoSubmit = false, autoReason = "") => {
    const curExam = examItem || examItemRef.current;
    if (!curExam) return;
    if (isFinishedRef.current && !isSubmitting) return;

    if (!isAutoSubmit) {
      const lines = code.split("\n");
      const hasEllipsisInWhile = lines.some(l => {
        const trimmed = l.trim();
        if (trimmed.startsWith("#")) return false; // Tuyệt đối bỏ qua dòng chú thích
        return trimmed.startsWith("while") && (trimmed.includes("...") || trimmed.includes("…"));
      });
      if (hasEllipsisInWhile) {
        if (!confirm("⚠️ CẢNH BÁO: Dòng lệnh 'while' của bạn VẪN CÒN DẤU BA CHẤM '...' (chưa điền điều kiện lặp)!\n\nNếu nộp bài lúc này, bài thi sẽ bị 0 điểm. Bạn có chắc chắn muốn nộp không?")) {
          return;
        }
      } else {
        if (!confirm("Bạn có chắc chắn muốn nộp bài? Hệ thống sẽ tự động chấm điểm và bạn KHÔNG THỂ sửa lại!")) return;
      }
    } else {
      setAutoSubmitNotice(autoReason || "Đã hết giờ làm bài! Hệ thống đang tự động thu bài và chấm điểm...");
    }

    setIsSubmitting(true);
    setIsFinished(true);
    isSubmittingRef.current = true;
    isFinishedRef.current = true;

    const { deFolderName, problemName } = curExam;
    // Chỉ tải dữ liệu vào (.INP). Đáp án (.OUT) nằm trên máy chủ: máy chủ tự so và tính điểm.
    const testCaseBase = "/data/" + testFolder + "/Test_Case/" + deFolderName;
    
    const testCases: { name: string, inp: string }[] = [];
    for (let i = 1; i <= 20; i++) {
      const pad = i.toString().padStart(2, "0");
      const base = testCaseBase + "/Test" + pad + "/" + problemName;
      const inp = await tryFetch(base + ".INP") ?? await tryFetch(base + ".inp");
      if (inp === null) break;
      testCases.push({ name: "Test" + pad, inp });
    }

    let finalScore = "Cho cham";
    let finalMax = "N/A";
    let finalMsg = "Vi pham: " + violationCount + " lan.";
    let gradeToken = "";
    let gradedTotal = testCases.length;

    if (testCases.length > 0) {
      const fingerprints: any[] = [];
      try {
        const py = await getPyodideWithTimeout(8000);
        if (py) {
          for (const t of testCases) {
            try {
              let smartInp = t.inp;
              if (!code.includes('split(') && !code.includes('split()') && !code.includes('sys.stdin.read')) {
                  smartInp = (t.inp || "").trim().replace(/[ \t]+/g, '\n');
              }
              py.globals.set("test_input_data", smartInp);
              py.globals.set("student_code", code);

              const runPromise = (async () => {
                await py.runPythonAsync("import sys, io\nsys.stdin = io.StringIO(test_input_data)\nsys.stdout = io.StringIO()");
                await py.runPythonAsync("try:\n    exec(student_code, {})\nexcept:\n    pass");
                return await py.runPythonAsync("sys.stdout.getvalue()");
              })();

              // Mỗi test case tối đa 3 giây tránh treo nếu code học sinh lặp vô tận
              const actual = await Promise.race([
                runPromise,
                new Promise<string>((_, reject) => setTimeout(() => reject(new Error("Timeout")), 3000))
              ]);
              fingerprints.push({ name: t.name, ...(await fingerprintOutput(actual)) });
            } catch(e: any) {}
          }
        }
      } catch(e: any) {}

      // Máy chủ so với đáp án và ký xác nhận điểm
      try {
        const gradeRes = await fetch('/api/grade', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'KTGK', folder: testFolder, deFolderName, problem: problemName, code, results: fingerprints })
        });
        const g = await gradeRes.json();
        if (gradeRes.ok && g.token) {
          finalScore = g.score;
          finalMax = String(g.maxScore);
          gradeToken = g.token;
          gradedTotal = g.total;
          finalMsg += " (Tu dong cham: " + g.passed + "/" + g.total + " Test dung -> " + g.score + "/3.0 diem)";
        } else {
          finalMsg += " (Loi may cham: " + (g.error || gradeRes.status) + ")";
        }
      } catch(e: any) {
        finalMsg += " (Loi ket noi may cham)";
      }
    } else {
      finalMsg += " (Cham thu cong. Output: " + stdout.substring(0, 100).replace(/\n/g, " ") + ")";
    }

    const fullSub = "--- MA NGUON ---\n" + code + "\n\n--- KET QUA CHAY TAY ---\n" + stdout;
    let success = false;
    let lastError = "Lỗi mạng hoặc Server";

    for (let retries = 2; retries > 0; retries--) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout cho nộp bài

        const res = await fetch('/api/sheets', {
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ 
            studentName, 
            mode: 'DE_THI', 
            week: className, 
            category: 'DE_THI', 
            problem: problemName, 
            score: finalScore, 
            maxScore: finalMax, 
            errorMsg: finalMsg, 
            code: fullSub,
            gradedCode: code,
            gradeToken
          })
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          success = true;
          break;
        } else {
          const errData = await res.json().catch(() => ({}));
          lastError = errData.error || ("Lỗi HTTP " + res.status);
        }
      } catch(e: any) {
        lastError = e.name === 'AbortError' ? "Kết nối quá hạn (Timeout)" : e.message;
      }
      await new Promise(r => setTimeout(r, 1500));
    }

    if (!success) {
      alert("LỖI LƯU ĐIỂM LÊN MÁY CHỦ: " + lastError + "\n\nVui lòng báo Giám thị/Giáo viên để ghi nhận mã nguồn!");
    } else {
      const successObj = {
        score: finalScore,
        maxScore: finalMax,
        problem: problemName,
        passed: testCases.length > 0 ? (finalScore + "/3.0") : "Đã nộp",
        totalTests: gradedTotal,
        submittedAt: new Date().toLocaleTimeString('vi-VN') + " - " + new Date().toLocaleDateString('vi-VN'),
        studentName,
        className
      };
      setSubmissionSuccessData(successObj);
      try {
        sessionStorage.setItem("exam_completed_submission", JSON.stringify(successObj));
        localStorage.removeItem("draft_code_" + className + "_" + studentName);
        localStorage.removeItem("exam_end_time_" + className + "_" + studentName.trim().toLowerCase());
      } catch(e) {}
    }
    setIsSubmitting(false);
  };

  const formatTime = (s: number) => Math.floor(s/60).toString().padStart(2,'0') + ':' + (s%60).toString().padStart(2,'0');

  // MÀN HÌNH KHÓA CỨNG GIAO DIỆN SAU KHI NỘP BÀI THÀNH CÔNG
  if (submissionSuccessData) {
    return (
      <div className="min-h-screen bg-exam-bg text-exam-ink font-sans flex items-center justify-center p-4 relative z-[999999] select-none">
        <div className="max-w-xl w-full bg-exam-surface border border-exam-rule rounded-card p-8 relative overflow-hidden text-center">
          <div aria-hidden="true" className="absolute top-0 left-0 w-full h-1.5 bg-ok" />

          <div className="w-16 h-16 bg-ok/20 text-ok rounded-full flex items-center justify-center mx-auto mb-5 border border-ok/40">
            <IconCheck className="w-8 h-8" />
          </div>

          <h1 className="text-2xl font-extrabold text-exam-ink mb-2 tracking-tight max-w-none">Đã nộp bài thành công</h1>
          <div className="text-exam-muted text-xs font-semibold mb-6 inline-flex items-center justify-center gap-1.5 bg-exam-bg py-1.5 px-3 rounded-control border border-exam-rule">
            <IconLock className="w-3.5 h-3.5 text-ok" />
            <span>Giao diện phòng thi đã được khóa cứng</span>
          </div>

          <div className="bg-exam-bg rounded-control p-5 border border-exam-rule mb-5 text-left space-y-3">
            <div className="flex justify-between items-center border-b border-exam-rule pb-2">
              <span className="text-exam-muted text-sm">Học sinh</span>
              <span className="font-bold text-exam-ink text-base">{submissionSuccessData.studentName || studentName}</span>
            </div>
            <div className="flex justify-between items-center border-b border-exam-rule pb-2">
              <span className="text-exam-muted text-sm">Lớp</span>
              <span className="font-bold text-exam-ink">{submissionSuccessData.className || className}</span>
            </div>
            <div className="flex justify-between items-center border-b border-exam-rule pb-2">
              <span className="text-exam-muted text-sm">Điểm thực hành</span>
              <span className="font-extrabold text-ok text-lg tabular-nums">
                {submissionSuccessData.score} / 3.0 điểm
              </span>
            </div>
            <div className="flex justify-between items-center border-b border-exam-rule pb-2">
              <span className="text-exam-muted text-sm">Kết quả làm bài</span>
              <span className="font-bold text-exam-ink tabular-nums">
                {submissionSuccessData.totalTests > 0
                  ? `${submissionSuccessData.passed}/${submissionSuccessData.totalTests} test đúng`
                  : (submissionSuccessData.passed || "Đã nộp bài")}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-exam-muted text-sm">Thời gian nộp</span>
              <span className="font-mono text-exam-muted text-sm tabular-nums">{submissionSuccessData.submittedAt}</span>
            </div>
          </div>

          <div className="p-4 bg-exam-bg border border-exam-rule rounded-control text-exam-muted text-sm leading-relaxed text-left">
            <div className="font-bold mb-1 flex items-center gap-1.5 text-exam-ink">
              <IconCheck className="w-4 h-4 text-ok" />
              <span>Hoàn thành bài thi</span>
            </div>
            Bài làm và kết quả của em đã được đồng bộ an toàn về máy chủ Google Sheets. Nếu là <strong className="text-exam-ink">thí sinh ca thi tiếp theo</strong>, hãy bấm nút bên dưới để bàn giao máy.
          </div>

          <div className="mt-6 pt-5 border-t border-exam-rule flex flex-col items-center gap-3">
            <button
              onClick={handleLogoutForNextStudent}
              className="w-full h-12 px-5 rounded-control bg-ok hover:opacity-90 text-accent-ink font-bold text-sm transition-opacity flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <IconArrowLeft className="w-4 h-4 rotate-180" />
              <span>Bàn giao máy cho thí sinh tiếp theo</span>
            </button>

            <button
              onClick={() => {
                setTeacherPassInput("");
                setTeacherUnlockError("");
                setShowTeacherUnlockModal(true);
              }}
              className="h-9 px-4 rounded-control bg-exam-surface2 hover:bg-exam-rule text-xs text-exam-muted hover:text-exam-ink font-semibold border border-exam-rule transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <IconLock className="w-3.5 h-3.5" />
              <span>Giám thị: Mở khóa quyền thi</span>
            </button>
          </div>
        </div>
        {renderTeacherUnlockModal()}
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-exam-bg text-exam-ink font-sans flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full mb-4 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-exam-muted hover:text-exam-ink transition-colors">
            <IconArrowLeft className="w-4 h-4" />
            <span>Quay lại NBK&apos;s VIP</span>
          </Link>
          <LogoNBK size={28} />
        </div>
        <div className="max-w-md w-full bg-exam-surface rounded-card p-8 border border-exam-rule relative overflow-hidden">
          <div aria-hidden="true" className="absolute top-0 left-0 w-full h-1 bg-danger" />
          <div className="w-14 h-14 bg-exam-bg rounded-control flex items-center justify-center mx-auto mb-5 border border-exam-rule text-exam-ink">
            <IconLock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-center mb-2 tracking-tight text-exam-ink max-w-none">Phòng thi bảo mật</h1>
          <p className="text-exam-muted text-sm text-center mb-6 leading-relaxed">
            Nhập mã phòng thi do giáo viên cung cấp để truy cập hệ thống thi khép kín.
          </p>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Nhập mã phòng thi…"
              aria-label="Mã phòng thi"
              value={roomCodeInput}
              onChange={e => setRoomCodeInput(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === "Enter" && handleAuth()}
              className="w-full h-14 bg-exam-bg border border-exam-rule rounded-control px-4 text-center text-xl font-extrabold text-exam-ink placeholder:text-exam-muted placeholder:font-normal"
            />

            {authError && (
              <div className="text-exam-danger text-sm font-bold text-center bg-danger/15 py-2 px-3 rounded-control border border-danger/30">
                {authError}
              </div>
            )}

            <button
              onClick={handleAuth}
              disabled={isCheckingCode}
              className="w-full h-12 bg-accent hover:bg-accent-hover disabled:opacity-50 text-accent-ink font-bold rounded-control transition-colors"
            >
              {isCheckingCode ? "Đang kiểm tra…" : "Xác nhận vào phòng"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isExamStarted) return (
    <div className="min-h-screen bg-exam-bg flex items-center justify-center p-4 relative z-[99999]">
      <Script src="https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js" />
      <div className="bg-paper-2 p-8 rounded-card max-w-md w-full border border-rule flex flex-col items-center">
        <div className="w-14 h-14 bg-danger-soft rounded-control flex items-center justify-center mb-5 text-danger border border-danger/25">
          <IconLock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-ink mb-2 max-w-none">Phòng thi khép kín</h1>
        <p className="text-ink-2 text-center text-sm mb-6 leading-relaxed">
          Mọi hành vi thoát toàn màn hình hoặc chuyển ứng dụng đều được ghi lại và trừ điểm.
        </p>
        <div className="w-full space-y-4">
          <div className="flex gap-3 w-full">
            <div className="w-1/3">
              <label className="block text-xs font-bold text-ink-2 mb-1.5">Chọn lớp</label>
              {isStudentLocked ? (
                <div className="w-full h-10 px-3 bg-accent-soft border border-accent/25 rounded-control font-bold text-accent text-sm flex items-center justify-between">
                  <span>{className}</span>
                </div>
              ) : (
                <select
                  className="w-full h-10 px-3 bg-paper border border-rule rounded-control text-ink text-sm font-bold cursor-pointer"
                  value={className}
                  onChange={(e) => {
                    const newClass = e.target.value;
                    setClassName(newClass);
                    setHasDrawn(false);
                    if (studentsData[newClass] && studentsData[newClass].length > 0) {
                      setStudentName(studentsData[newClass][0]);
                    } else {
                      setStudentName("");
                    }
                  }}
                >
                  {Object.keys(studentsData).sort().map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              )}
            </div>
            <div className="w-2/3">
              <label className="block text-xs font-bold text-ink-2 mb-1.5">Học sinh</label>
              {isStudentLocked ? (
                <div className="w-full h-10 px-3 bg-accent-soft border border-accent/25 rounded-control font-bold text-accent text-sm flex items-center justify-between">
                  <span className="truncate">{studentName}</span>
                  <IconLock className="w-4 h-4 shrink-0" />
                </div>
              ) : (
                <>
                  {className && studentsData[className] && studentsData[className].length > 0 ? (
                    <select
                      className="w-full h-10 px-3 bg-paper border border-rule rounded-control text-ink text-sm font-bold cursor-pointer"
                      value={studentName}
                      onChange={e => setStudentName(e.target.value)}
                    >
                      {studentsData[className].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="w-full h-10 px-3 bg-paper border border-rule rounded-control text-ink text-sm font-semibold"
                      value={studentName}
                      onChange={e => setStudentName(e.target.value)}
                      placeholder="Nhập tên…"
                    />
                  )}
                </>
              )}
            </div>
          </div>
          {!hasDrawn ? (
            <button
              onClick={drawExam}
              disabled={isCheckingStudent}
              className="w-full h-12 mt-2 bg-accent hover:bg-accent-hover disabled:opacity-50 text-accent-ink font-bold rounded-control transition-colors text-base flex justify-center items-center gap-2"
            >
              <IconSpark className="w-5 h-5" />
              <span>{isCheckingStudent ? "Đang kiểm tra bài thi…" : "Bốc thăm đề thi"}</span>
            </button>
          ) : (
            <div className="p-4 bg-ok-soft border border-ok/30 rounded-control mt-4 text-center">
              <div className="text-xs font-bold text-ok mb-1">Đề thi của bạn</div>
              <div className="text-2xl font-extrabold text-ink font-mono">{examItem?.problemName}</div>
              <div className="text-xs text-ink-2 mt-1">{examItem?.file}</div>
              <button
                onClick={startExam}
                disabled={isCheckingStudent}
                className="w-full h-12 mt-4 bg-danger hover:bg-danger-dark disabled:opacity-50 text-accent-ink font-bold rounded-control transition-colors text-base"
              >
                {isCheckingStudent ? "Đang kiểm tra bài thi…" : "Vào phòng thi"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  let viewerUrl = "";
  if (examItem) {
    if (examItem.file.toLowerCase().endsWith(".docx")) {
      viewerUrl = "https://view.officeapps.live.com/op/embed.aspx?src=" + encodeURIComponent(window.location.origin + "/data/" + testFolder + "/" + examItem.file) + "&wdZoom=100";
    } else {
      viewerUrl = "/data/" + testFolder + "/" + examItem.file + "#toolbar=0&navpanes=0&zoom=110";
    }
  }

  return (
    <div className="min-h-screen bg-exam-bg p-4 font-sans text-exam-ink select-none relative z-[99999]">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-4 h-[calc(100vh-2rem)]">
        <div className="bg-exam-surface rounded-card px-4 py-3 flex flex-wrap justify-between items-center gap-3 border border-exam-rule shrink-0">
          {autoSubmitNotice && (
            <div className="px-3.5 py-2 bg-warn-soft text-warn border border-warn/30 rounded-control font-bold text-sm flex items-center gap-2">
              <IconClock className="w-4 h-4 shrink-0" />
              <span>{autoSubmitNotice}</span>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-3.5 py-1.5 bg-exam-bg text-exam-ink font-bold text-sm rounded-control border border-exam-rule">
              {studentName}, {className}
            </div>
            <div className="px-3.5 py-1.5 bg-exam-surface2 text-exam-ink font-bold text-sm rounded-control border border-exam-rule">
              Bài: <span className="font-mono">{examItem?.problemName}</span>
            </div>
            {violationCount > 0 && (
              <div className="px-3.5 py-1.5 bg-danger/20 text-exam-danger font-bold text-sm rounded-control border border-danger/40 flex items-center gap-1.5">
                <IconAlert className="w-4 h-4" />
                <span>Vi phạm: {violationCount} lần</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end mr-2">
              <div className={"text-2xl font-mono font-extrabold tabular-nums " + (timeLeft < 300 ? "text-exam-danger" : "text-ok")}>
                {formatTime(timeLeft)}
              </div>
              <div className="text-xs text-exam-muted font-medium">Quy định: {examConfig?.["ThoiGianThi"] || 15} phút</div>
            </div>
            <button
              onClick={runCode}
              disabled={isLoading || isFinished}
              className="h-10 flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-accent-ink px-4 rounded-control text-sm font-bold transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <IconPlay className="w-4 h-4" />
              <span>{isLoading ? "Đang chạy…" : "Chạy code"}</span>
            </button>
            <button
              onClick={() => submitCode(false)}
              disabled={isSubmitting || isFinished}
              className="h-10 flex items-center gap-1.5 bg-danger hover:bg-danger-dark text-accent-ink px-5 rounded-control text-sm font-bold transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <span>{isSubmitting ? "Đang chấm…" : isFinished ? "Đã nộp bài" : "Nộp bài"}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-4 min-h-0">
          {/* 1. KHUNG CODE PYTHON */}
          <div className="h-[285px] shrink-0 bg-exam-surface rounded-card border border-exam-rule flex flex-col overflow-hidden">
            <div className="bg-exam-bg px-4 py-2 border-b border-exam-rule text-xs font-bold text-exam-muted shrink-0 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <IconTerminal className="w-4 h-4 text-exam-ink" />
                <span className="text-exam-ink font-bold">Trình soạn thảo Python (Pyodide)</span>
                <span className="text-xs bg-exam-surface2 text-exam-ink border border-exam-rule px-2.5 py-0.5 rounded-control font-medium">
                  Điền điều kiện lặp vào chỗ trống (…)
                </span>
              </div>
              {examItem?.templateCode && (
                <button
                  type="button"
                  onClick={() => setShowResetCodeModal(true)}
                  disabled={isFinished}
                  className="text-exam-ink hover:text-accent-ink text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 font-semibold px-2.5 py-1 rounded-control bg-exam-surface2 border border-exam-rule hover:bg-accent cursor-pointer whitespace-nowrap"
                  title="Khôi phục lại code mẫu điền khuyết của đề thi"
                >
                  <span>Khôi phục code mẫu</span>
                </button>
              )}
            </div>
            <Editor
              height="100%"
              defaultLanguage="python"
              theme="vs-dark"
              value={code}
              onChange={(val) => {
                const newCode = val || "";
                setCode(newCode);
                if (className && studentName) {
                  try { localStorage.setItem("draft_code_" + className + "_" + studentName, newCode); } catch (e) {}
                }
              }}
              options={{
                fontLigatures: false,
                minimap: { enabled: false },
                fontSize: 15,
                lineHeight: 24,
                wordWrap: "on",
                readOnly: isFinished,
                scrollBeyondLastLine: false,
                padding: { top: 8, bottom: 8 },
              }}
            />
          </div>

          {/* 2. HÀNG DƯỚI: Đề thi, STDIN và Console */}
          <div className="flex-1 flex gap-4 min-h-0">
            <div className="w-[38%] shrink-0 bg-exam-surface rounded-card border border-exam-rule flex flex-col overflow-hidden min-h-0">
              <div className="bg-exam-bg px-4 py-2 border-b border-exam-rule text-xs font-bold text-exam-muted flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <IconDocument className="w-4 h-4 text-exam-ink shrink-0" />
                  <span className="text-exam-ink font-bold truncate">Nội dung đề thi: {examItem?.problemName}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs text-exam-muted font-normal">Cỡ chữ:</span>
                  <button
                    type="button"
                    onClick={() => setExamFontSize(s => Math.max(14, s - 1))}
                    className="px-2 py-0.5 rounded bg-exam-surface2 hover:bg-exam-rule text-exam-ink text-xs font-bold border border-exam-rule transition-colors"
                    title="Thu nhỏ cỡ chữ đề thi"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() => setExamFontSize(s => Math.min(24, s + 1))}
                    className="px-2 py-0.5 rounded bg-accent hover:bg-accent-hover text-accent-ink text-xs font-bold transition-colors"
                    title="Phóng to cỡ chữ đề thi"
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="w-full flex-1 p-4 overflow-y-auto bg-exam-bg text-exam-ink flex flex-col gap-3 select-text">
                {examItem && EXAM_PREVIEW_DATA[examItem.problemName] ? (
                  <>
                    <div className="p-3 bg-exam-surface border border-exam-rule rounded-control">
                      <h2 className="font-extrabold text-exam-ink tracking-tight flex items-center gap-2 max-w-none" style={{ fontSize: `${examFontSize + 2}px` }}>
                        <IconDocument className="w-4 h-4 text-exam-muted shrink-0" />
                        <span>{EXAM_PREVIEW_DATA[examItem.problemName].title}</span>
                      </h2>
                    </div>

                    <div className="p-4 bg-exam-surface border border-exam-rule rounded-control">
                      <div className="text-exam-muted font-bold mb-2 text-sm">Yêu cầu đề bài:</div>
                      <p className="text-exam-ink font-medium leading-relaxed text-left" style={{ fontSize: `${examFontSize}px`, lineHeight: `${Math.round(examFontSize * 1.6)}px` }}>
                        {EXAM_PREVIEW_DATA[examItem.problemName].desc}
                      </p>
                    </div>

                    <div className="p-3.5 bg-exam-surface border border-exam-rule rounded-control">
                      <div className="text-ok font-bold mb-2 text-sm">Ví dụ Test Case mẫu:</div>
                      <div className="space-y-2.5" style={{ fontSize: `${examFontSize}px` }}>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-exam-muted font-semibold">Đầu vào (Input):</span>
                          <span className="bg-exam-bg px-2.5 py-1 rounded-control border border-exam-rule text-exam-ink font-mono font-bold">
                            {EXAM_PREVIEW_DATA[examItem.problemName].sampleIn}
                          </span>
                        </div>
                        <div className="text-exam-muted font-semibold">
                          <div className="mb-1">Kết quả in ra màn hình (Output gồm 2 dòng):</div>
                          <div className="bg-exam-bg p-2.5 rounded-control border border-exam-rule text-exam-ink font-mono text-sm leading-relaxed space-y-0.5">
                            <div>{EXAM_PREVIEW_DATA[examItem.problemName].outLine1}</div>
                            <div className="font-bold flex items-center gap-2">
                              <span>{EXAM_PREVIEW_DATA[examItem.problemName].outLine2}</span>
                              <span className="text-xs text-exam-muted font-sans font-normal">(giá trị biến hợp lệ)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <iframe src={viewerUrl} className="w-full h-full border-0 bg-paper-2 rounded-control" title="Nội dung đề thi" />
                )}
              </div>
            </div>

            <div className="w-[26%] shrink-0 bg-exam-surface rounded-card border border-exam-rule flex flex-col overflow-hidden min-h-0">
              <div className="bg-exam-bg px-3 py-2 border-b border-exam-rule text-xs font-bold text-exam-muted shrink-0 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-exam-ink">Dữ liệu đầu vào</span>
                  <span className="text-[11px] bg-exam-surface2 text-exam-muted border border-exam-rule px-1.5 py-0.5 rounded font-normal">Test 01</span>
                </div>
                {examItem && (
                  <button
                    type="button"
                    onClick={() => loadSampleInput()}
                    disabled={isFinished}
                    className="text-xs text-exam-ink hover:underline font-semibold cursor-pointer disabled:opacity-50"
                    title="Nạp lại bộ dữ liệu mẫu có sẵn của Test 01"
                  >
                    Nạp lại
                  </button>
                )}
              </div>
              <textarea
                className="w-full flex-1 p-3 bg-exam-bg text-exam-ink font-mono text-sm outline-none resize-none placeholder:text-exam-muted"
                spellCheck={false}
                placeholder="Dữ liệu mẫu Test 01 tự nạp…"
                value={stdin}
                onChange={e => setStdin(e.target.value)}
                disabled={isFinished}
              />
            </div>

            <div className="flex-1 min-w-0 bg-exam-surface rounded-card border border-exam-rule flex flex-col overflow-hidden min-h-0">
              <div className="bg-exam-bg px-3 py-2 border-b border-exam-rule text-xs font-bold text-exam-muted shrink-0 flex items-center justify-between">
                <span className="text-exam-ink">Màn hình chạy (Console)</span>
                <span className="text-xs text-exam-muted font-normal">IDLE / Thonny</span>
              </div>
              <textarea
                className={"w-full flex-1 p-3 font-mono text-xs outline-none resize-none bg-exam-bg " + (isOutputError ? "text-exam-danger" : "text-exam-ink")}
                spellCheck={false}
                readOnly
                placeholder="Bấm “Chạy code” để xem kết quả…"
                value={stdout}
              />
            </div>
          </div>
        </div>
      </div>

      {renderTeacherUnlockModal()}

      {showResetCodeModal && (
        <div className="fixed inset-0 z-50 bg-exam-bg/80 flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-label="Khôi phục code mẫu" className="bg-exam-surface border border-exam-rule rounded-card p-6 max-w-md w-full shadow-modal relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-control bg-warn-soft text-warn flex items-center justify-center shrink-0">
                <IconAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-exam-ink">Khôi phục code mẫu ban đầu?</h3>
                <p className="text-xs text-exam-muted">Đề thi: {examItem?.problemName}</p>
              </div>
            </div>

            <p className="text-sm text-exam-muted mb-6 bg-exam-bg p-3.5 rounded-control border border-exam-rule leading-relaxed">
              Toàn bộ code bạn đang viết sẽ được làm mới lại theo khung code mẫu điền khuyết ban đầu của đề thi. Bạn có muốn tiếp tục?
            </p>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetCodeModal(false)}
                className="h-10 px-4 rounded-control bg-exam-surface2 hover:bg-exam-rule text-exam-ink font-bold text-sm transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  if (examItem?.templateCode) {
                    setCode(examItem.templateCode);
                    try {
                      localStorage.removeItem("draft_code_" + className + "_" + studentName);
                    } catch (e) {}
                  }
                  setShowResetCodeModal(false);
                }}
                className="h-10 px-5 rounded-control bg-danger hover:bg-danger-dark text-accent-ink font-bold text-sm transition-colors cursor-pointer"
              >
                Đồng ý khôi phục
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
