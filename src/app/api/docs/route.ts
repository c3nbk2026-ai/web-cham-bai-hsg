import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

function formatDisplayName(fileName: string, week: string): string {
    const clean = fileName
        .replace(/^hs-hsg[-_ ]?/i, '')
        .replace(/^hs-hs[-_ ]?/i, '')
        .replace(/\.pdf$/i, '')
        .trim();

    // Tài liệu gợi ý 3 bậc và sổ tay tự ôn (bổ sung 16/12/2026)
    const matchGoiY = clean.match(/^goi[-_ ]?y[-_ ]?tu[-_ ]?giai[-_ ]?de[-_ ]?tuan[-_ ]?(\d+)/i);
    if (matchGoiY) {
        return `Gợi ý tự giải Đề số ${matchGoiY[1]} (3 bậc)`;
    }
    if (/^de[-_ ]?kiem[-_ ]?tra[-_ ]?giua[-_ ]?chang/i.test(clean)) {
        return 'Đề kiểm tra giữa chặng (sau buổi 9)';
    }
    if (/^so[-_ ]?tay[-_ ]?tu[-_ ]?on[-_ ]?thi/i.test(clean)) {
        return 'Sổ tay tự ôn thi HSG (đọc trước)';
    }

    const match = clean.match(/^(?:huong[-_ ]?dan[-_ ]?tu[-_ ]?hoc|hướng[-_ ]?dẫn[-_ ]?tự[-_ ]?học)[-_ ]?tuan[-_ ]?(\d+)/i);
    if (match) {
        return `Hướng dẫn tự học tuần ${match[1]}`;
    }

    const matchTuan = clean.match(/^(?:tuan|tuần)[-_ ]?(\d+)/i);
    if (matchTuan) {
        return `Hướng dẫn tự học tuần ${matchTuan[1]}`;
    }

    if (/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(clean)) {
        return clean.replace(/_/g, ' ');
    }

    const weekNum = week.replace(/[^0-9]/g, '');
    if (weekNum) {
        return `Hướng dẫn tự học tuần ${weekNum}`;
    }

    return clean.replace(/[-_]/g, ' ');
}

// Lớp Cơ bản (lớp 10): 24 buổi chia 3 giai đoạn
function giaiDoanCoBan(n: number): number {
    return n <= 8 ? 1 : n <= 16 ? 2 : 3;
}
function formatCoBan(fileName: string, week: string): string | null {
    // Nhóm giai đoạn đã hiện ở tiêu đề khu, nên tên từng tài liệu chỉ ghi buổi
    const lower = fileName.toLowerCase();
    if (lower.includes('so-tay-lo-trinh')) return 'Sổ tay lộ trình tự học (đọc trước)';
    const kt = lower.match(/de-kiem-tra-gd(\d)/);
    if (kt) return lower.includes('goi-y') ? `Gợi ý 3 bậc – Đề kiểm tra Giai đoạn ${kt[1]}` : `Đề kiểm tra Giai đoạn ${kt[1]} (sau buổi ${kt[1] === '1' ? 8 : 16})`;
    const n = parseInt(week.replace(/[^0-9]/g, ''), 10) || 0;
    if (lower.includes('goi-y-tu-giai')) return `Gợi ý 3 bậc – Đề luyện số ${n - 20} (buổi ${n})`;
    if (lower.includes('huong-dan-tu-hoc')) return `Buổi ${n}` + (n >= 21 ? ` – Đề luyện số ${n - 20}` : '');
    return null;
}

// Gói Nâng cao lớp 11: 24 buổi, 3 giai đoạn (1–8, 9–16, 17–24)
function formatNangCao(fileName: string, week: string): string | null {
    const lower = fileName.toLowerCase();
    if (lower.includes('so-tay')) return 'Sổ tay lộ trình tự học (đọc trước)';
    const kt = lower.match(/de-kiem-tra-gd(\d)/);
    if (kt) return lower.includes('goi-y') ? `Gợi ý 3 bậc – Đề kiểm tra Giai đoạn ${kt[1]}` : `Đề kiểm tra Giai đoạn ${kt[1]} (sau buổi ${kt[1] === '1' ? 8 : 16})`;
    const n = parseInt(week.replace(/[^0-9]/g, ''), 10) || 0;
    if (lower.includes('goi-y')) return `Gợi ý 3 bậc – Đề luyện số ${n - 20} (buổi ${n})`;
    if (lower.includes('huong-dan')) return `Buổi ${n}` + (n >= 21 ? ` – Đề luyện số ${n - 20}` : '');
    return null;
}

export async function GET() {
    const dataDir = path.join(process.cwd(), 'public', 'data');
    const docsTree: any = {};
    
    try {
        if (!fs.existsSync(dataDir)) return NextResponse.json({});
        
        const weeks = fs.readdirSync(dataDir).filter(f => f.startsWith('TUAN'))
            .sort((a, b) => (parseInt(a.replace(/[^0-9]/g, '')) || 0) - (parseInt(b.replace(/[^0-9]/g, '')) || 0));
        for (const week of weeks) {
            docsTree[week] = [];
            
            const possibleDirs = ['TL_TU_HOC', 'TAI_LIEU'];
            let actualPath = '';
            let foundDir = '';
            
            for (const pDir of possibleDirs) {
                const testPath = path.join(dataDir, week, pDir);
                if (fs.existsSync(testPath)) {
                    actualPath = testPath;
                    foundDir = pDir;
                    break;
                }
            }
            
            if (actualPath) {
                const files = fs.readdirSync(actualPath).filter(f => f.endsWith('.pdf'));
                for (const file of files) {
                    let mode = 'ALL';
                    const lower = file.toLowerCase();
                    if (lower.startsWith('hs-nc-')) {
                        mode = 'DOI_TUYEN';   // tài liệu gói Nâng cao lớp 11
                    } else if (lower.startsWith('hs-hsg')) {
                        mode = 'DOI_TUYEN';
                    } else if (lower.startsWith('hs-hs')) {
                        mode = 'DAI_TRA';
                    }
                    const displayName = (lower.startsWith('hs-nc-') && formatNangCao(file, week))
                        || (mode === 'DAI_TRA' && formatCoBan(file, week)) || formatDisplayName(file, week);
                    docsTree[week].push({ name: file, displayName, url: `/data/${week}/${foundDir}/${file}`, mode });
                }
            }
        }
        return NextResponse.json(docsTree);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
