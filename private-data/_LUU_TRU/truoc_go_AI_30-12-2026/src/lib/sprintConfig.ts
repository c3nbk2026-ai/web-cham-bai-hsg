/**
 * Cấu hình lộ trình ôn tập nước rút (Bản V8+):
 * - GĐ1 trọng tâm: 08 tuần (9, 11, 12, 13, 15, 16, 17, 18) — đã mở thêm Tuần 16 (bisect & 2 con trỏ đếm cặp).
 * - GĐ2 nước rút: 06 đề (19 – 24).
 * - Thi thử tổng duyệt 4 câu / 180 phút: Tuần 25 (Đề 01) và Tuần 26 (Đề 02), tự động mở khóa đúng ngày thi.
 * - Các tuần còn lại (1–8, 10, 14): đặt trong mục "Kho đề bổ trợ (Nhóm 1)" ở trang Luyện đề.
 */
export const SPRINT_LOCK_ENABLED = true;

export const SPRINT_ALLOWED_WEEKS = new Set<number>([9, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]);

/** Các đề bổ trợ Lộ trình V8 khuyên Nhóm 1 (Mũi nhọn) làm thêm sau khi xong trọng tâm. */
export const NHOM1_EXTRA_WEEKS = new Set<number>([5, 7, 14]);

/**
 * Khóa ngày mở 02 đề Thi thử tổng duyệt (4 câu · 180 phút) để không lộ đề trước buổi thi offline Themis.
 * Giáo viên muốn mở sớm ngay lập tức: đổi MOCK_EXAM_DATE_LOCK = false (hoặc chỉnh unlockDate).
 */
export const MOCK_EXAM_DATE_LOCK = true;

export interface MockExamConfig {
  weekNum: number;
  label: string;
  shortTitle: string;
  subtitle: string;
  unlockDate: string; // YYYY-MM-DD (giờ Việt Nam UTC+7)
  durationMin: number;
}

export const MOCK_EXAMS: Record<number, MockExamConfig> = {
  25: {
    weekNum: 25,
    label: 'Thi thử Đề 01',
    shortTitle: 'Đề thi thử tổng duyệt số 01 (4 câu · 180 phút)',
    subtitle: 'Bám sát chuẩn đề Tỉnh 2025–2026: Xâu cân bằng · Ma trận lớn 2×10⁶ · Đồng dư 10¹⁸ · Nhánh cận Sub 1',
    unlockDate: '2027-01-03',
    durationMin: 180,
  },
  26: {
    weekNum: 26,
    label: 'Thi thử Đề 02',
    shortTitle: 'Đề thi thử tổng duyệt số 02 (4 câu · 180 phút)',
    subtitle: 'Dự đoán xu hướng 2026–2027: Sàng 10⁶ · Chặt nhị phân Counter · Hai Deque đoạn K · Mô phỏng Câu 4 đồ thị',
    unlockDate: '2027-01-09',
    durationMin: 180,
  },
};

/**
 * Phân luồng mục tiêu Nhóm 1 (Mũi nhọn) & Nhóm 2 (Bảo toàn giải) cho các bài phân hóa cao.
 * Các bài không nằm trong bảng này mặc định cả 2 nhóm đều cần đạt 10/10.
 */
export const PROBLEM_TIER_NOTE: Record<string, { badge: string; tip: string }> = {
  RLECOMP: { badge: 'N2 miễn', tip: 'Nhóm 2 được miễn theo Lộ trình V8; Nhóm 1 làm để luyện xử lý xâu.' },
  DOANLON: { badge: 'N2 ≥50%', tip: 'Prefix Sum + Deque: Nhóm 1 cần 10/10; Nhóm 2 đạt Subtask 1 (≥50%) là chuyển tiếp.' },
  NHANGIONG: { badge: 'N2 ≥50%', tip: 'Chia để trị tổng lũy thừa 10¹⁸: Nhóm 1 cần 10/10; Nhóm 2 đạt Subtask 1 (≥50%) là chuyển tiếp.' },
  TONGLT: { badge: 'N2 ≥50%', tip: 'Chia để trị tổng lũy thừa 10¹⁸: Nhóm 1 cần 10/10; Nhóm 2 đạt Subtask 1 (≥50%) là chuyển tiếp.' },
  PHANCONG: { badge: 'N2 ≥50%', tip: 'Quay lui nhánh cận N ≤ 12: Nhóm 1 cần 10/10; Nhóm 2 dùng permutations ăn Subtask 1 (≥50%).' },
  THAMQUAN: { badge: 'N2 ≥50%', tip: 'Hành trình nhánh cận N ≤ 12: Nhóm 1 cần 10/10; Nhóm 2 dùng permutations ăn Subtask 1 (≥50%).' },
  GIAOHANG: { badge: 'N1/N2 ≥50%', tip: 'Câu 4 phân hóa (4đ): làm xong Câu 1–3 rồi dùng KM 6 lấy nhanh 2,0đ Subtask 1 (N ≤ 10).' },
  DUONGDI: { badge: 'Bỏ câu 4', tip: 'Mô phỏng câu 4 Đồ thị danh sách kề: dồn toàn lực khóa chắc 16/16đ Câu 1–2–3, không sa lầy.' },
};

export function weekNumberOf(weekName: string): number {
  return parseInt(String(weekName || '').replace(/[^0-9]/g, ''), 10) || 0;
}

export function isMockExamWeek(weekNameOrNum: string | number): boolean {
  const num = typeof weekNameOrNum === 'number' ? weekNameOrNum : weekNumberOf(weekNameOrNum);
  return Object.prototype.hasOwnProperty.call(MOCK_EXAMS, num);
}

/** Kiểm tra đề thi thử (TUAN 25, 26) đã đến ngày mở khóa theo giờ Việt Nam (UTC+7) chưa. */
export function isMockExamUnlocked(weekNameOrNum: string | number, now = new Date()): boolean {
  const num = typeof weekNameOrNum === 'number' ? weekNameOrNum : weekNumberOf(weekNameOrNum);
  const cfg = MOCK_EXAMS[num];
  if (!cfg) return true;
  if (!MOCK_EXAM_DATE_LOCK) return true;
  const vnNow = new Date(now.getTime() + 7 * 3600 * 1000);
  const todayUtc = Date.UTC(vnNow.getUTCFullYear(), vnNow.getUTCMonth(), vnNow.getUTCDate());
  const [y, m, d] = cfg.unlockDate.split('-').map(Number);
  const unlockUtc = Date.UTC(y, m - 1, d);
  return todayUtc >= unlockUtc;
}

export function isWeekAllowedInStrictMode(weekNameOrNum: string | number): boolean {
  const num = typeof weekNameOrNum === 'number' ? weekNameOrNum : weekNumberOf(weekNameOrNum);
  if (MOCK_EXAMS[num]) return isMockExamUnlocked(num);
  if (!SPRINT_LOCK_ENABLED) return true;
  return SPRINT_ALLOWED_WEEKS.has(num);
}

export function weekDisplayLabel(weekName: string): string {
  const num = weekNumberOf(weekName);
  if (MOCK_EXAMS[num]) return MOCK_EXAMS[num].label;
  return weekName;
}
