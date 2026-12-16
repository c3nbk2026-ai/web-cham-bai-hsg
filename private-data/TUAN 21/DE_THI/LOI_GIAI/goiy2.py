# -*- coding: utf-8 -*-
# Gợi ý tự giải (tuần 1–22) + Hướng dẫn tự học (19–22): trình bày liền mạch, không ngắt trang cứng
import os
src = open(os.path.expanduser('~/w21/sotay2.py'), encoding='utf-8').read()
exec(src[:src.index('def so_tay')])
import g18a, g18b, g18c, guide_content
from guide_content import G, LICH
A = {**g18a.B1, **g18b.B2, **g18c.B3}; WEEKS = dict(g18c.WEEKS)
for w, info in G.items():
    for b in info['bai']: A[b['ma']] = b
    WEEKS[w] = tuple(b['ma'] for b in info['bai'])
def hop(d, text, mono=True, fill='F2F2F2', size=10.5):   # khung code được phép sang trang để không để trống giấy
    t = d.add_table(rows=1, cols=1); borders(t, 'BFBFBF'); widths(t, [17.4])
    cell(t.cell(0, 0), text, mono=mono, size=size); shade(t.cell(0, 0)._tc, fill); para(d, '', after=0)
SPRINT = {9, 11, 12, 13, 15, 17, 18, 19, 20, 21, 22, 23, 24}
BAC = ((1, 'g1', "GỢI Ý BẬC 1 – HƯỚNG SUY NGHĨ", "Chỉ đọc sau ít nhất 15 phút tự nghĩ.", 'E2EFDA'),
       (2, 'g2', "GỢI Ý BẬC 2 – THUẬT TOÁN", "Chỉ đọc khi bậc 1 chưa đủ và đã nghĩ thêm 10 phút.", 'FFF2CC'),
       (3, 'g3', "GỢI Ý BẬC 3 – KHUNG CODE CÒN CHỖ TRỐNG", "Chỉ đọc khi đã hiểu ý tưởng mà vẫn chưa viết được; tự điền các chỗ ____.", 'FCE4D6'))
def dai(d, text, note, fill):            # dải tiêu đề có nền màu, luôn đi liền nội dung sau
    p = para(d, text, bold=True, align='c', size=13.5, before=12, after=0, color=XANH, keep=True)
    shade(p._p, fill)
    q = para(d, note, italic=True, align='c', size=11.5, after=4, keep=True); shade(q._p, fill)
def ten_bai(d, ma): para(d, "▌" + ma, bold=True, size=13, before=6, after=2, color=XANH, keep=True, align='l')
def phan_goi_y(d, bs):
    for lv, key, tieu, note, fill in BAC:
        dai(d, tieu, note, fill)
        for b in bs:
            ten_bai(d, b['ma'])
            if lv == 3: hop(d, b[key])
            else: para(d, b[key])
    dai(d, "LỖI HAY GẶP – KIỂM TRA TRƯỚC KHI NỘP", "Đọc sau khi nộp bài mà chưa đạt 100%.", 'DDEBF7')
    for b in bs:
        ten_bai(d, b['ma']); gach(d, b['loi'])
def dau_trang(d, dong2, dong3, dong4):
    para(d, "BỘ TÀI LIỆU CHUYÊN ĐỀ ÔN LUYỆN HỌC SINH GIỎI TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=11.5)
    para(d, dong2, bold=True, align='c', size=17, before=6, after=0, color=XANH)
    para(d, dong3, bold=True, align='c', size=12.5, after=2)
    para(d, dong4, italic=True, align='c', size=12, after=6)
def cach_dung(d):
    muc(d, "1. CÁCH DÙNG TÀI LIỆU NÀY")
    for x in guide_content.QUY_TRINH:
        k = x.index(':'); gach(d, [(x[:k + 1], x[k + 1:].strip())], dau='▸')
def goi_y(w):
    bs = [A[m] for m in WEEKS[w]]; d = base()
    dau_trang(d, f"GỢI Ý TỰ GIẢI – ĐỀ LUYỆN TẬP SỐ {w}", " – ".join(b['kt'].split(' (')[0] for b in bs).upper(),
              ("Đề thuộc lộ trình nước rút. " if w in SPRINT else "") + f"Dùng khi tự làm Đề số {w} trong mục Luyện đề.")
    cach_dung(d)
    muc(d, "2. BẢNG NHẬN DIỆN")
    bang(d, [["Bài", "Dấu hiệu trong đề", "Kỹ thuật"]] + [[b['ma'], b['dau'], b['kt']] for b in bs], [3.2, 8.8, 5.4])
    phan_goi_y(d, bs)
    para(d, "Chưa đạt 100%? Xem mục 'Tự sinh test đối chiếu' trong Sổ tay tự ôn thi. Đạt 10/10 thì mở lời giải tối ưu trên web để so sánh.", italic=True, before=8)
    return d
def huong_dan(w):
    g = G[w]; bs = g['bai']; d = base()
    dau_trang(d, "HƯỚNG DẪN TỰ HỌC – GIAI ĐOẠN 2", f"BUỔI {w}: {g['buoi']}", f"Dùng kèm {g['de']} trong mục Luyện đề – Tự học dành cho Học sinh Đội tuyển")
    cach_dung(d)
    para(d, "Gợi ý được xếp theo bậc ở phần sau. Mở gợi ý càng muộn thì càng nhớ lâu. Không chép lời giải của bạn: tự gõ lại mới thi được.", italic=True)
    muc(d, "2. BẢNG NHẬN DIỆN NHANH")
    bang(d, [["Bài", "Dấu hiệu trong đề", "Kỹ thuật"]] + [[b['ma'], b['dau'], b['kt']] for b in bs], [3.2, 8.8, 5.4])
    if w == 19:
        muc(d, "3. LỊCH TỰ HỌC 16/12 – 14/01 (mỗi ngày 90–120 phút)")
        bang(d, [["Ngày", "Nội dung"]] + [list(x) for x in LICH], [2.8, 14.6])
        para(d, "Cuối mỗi ngày: chụp bảng điểm bài đã nộp trên web gửi nhóm đội tuyển. Mỗi buổi một bạn làm nhanh nhất giải thích lời giải cho cả nhóm (10 phút, trực tuyến).", italic=True)
    phan_goi_y(d, bs)
    muc(d, "TỰ SINH TEST ĐỂ ĐỐI CHIẾU (dùng cho mọi bài)")
    hop(d, "import random\n# sinh test nhỏ ngẫu nhiên, chạy cả lời giải nhanh và vét cạn, so sánh\nfor lan in range(300):\n    n = random.randint(1, 8)\n    a = [random.randint(-5, 5) for _ in range(n)]\n    if nhanh(n, a) != vet_can(n, a):\n        print('SAI', n, a); break")
    para(d, "Tài liệu bồi dưỡng học sinh giỏi năm học 2026-2027 – Tổ Tin học, Trường THCS&THPT Nguyễn Bỉnh Khiêm.", italic=True, align='c', size=11, before=8)
    return d
o = os.path.expanduser('~/w21/tl2'); os.makedirs(o, exist_ok=True)
for w in WEEKS: goi_y(w).save(f'{o}/hs-hsg-goi-y-tu-giai-de-tuan-{w}.docx')
for w in G: huong_dan(w).save(f'{o}/hs-hsg-huong-dan-tu-hoc-tuan-{w}.docx')
print(len(os.listdir(o)), 'docx')
