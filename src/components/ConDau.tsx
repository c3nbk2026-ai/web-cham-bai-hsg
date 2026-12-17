// Logo NBK's VIP và dấu son "Đạt" đóng lên buổi học / đề đã hoàn thành
// Logo NBK's VIP: dấu nhắc lệnh ">_" với con trỏ màu son
export function LogoNBK({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="NBK's VIP" className="shrink-0">
      <rect width="40" height="40" rx="10" fill="#1A1332" />
      <path d="M11 14l7 6-7 6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect className="con-tro" x="21" y="25" width="9" height="3" rx="1.5" fill="#C0272D" />
    </svg>
  );
}

export function DauDat({ nho = false, chu = 'Đạt' }: { nho?: boolean; chu?: string }) {
  const s = nho ? 44 : 64;
  return (
    <svg width={s} height={s} viewBox="0 0 64 64" aria-label={chu} role="img" className="dau-dat pointer-events-none">
      <g transform="rotate(-14 32 32)" fill="none" stroke="#C0272D">
        <circle cx="32" cy="32" r="29" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="24.5" strokeWidth="1" />
      </g>
      <text x="32" y="38" textAnchor="middle" transform="rotate(-14 32 32)" fontFamily="'Be Vietnam Pro', system-ui, sans-serif"
        fontWeight="900" fontSize="17" fill="#C0272D">{chu}</text>
    </svg>
  );
}
