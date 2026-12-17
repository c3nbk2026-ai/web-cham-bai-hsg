// Các mốc thi của đội tuyển (giờ Việt Nam). Sửa ở đây khi lịch thay đổi.
export const MOC_THI: { ten: string; ngay: string; chinhThuc?: boolean }[] = [
  { ten: 'Thi thử Đề 01', ngay: '2027-01-03' },
  { ten: 'Thi thử Đề 02', ngay: '2027-01-09' },
  { ten: 'Thi HSG cấp Tỉnh', ngay: '2027-01-14', chinhThuc: true },
];

// Số ngày còn lại tính theo lịch (0 = hôm nay), theo giờ Việt Nam
export function soNgayCon(ngay: string, bayGio = new Date()): number {
  const homNay = new Date(bayGio.getTime() + 7 * 3600 * 1000);   // dời sang UTC+7
  const a = Date.UTC(homNay.getUTCFullYear(), homNay.getUTCMonth(), homNay.getUTCDate());
  const [y, m, d] = ngay.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - a) / 86400000);
}

export function dinhDangNgay(ngay: string): string {
  const [, m, d] = ngay.split('-');
  return `${d}/${m}`;
}
