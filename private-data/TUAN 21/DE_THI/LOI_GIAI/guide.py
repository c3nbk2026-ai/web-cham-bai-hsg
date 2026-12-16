# -*- coding: utf-8 -*-
# Sinh tài liệu tự học có gợi ý từng bậc: hs-hsg-huong-dan-tu-hoc-tuan-n.docx
import os
src = open(os.path.expanduser('~/w21/make_docx.py'), encoding='utf-8').read()
exec(src[:src.index('def header')].replace('from problems import W, HD', ''))
from guide_content import G, QUY_TRINH, LICH
from docx.enum.text import WD_BREAK
def pb(d): d.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
def code(d, txt):
    t = d.add_table(rows=1, cols=1); borders(t); widths(t, [17.2]); cell_text(t.cell(0, 0), txt, mono=True, size=10.5)
def make(w):
    g = G[w]; d = base()
    para(d, "BỘ TÀI LIỆU CHUYÊN ĐỀ ÔN LUYỆN HỌC SINH GIỎI TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=12)
    para(d, "TÀI LIỆU HƯỚNG DẪN TỰ HỌC – GIAI ĐOẠN 2", bold=True, align='c', size=15, before=4)
    para(d, f"BUỔI {w}: {g['buoi']}", bold=True, align='c', size=13)
    para(d, f"(Dùng kèm {g['de']} trong mục Luyện đề – Tự học dành cho Học sinh Đội tuyển)", italic=True, align='c', size=12)
    para(d, "1. QUY TRÌNH TỰ HỌC MỖI BÀI (≈ 75 phút)", bold=True, before=6)
    for x in QUY_TRINH: para(d, "• " + x, align='j')
    para(d, "Nguyên tắc: gợi ý được xếp theo bậc ở các trang sau. Mở gợi ý càng muộn thì càng nhớ lâu. Không chép lời giải của bạn: tự gõ lại mới thi được.", italic=True, align='j')
    para(d, "2. BẢNG NHẬN DIỆN NHANH", bold=True, before=6)
    t = d.add_table(rows=1 + len(g['bai']), cols=3); borders(t)
    for j, h in enumerate(["Bài", "Dấu hiệu trong đề", "Kỹ thuật"]): cell_text(t.cell(0, j), h, bold=True, align='c')
    for i, b in enumerate(g['bai'], 1):
        cell_text(t.cell(i, 0), b["ma"], bold=True, align="c", size=11); cell_text(t.cell(i, 1), b["dau"], size=11); cell_text(t.cell(i, 2), b["kt"], size=11)
    widths(t, [3.4, 8.6, 5.2])
    if w == 19:
        para(d, "3. LỊCH TỰ HỌC 16/12 – 31/12 (mỗi ngày 90–120 phút, bám kế hoạch ôn tập giai đoạn 2)", bold=True, before=6)
        t = d.add_table(rows=1 + len(LICH), cols=2); borders(t)
        cell_text(t.cell(0, 0), "Ngày", bold=True, align='c'); cell_text(t.cell(0, 1), "Nội dung", bold=True, align='c')
        for i, (a, b) in enumerate(LICH, 1): cell_text(t.cell(i, 0), a, align='c', size=11); cell_text(t.cell(i, 1), b, size=11)
        widths(t, [2.2, 15.0])
        para(d, "Cuối mỗi ngày: chụp bảng điểm bài đã nộp trên web gửi nhóm đội tuyển. Mỗi buổi một bạn làm nhanh nhất giải thích lời giải cho cả nhóm (10 phút, trực tuyến).", italic=True, align='j')
    for lv, key, tieu in ((1, 'g1', "GỢI Ý BẬC 1 – HƯỚNG SUY NGHĨ (chỉ mở sau 15 phút tự nghĩ)"),
                          (2, 'g2', "GỢI Ý BẬC 2 – THUẬT TOÁN (chỉ mở khi bậc 1 chưa đủ)"),
                          (3, 'g3', "GỢI Ý BẬC 3 – KHUNG CODE CÒN CHỖ TRỐNG (tự điền ____)")):
        pb(d); para(d, tieu, bold=True, align='c', size=14)
        for b in g['bai']:
            para(d, f"{b['ma']}", bold=True, before=6)
            if lv == 3: code(d, b[key])
            else: para(d, b[key], align='j')
    pb(d); para(d, "LỖI HAY GẶP & TỰ KIỂM TRA", bold=True, align='c', size=14)
    for b in g['bai']:
        para(d, b['ma'], bold=True, before=6)
        for x in b['loi']: para(d, "• " + x, align='j')
    para(d, "Tự sinh test để đối chiếu (dùng cho mọi bài):", bold=True, before=8)
    code(d, "import random\n# sinh test nhỏ ngẫu nhiên, chạy cả lời giải nhanh và vét cạn, so sánh\nfor lan in range(300):\n    n = random.randint(1, 8)\n    a = [random.randint(-5, 5) for _ in range(n)]\n    if nhanh(n, a) != vet_can(n, a):\n        print('SAI', n, a); break")
    para(d, "Tài liệu bồi dưỡng học sinh giỏi năm học 2026-2027 – Tổ Tin học, Trường THCS&THPT Nguyễn Bỉnh Khiêm.", italic=True, align='c', size=11, before=8)
    return d
os.makedirs(os.path.expanduser('~/w21/tl'), exist_ok=True)
for w in (19, 20, 21): make(w).save(os.path.expanduser(f'~/w21/tl/hs-hsg-huong-dan-tu-hoc-tuan-{w}.docx'))
print('ok')
