"use client";
// Ô tìm nhanh (Ctrl+K): gõ tên bài/đề để mở thẳng trang Chấm code đúng bài đó
import { useEffect, useMemo, useRef, useState } from 'react';
import { isWeekAllowedInStrictMode, isMockExamWeek, isMockExamUnlocked, MOCK_EXAMS, weekNumberOf } from '@/lib/sprintConfig';
import { IconSearch } from './Icons';

type Muc = { ten: string; phu: string; url: string; mode?: string; loai: 'trang' | 'bai' };

// Bỏ dấu tiếng Việt để gõ "hang cay" vẫn ra "HANGCAY"
const boDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

const TRANG: Muc[] = [
  { ten: 'Tự học', phu: 'Tài liệu, gợi ý, sổ tay', url: '/tu-hoc', loai: 'trang' },
  { ten: 'Lộ trình Cơ bản', phu: 'Lớp 10, 24 buổi', url: '/lo-trinh', mode: 'DAI_TRA', loai: 'trang' },
  { ten: 'Lộ trình Nâng cao', phu: 'Lớp 11, 24 buổi', url: '/lo-trinh', mode: 'DOI_TUYEN', loai: 'trang' },
  { ten: 'Luyện đề', phu: 'Đội tuyển HSG, thư viện đề theo tuần', url: '/luyen-de', mode: 'LUYEN_DE', loai: 'trang' },
  { ten: 'Phòng thi bảo mật', phu: 'Thi kiểm tra có mã phòng', url: '/thi', loai: 'trang' },
];

export default function TimNhanh() {
  const [mo, setMo] = useState(false);
  const [q, setQ] = useState('');
  const [chon, setChon] = useState(0);
  const [ds, setDs] = useState<Muc[]>(TRANG);
  const daTai = useRef(false);
  const oNhap = useRef<HTMLInputElement>(null);

  // Phím tắt Ctrl+K / Cmd+K mở, Esc đóng; nút "Tìm bài" trên thanh điều hướng phát sự kiện moTimNhanh
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setMo(v => !v); }
      else if (e.key === 'Escape') setMo(false);
    };
    const moRa = () => setMo(true);
    window.addEventListener('keydown', phim);
    window.addEventListener('moTimNhanh', moRa);
    return () => { window.removeEventListener('keydown', phim); window.removeEventListener('moTimNhanh', moRa); };
  }, []);

  useEffect(() => {
    if (!mo) return;
    setQ(''); setChon(0);
    setTimeout(() => oNhap.current?.focus(), 0);
    if (daTai.current) return;
    daTai.current = true;
    fetch('/api/tests', { cache: 'no-store' }).then(r => r.json()).then((t: any) => {
      const bai: Muc[] = [];
      const tuan = Object.keys(t || {}).filter(w => w.startsWith('TUAN')).sort((a, b) => weekNumberOf(a) - weekNumberOf(b));
      const them = (cat: string, mode: string, phu: (n: number) => string, khoaTuan: boolean) => {
        tuan.forEach(w => {
          const n = weekNumberOf(w);
          if (isMockExamWeek(n) && !isMockExamUnlocked(n)) return;
          if (khoaTuan && !isWeekAllowedInStrictMode(n)) return;
          const nhan = t[w]?.[cat + '_NHAN'] || {};
          (Array.isArray(t[w]?.[cat]) ? t[w][cat] : []).forEach((p: any) => {
            if (typeof p !== 'string') return;
            const ten = p.replace(/^TEST_/i, '');
            bai.push({
              ten: nhan[p] ? `${ten}: ${nhan[p]}` : ten,
              phu: phu(n),
              mode,
              loai: 'bai',
              url: `/?week=${encodeURIComponent(w)}&cat=${cat}&bai=${encodeURIComponent(p)}`,
            });
          });
        });
      };
      them('DE_THI', 'LUYEN_DE', n => MOCK_EXAMS[n] ? `${MOCK_EXAMS[n].label} (4 câu, 180 phút)` : isWeekAllowedInStrictMode(n) ? `Luyện đề, Đề số ${n}` : `Kho đề bổ trợ (Nhóm 1), Đề số ${n}`, false);
      them('NANG_CAO', 'DOI_TUYEN', n => `Nâng cao lớp 11, buổi ${n}`, false);
      them('CO_BAN', 'DAI_TRA', n => `Cơ bản lớp 10, buổi ${n}`, false);
      them('TL_TU_HOC', 'LUYEN_DE', n => `Tự học đội tuyển, tuần ${n}`, true);
      setDs([...TRANG, ...bai]);
    }).catch(() => { daTai.current = false; });
  }, [mo]);

  const kq = useMemo(() => {
    const tu = boDau(q.trim()).split(/\s+/).filter(Boolean);
    if (!tu.length) return ds.slice(0, 8);
    return ds.filter(m => {
      const s = boDau(m.ten + ' ' + m.phu).replace(/\s+/g, ' ');
      const s2 = s.replace(/\s/g, '');
      return tu.every(x => s.includes(x) || s2.includes(x));
    }).slice(0, 30);
  }, [q, ds]);

  const di = (m?: Muc) => {
    if (!m) return;
    if (m.mode) { try { localStorage.setItem('app_mode', m.mode); } catch {} }
    window.location.href = m.url;
  };

  if (!mo) return null;
  return (
    <div className="fixed inset-0 z-[400] bg-exam-bg/55 flex items-start justify-center pt-[12vh] px-4" onClick={() => setMo(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tìm nhanh bài hoặc đề"
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl bg-paper-2 rounded-card shadow-modal overflow-hidden mo-hop"
      >
        <div className="flex items-center gap-3 px-4 border-b border-rule">
          <IconSearch className="w-5 h-5 text-ink-muted shrink-0" />
          <input
            ref={oNhap}
            value={q}
            onChange={e => { setQ(e.target.value); setChon(0); }}
            onKeyDown={e => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setChon(c => Math.min(c + 1, kq.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setChon(c => Math.max(c - 1, 0)); }
              else if (e.key === 'Enter') { e.preventDefault(); di(kq[chon]); }
            }}
            placeholder="Gõ tên bài hoặc đề, ví dụ: hangcay, de 20, buoi 5"
            aria-label="Tên bài hoặc đề"
            className="flex-1 py-3.5 text-sm outline-none bg-transparent text-ink placeholder:text-ink-muted"
          />
          <kbd className="phim">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto py-1.5" role="listbox">
          {kq.length === 0 && (
            <li className="px-4 py-6 text-sm text-ink-muted text-center">
              Không có bài nào khớp. Thử gõ tên bài viết liền, ví dụ “caitui”.
            </li>
          )}
          {kq.map((m, i) => (
            <li key={m.url + m.ten + i} role="option" aria-selected={i === chon}>
              <button
                onMouseEnter={() => setChon(i)}
                onClick={() => di(m)}
                className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors ${i === chon ? 'bg-accent-soft' : ''}`}
              >
                <span
                  aria-hidden="true"
                  className={`w-1 h-6 rounded-full shrink-0 ${
                    m.mode === 'LUYEN_DE' ? 'bg-luyende' : m.mode === 'DOI_TUYEN' ? 'bg-nangcao' : m.mode === 'DAI_TRA' ? 'bg-coban' : 'bg-rule-2'
                  }`}
                />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm font-bold ${m.loai === 'bai' ? 'font-mono text-accent' : 'text-ink'}`}>{m.ten}</span>
                  <span className="block text-xs text-ink-muted">{m.phu}</span>
                </span>
                {i === chon && <kbd className="phim">Enter</kbd>}
              </button>
            </li>
          ))}
        </ul>
        <div className="px-4 py-2 border-t border-rule bg-paper text-xs text-ink-muted flex flex-wrap gap-4">
          <span><kbd className="phim">↑</kbd> <kbd className="phim">↓</kbd> chọn</span>
          <span><kbd className="phim">Enter</kbd> mở</span>
          <span><kbd className="phim">Ctrl</kbd> <kbd className="phim">K</kbd> mở/đóng</span>
        </div>
      </div>
    </div>
  );
}
