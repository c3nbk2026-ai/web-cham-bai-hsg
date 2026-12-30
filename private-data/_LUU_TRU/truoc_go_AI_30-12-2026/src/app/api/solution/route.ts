import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { verifyGrade } from '@/lib/server/gradeToken';

export const dynamic = 'force-dynamic';

/**
 * LỜI GIẢI TỐI ƯU – CHỈ MỞ KHI HỌC SINH ĐẠT 10/10
 * Lời giải nằm trong private-data/<TUAN n>/DE_THI/LOI_GIAI/LOI_GIAI_TOI_UU/<BAI>.json (trình duyệt không tải trực tiếp được).
 * Học sinh phải gửi kèm "chữ ký điểm" do /api/grade cấp, chứng minh đã đúng TẤT CẢ test của đúng bài đó.
 */
const PRIVATE_DATA_DIR = path.join(process.cwd(), 'private-data');

function fileLoiGiai(week: unknown, problem: unknown): { file: string; bai: string } | null {
    if (typeof week !== 'string' || !/^TUAN \d{1,2}$/.test(week)) return null;
    if (typeof problem !== 'string' || !/^(TEST_)?[A-Z0-9]{2,20}$/i.test(problem)) return null;
    const bai = problem.replace(/^TEST_/i, '').toUpperCase();
    return { file: path.join(PRIVATE_DATA_DIR, week, 'DE_THI', 'LOI_GIAI', 'LOI_GIAI_TOI_UU', bai + '.json'), bai };
}

// GET: chỉ cho biết bài có lời giải hay không (không trả nội dung)
export async function GET(req: Request) {
    const q = new URL(req.url).searchParams;
    const f = fileLoiGiai(q.get('week'), q.get('problem'));
    return NextResponse.json({ coLoiGiai: !!f && fs.existsSync(f.file) });
}

// POST { week, problem, token }: trả lời giải nếu chữ ký điểm hợp lệ và đạt toàn bộ test
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const f = fileLoiGiai(body?.week, body?.problem);
        if (!f || !fs.existsSync(f.file)) {
            return NextResponse.json({ error: 'Bài này chưa có lời giải' }, { status: 404 });
        }
        const g = verifyGrade(body?.token);
        const dungBai = !!g && g.k === 'HSG' && String(g.p || '').replace(/^TEST_/i, '').toUpperCase() === f.bai;
        if (!g || !dungBai || !(g.t > 0) || g.pa !== g.t) {
            return NextResponse.json({ error: 'Em cần đạt 10/10 (đúng tất cả test) bài này để mở lời giải.' }, { status: 403 });
        }
        return NextResponse.json(JSON.parse(fs.readFileSync(f.file, 'utf8')));
    } catch {
        return NextResponse.json({ error: 'Không đọc được lời giải' }, { status: 500 });
    }
}
