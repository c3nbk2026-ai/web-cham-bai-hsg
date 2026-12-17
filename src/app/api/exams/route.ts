import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { MOCK_EXAMS, isMockExamUnlocked } from '@/lib/sprintConfig';

export const dynamic = 'force-dynamic';

export async function GET() {
    const dataDir = path.join(process.cwd(), 'public', 'data');
    const exams: any[] = [];

    try {
        if (!fs.existsSync(dataDir)) return NextResponse.json([]);

        const weekFolders = fs.readdirSync(dataDir)
            .filter(f => f.startsWith('TUAN '))
            .sort((a, b) => {
                const numA = parseInt(a.replace(/[^0-9]/g, '')) || 0;
                const numB = parseInt(b.replace(/[^0-9]/g, '')) || 0;
                return numA - numB;
            });

        for (const week of weekFolders) {
            const deThiDir = path.join(dataDir, week, 'DE_THI');
            if (!fs.existsSync(deThiDir)) continue;

            const files = fs.readdirSync(deThiDir);
            const docxFile = files.find(f => f.toLowerCase().endsWith('.docx'));
            const pdfFile = files.find(f => f.toLowerCase().endsWith('.pdf'));

            if (!docxFile && !pdfFile) continue;

            const weekNum = parseInt(week.replace(/[^0-9]/g, '')) || 0;
            const mockCfg = MOCK_EXAMS[weekNum];

            // Nếu là Đề thi thử tổng duyệt chưa đến ngày mở: trả thông tin lịch mở, KHÔNG lộ tên bài hay URL tệp đề
            if (mockCfg && !isMockExamUnlocked(weekNum)) {
                exams.push({
                    week,
                    weekNum,
                    title: mockCfg.shortTitle,
                    subtitle: mockCfg.subtitle,
                    isMockExam: true,
                    mockLabel: mockCfg.label,
                    unlockDate: mockCfg.unlockDate,
                    durationMin: mockCfg.durationMin,
                    lockedByDate: true,
                    docxFile: null,
                    pdfFile: null,
                    docxUrl: null,
                    pdfUrl: null,
                    problems: [],
                });
                continue;
            }

            // Tìm danh sách bài toán trong TestCases
            let problems: string[] = [];
            const testCasesDir = path.join(deThiDir, 'TestCases');
            if (fs.existsSync(testCasesDir)) {
                const problemOrderMap: Record<string, string[]> = {
                    'TUAN 1': ['NUMPRIME', 'CHONQUA'],
                    'TUAN 2': ['NUMSUM', 'NONGSAN'],
                    'TUAN 3': ['SIEUDEP', 'DALAT'],
                    'TUAN 4': ['SOPHUONG', 'CHELOC'],
                    'TUAN 5': ['HOANHAO', 'MUAHOA'],
                    'TUAN 6': ['PALINNUM', 'MAHOA'],
                    'TUAN 7': ['PRIMEODD', 'XAUDOIXUNG'],
                    'TUAN 8': ['PALINPRIME', 'TAMGIAC'],
                    'TUAN 9': ['NEGADIV', 'TUYENLAM'],
                    'TUAN 10': ['ARMSTRONG', 'GIATRI'],
                    'TUAN 11': ['RLECOMP', 'XECHO'],
                    'TUAN 12': ['FIBONUM', 'TAITRONG'],
                    'TUAN 13': ['LUONGMUA', 'THUNGDAU'],
                    'TUAN 14': ['LOAIHOA', 'GHEPCAP'],
                    'TUAN 15': ['VEMAYMAN', 'BAUOC'],
                    'TUAN 16': ['HOMESTAY', 'THUYEN'],
                    'TUAN 17': ['DOICHE', 'VUONDAU'],
                    'TUAN 18': ['TUKHOA', 'DENLONG'],
                    'TUAN 19': ['DAYSAP', 'CATVAI', 'NHIETDO'],
                    'TUAN 20': ['HANGCAY', 'SANKHAU', 'HAIDAU'],
                    'TUAN 21': ['NHANGIONG', 'DOANLON', 'PHANCONG'],
                    'TUAN 22': ['NGOAC', 'GANNHAT', 'TONGLT'],
                    'TUAN 23': ['CAITUI', 'LUOI'],
                    'TUAN 24': ['CHIAHET', 'TUOINUOC', 'THAMQUAN'],
                    'TUAN 25': ['CANBANG', 'ANTOAN', 'KHOASO', 'GIAOHANG'],
                    'TUAN 26': ['SODACBIET', 'DONGGOI', 'CAODIEM', 'DUONGDI'],
                };
                const expectedOrder = problemOrderMap[week] || [];
                problems = fs.readdirSync(testCasesDir)
                    .filter(f => fs.statSync(path.join(testCasesDir, f)).isDirectory())
                    .map(p => p.replace(/^TEST_/i, ''))
                    .sort((a, b) => {
                        const idxA = expectedOrder.indexOf(a);
                        const idxB = expectedOrder.indexOf(b);
                        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                        if (idxA !== -1) return -1;
                        if (idxB !== -1) return 1;
                        return a.localeCompare(b);
                    });
            }

            // Tiêu đề đề thi
            let title = `Đề thi HSG Lâm Đồng Dạng 1 & 2 (Đề số ${weekNum})`;
            if (docxFile) {
                const match = docxFile.match(/\(?(\d+)\)?\.docx$/i);
                if (match) {
                    title = `Đề thi HSG Lâm Đồng Dạng 1 & 2 (Đề số ${match[1]})`;
                }
            }
            if (mockCfg) {
                title = mockCfg.shortTitle;
            } else {
                // Đề có từ 3 bài trở lên (giai đoạn 2) là đề Dạng 1 – 2 – 3
                if (problems.length >= 3) {
                    title = title.replace('Dạng 1 & 2', 'Dạng 1 – 2 – 3');
                }
                // Đề 21: cả 3 câu đều Dạng 3 (chia để trị, deque, quay lui)
                if (weekNum === 21) {
                    title = title.replace('Dạng 1 – 2 – 3', 'Dạng 3 chuyên sâu – Chia để trị, Deque & Nhánh cận');
                }
                // Đề 22: Dạng 3 (ngăn xếp, chia để trị); Đề 23: Dạng 3 (quy hoạch động, 2 câu)
                if (weekNum === 22) {
                    title = title.replace('Dạng 1 – 2 – 3', 'Dạng 3 chuyên sâu – Ngăn xếp & Chia để trị');
                }
                if (weekNum === 23) {
                    title = title.replace('Dạng 1 & 2', 'Dạng 3 chuyên sâu – Quy hoạch động (2 câu · 90 phút)');
                }
            }

            exams.push({
                week,
                weekNum,
                title,
                subtitle: mockCfg?.subtitle || null,
                isMockExam: Boolean(mockCfg),
                mockLabel: mockCfg?.label || null,
                unlockDate: mockCfg?.unlockDate || null,
                durationMin: mockCfg?.durationMin || (weekNum >= 19 && weekNum !== 23 ? 135 : 90),
                lockedByDate: false,
                docxFile: docxFile || null,
                pdfFile: pdfFile || null,
                docxUrl: docxFile ? `/data/${week}/DE_THI/${docxFile}` : null,
                pdfUrl: pdfFile ? `/data/${week}/DE_THI/${pdfFile}` : null,
                problems,
            });
        }

        return NextResponse.json(exams);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
