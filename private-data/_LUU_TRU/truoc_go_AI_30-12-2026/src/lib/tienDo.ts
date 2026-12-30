// Tiến độ cá nhân của học sinh, lưu ngay trên máy (localStorage), không gửi đi đâu.
// Khóa: "<loại bài>|<tuần>|<tên bài không có TEST_>" -> kết quả tốt nhất { d: số test đúng, t: tổng test }
const KHOA = 'nbk_tien_do';
export type KetQua = { d: number; t: number };

export function tenBai(p: string) { return String(p || '').replace(/^TEST_/i, '').toUpperCase(); }
function khoa(cat: string, week: string, p: string) { return `${cat}|${week}|${tenBai(p)}`; }

export function docTienDo(): Record<string, KetQua> {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(KHOA) || '{}') || {}; } catch { return {}; }
}

// Chỉ ghi khi kết quả mới tốt hơn kết quả cũ
export function ghiTienDo(cat: string, week: string, p: string, d: number, t: number) {
  if (!t) return;
  const all = docTienDo();
  const k = khoa(cat, week, p);
  const cu = all[k];
  if (!cu || d / t > cu.d / cu.t) {
    all[k] = { d, t };
    try { localStorage.setItem(KHOA, JSON.stringify(all)); } catch {}
  }
}

export function layKetQua(all: Record<string, KetQua>, cat: string, week: string, p: string): KetQua | undefined {
  return all[khoa(cat, week, p)];
}

// 'dat' = đúng hết test, 'dang' = đã nộp chưa đúng hết, 'chua' = chưa nộp
export function trangThai(kq?: KetQua): 'dat' | 'dang' | 'chua' {
  if (!kq) return 'chua';
  return kq.d >= kq.t ? 'dat' : 'dang';
}
