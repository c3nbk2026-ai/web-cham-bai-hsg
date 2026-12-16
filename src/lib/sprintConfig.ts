/**
 * Cấu hình lộ trình ôn tập nước rút (Bản V8):
 * Chỉ mở 07 tuần trọng tâm (9, 11, 12, 13, 15, 17, 18) + 06 đề giai đoạn 2 (19 – 24) cho chế độ Đội tuyển & Luyện Đề.
 * Học sinh Lớp Cơ bản (DAI_TRA) vẫn xem và chấm đủ 18 tuần bình thường.
 */
export const SPRINT_LOCK_ENABLED = true;

export const SPRINT_ALLOWED_WEEKS = new Set<number>([9, 11, 12, 13, 15, 17, 18, 19, 20, 21, 22, 23, 24]);

export function weekNumberOf(weekName: string): number {
  return parseInt(String(weekName || '').replace(/[^0-9]/g, ''), 10) || 0;
}

export function isWeekAllowedInStrictMode(weekNameOrNum: string | number): boolean {
  if (!SPRINT_LOCK_ENABLED) return true;
  const num = typeof weekNameOrNum === 'number' ? weekNameOrNum : weekNumberOf(weekNameOrNum);
  return SPRINT_ALLOWED_WEEKS.has(num);
}
