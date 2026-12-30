import { NextResponse } from 'next/server';
// Chỉ nạp phần Google Sheets (gói googleapis đầy đủ ~200 MB làm phình hàm trên Vercel)
import { sheets as sheetsApi, auth as googleAuth } from 'googleapis/build/src/apis/sheets';
import path from 'path';
import { verifyGrade, sha256Node } from '@/lib/server/gradeToken';
import { readSession } from '@/lib/server/session';

/** Ô bắt đầu bằng = + - @ sẽ bị Google Sheets hiểu là công thức: thêm dấu ' để ghi nguyên văn. */
function safeCell(v: any) {
    if (typeof v !== 'string') return v;
    return /^[=+\-@]/.test(v) ? "'" + v : v;
}

import { SCORE_SPREADSHEET_ID } from '@/lib/server/google';
// Cho phép hàm chạy tối đa 60 giây (ghi Sheet)
export const maxDuration = 60;

export async function POST(req: Request) {
    try {
        let body: any;
        const contentType = req.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
            body = await req.json();
        } else {
            const rawText = await req.text();
            try { body = JSON.parse(rawText); } catch(e) { body = {}; }
        }
        let { mode, week, category, problem, maxScore, errorMsg, code } = body;
        code = typeof code === 'string' ? code.slice(0, 100_000) : '';

        // ĐIỂM CHỈ ĐƯỢC TIN KHI CÓ "CHỮ KÝ ĐIỂM" HỢP LỆ DO /api/grade CẤP.
        // Điểm (score/maxScore) do trình duyệt tự gửi lên bị bỏ qua.
        const grade = verifyGrade(body.gradeToken);
        const gradedCode = typeof body.gradedCode === 'string' ? body.gradedCode : code;
        const gradeValid = !!grade
            && grade.ch === sha256Node(gradedCode)
            && code.includes(gradedCode)
            && String(grade.p).toUpperCase() === String(problem || '').toUpperCase();

        // Phòng thi KTGK (/thi) đã ngừng dùng từ 30/12/2026: không nhận điểm loại này nữa.
        if (grade && grade.k !== 'HSG') {
            return NextResponse.json({ error: "Phòng thi thực hành trên web này đã ngừng dùng." }, { status: 410 });
        }

        // Tên học sinh lấy từ phiên đăng nhập bằng mã PIN, không tin tên do trình duyệt gửi.
        const studentName = readSession(req);
        if (!studentName) {
            return NextResponse.json({ error: "Em cần đăng nhập bằng mã PIN trước khi nộp bài." }, { status: 401 });
        }

        // Điểm ghi vào bảng tính là điểm máy chấm theo test, không có AI cộng thêm.
        const numScore = gradeValid ? (parseFloat(grade!.s) || 0) : 0;
        const numMaxScore = gradeValid ? grade!.m : (parseFloat(maxScore) || 10);
        if (!gradeValid) {
            errorMsg = (errorMsg || "") + " [Chưa có kết quả chấm tự động hợp lệ: điểm tự động = 0, chờ GV xem lại]";
        }

        let auth;
        if (process.env.GOOGLE_CREDENTIALS) {
            auth = new googleAuth.GoogleAuth({
                credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
                scopes: ['https://www.googleapis.com/auth/spreadsheets'],
            });
        } else {
            auth = new googleAuth.GoogleAuth({
                keyFile: path.join(process.cwd(), 'credentials.json'),
                scopes: ['https://www.googleapis.com/auth/spreadsheets'],
            });
        }

        const sheets = sheetsApi({ version: 'v4', auth });
        
        const timestamp = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
        const loaiBai = category === "TL_TU_HOC" ? "Tự học" : category === "CO_BAN" ? "Tự học Cơ bản" : category === "NANG_CAO" ? "Tự học lớp 11" : "Đề thi";
        const soTestSai = gradeValid ? Math.max(0, grade!.t - grade!.pa) : Math.max(0, numMaxScore - numScore);
        
        // Bảng điểm lưu thang 10
        let diem = numScore.toFixed(1);
        if (numMaxScore > 3.0) {
            diem = ((numScore / numMaxScore) * 10).toFixed(1);
        }

        const targetSpreadsheetId = SCORE_SPREADSHEET_ID;
        let targetRange = 'BangDiem_DaiTra!A:K';
        
        if (mode === 'DOI_TUYEN') {
            targetRange = 'BangDiem_DoiTuyen!A:K';
        }


        try {
            await sheets.spreadsheets.values.append({
                spreadsheetId: targetSpreadsheetId,
                range: targetRange,
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values: [[
                        timestamp,
                        studentName,
                        week,
                        loaiBai,
                        problem,
                        numMaxScore,
                        numScore,
                        soTestSai,
                        errorMsg || "",
                        diem,
                        code
                    ].map(safeCell)],
                },
            });
        } catch (appendErr: any) {
            console.warn("Append to targetRange failed, trying fallback...", appendErr.message);
            const fallbackRange = 'Sheet1!A:K';
            await sheets.spreadsheets.values.append({
                spreadsheetId: targetSpreadsheetId,
                range: fallbackRange,
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values: [[
                        timestamp,
                        studentName,
                        week,
                        loaiBai,
                        problem,
                        numMaxScore,
                        numScore,
                        soTestSai,
                        errorMsg || "",
                        diem,
                        code
                    ].map(safeCell)],
                },
            });
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Lỗi:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
