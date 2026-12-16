# -*- coding: utf-8 -*-
# Sinh 18 tài liệu "hs-hs-huong-dan-tu-hoc-tuan-n" (Lớp Cơ bản) theo một khuôn thống nhất
import os, sys
sys.path.insert(0, os.path.expanduser('~/w21'))
src = open(os.path.expanduser('~/w21/sotay2.py'), encoding='utf-8').read()
exec(src[:src.index('def so_tay')])
import importlib.util
def load(f):
    sp = importlib.util.spec_from_file_location(f, os.path.expanduser(f'~/cb2/{f}.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
C = {}
for f in ('cnd1', 'cnd2', 'cnd3', 'cnd4'): C.update(load(f).C)
DE = load('cnd4').DE
PB = load('p1').P + load('p2').P + load('p3').P + load('p4').P + load('p5').P + load('p6').P
for w in C:
    C[w]['bai'] = [dict(p, khung=C[w]['khung'][p['ma']]) for p in PB if p['w'] == w and not p.get('kt') and not p.get('kt2') and not p.get('de1')]
    assert len(C[w]['bai']) == 3, w
BT = os.path.expanduser('~/cb2/bt')
def hop2(d, text, fill='F2F2F2', size=10.5):      # khung code được phép sang trang
    t = d.add_table(rows=1, cols=1); borders(t, 'BFBFBF'); widths(t, [17.4])
    cell(t.cell(0, 0), text, mono=True, size=size); shade(t.cell(0, 0)._tc, fill); para(d, '', after=0)
def dong(d, nhan, noi_dung, keep=False):
    p = para(d, '', keep=keep); r = p.add_run(nhan + ' '); r.bold = True; p.add_run(noi_dung); return p
def vidu(d, w, ma):
    inp = open(f'{BT}/{w}/TEST_{ma}/Test01/{ma}.INP', encoding='utf-8').read().rstrip('\n')
    out = open(f'{BT}/{w}/TEST_{ma}/Test01/{ma}.OUT', encoding='utf-8').read().rstrip('\n')
    t = d.add_table(rows=2, cols=2); borders(t); widths(t, [8.7, 8.7])
    for j, h in enumerate(("Dữ liệu vào (bàn phím)", "Kết quả (màn hình)")):
        cell(t.cell(0, j), h, bold=True, align='c', size=11.5); shade(t.cell(0, j)._tc, 'D9E2F3')
    cell(t.cell(1, 0), inp.replace(' ', ' '), mono=True, size=11); cell(t.cell(1, 1), out, mono=True, size=11)
    for r in t.rows: khong_tach(r)
    para(d, '', after=0)
def tai_lieu(w):
    c = C[w]; d = base()
    para(d, "BỘ TÀI LIỆU HỌC TẬP MÔN TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=11.5)
    para(d, "HƯỚNG DẪN TỰ HỌC – LỚP CƠ BẢN (LỚP 10)", bold=True, align='c', size=17, before=6, after=0, color=XANH)
    gd = 1 if w <= 8 else 2 if w <= 16 else 3
    para(d, f"Giai đoạn {gd} – BUỔI {w}: {c['ten']}", bold=True, align='c', size=13, after=2)
    para(d, f"{c['sgk']} – nhập từ bàn phím, in ra màn hình – chấm trên web (chế độ Cơ Bản)", italic=True, align='c', size=11.5, after=6)
    hop(d, c['mo'], mono=False, fill='FFF2CC', size=12)
    muc(d, "1. MỤC TIÊU BUỔI HỌC")
    gach(d, c['mt'])
    muc(d, "2. KIẾN THỨC CẦN NHỚ")
    for k, (td, nd, code) in enumerate(c['lt'], 1):
        para(d, f"2.{k}. {td}", bold=True, color=XANH, keep=True, before=4, align='l')
        para(d, nd, keep=bool(code))
        if code: hop2(d, code)
    muc(d, "3. BÀI TẬP TỰ LUYỆN")
    for k, b in enumerate(c['bai'], 1):
        para(d, f"▌Bài {k}: {b['ten'].upper()} ({b['ma']})", bold=True, size=13, before=8, after=2, color=XANH, keep=True, align='l')
        dong(d, "Đề bài:", b['de']); dong(d, "Dữ liệu vào:", b['vao']); dong(d, "Kết quả:", b['ra'], keep=True)
        para(d, "Ví dụ:", bold=True, keep=True, after=1)
        vidu(d, w, b['ma'])
        para(d, "Khung gợi ý (em tự viết phần còn thiếu):", bold=True, keep=True, after=1)
        hop2(d, b['khung'].rstrip('\n'))
    muc(d, "4. LỖI HAY GẶP")
    gach(d, c['loi'])
    muc(d, "5. NỘP BÀI VÀ TỰ KIỂM TRA TRÊN WEB")
    ds = ', '.join('TEST_' + b['ma'] for b in c['bai'])
    gach(d, [("Bước 1:", f"vào trang Chấm Code, chọn chế độ Cơ Bản → TUAN {w} → Loại bài 'Tự học' → chọn bài ({ds})."),
             ("Bước 2:", "dán code vào khung soạn thảo rồi bấm Chạy Code. Mỗi bài có 10 test: test 1 là ví dụ ở trên, các test cuối có dữ liệu lớn để kiểm tra code có đủ nhanh."),
             ("Bước 3:", "test sai thì so kết quả mẫu web hiện ra với kết quả của em, sửa và chạy lại đến khi đạt 100%."),
             ("Bước 4:", "ghi lỗi vừa gặp vào vở; tự thử thêm trường hợp đặc biệt (1 phần tử, số rất lớn, không có kết quả). Hôm sau gõ lại bài không nhìn tài liệu.")], dau='▸')
    return d
def de_thi(tieu_de, phu_de, w, ds, phut, ghi_chu):
    d = base()
    para(d, "BỘ TÀI LIỆU HỌC TẬP MÔN TIN HỌC – NĂM HỌC 2026-2027", bold=True, align='c', size=11.5)
    para(d, tieu_de, bold=True, align='c', size=17, before=6, after=0, color=XANH)
    para(d, phu_de, bold=True, align='c', size=12.5, after=2)
    para(d, f"Thời gian làm bài: {phut} phút – nhập từ bàn phím, in ra màn hình – chấm trên web (chế độ Cơ Bản)", italic=True, align='c', size=11.5, after=6)
    hop(d, ghi_chu, mono=False, fill='FFF2CC', size=12)
    for k, b in enumerate(ds, 1):
        para(d, f"▌Bài {k}: {b['ten'].upper()} ({b['ma']})", bold=True, size=13, before=8, after=2, color=XANH, keep=True, align='l')
        dong(d, "", b['de']); dong(d, "Dữ liệu vào:", b['vao']); dong(d, "Kết quả:", b['ra'], keep=True)
        para(d, "Ví dụ:", bold=True, keep=True, after=1)
        vidu(d, w, b['ma'])
    muc(d, "NỘP BÀI VÀ TỰ ĐÁNH GIÁ")
    gach(d, [("Nộp bài:", f"trang Chấm Code, chế độ Cơ Bản → TUAN {w} → Loại bài 'Tự học' → chọn bài ({', '.join('TEST_' + b['ma'] for b in ds)}). Mỗi bài 10 test."),
             ("Tính điểm:", ("mỗi bài 2,5 điểm = 2,5 × số test đúng : 10; " if len(ds) == 4 else "điểm đề = tổng số test đúng của 3 bài : 3 (thang 10); ") + "ghi điểm vào vở để theo dõi tiến bộ."),
             ("Chưa đạt 10/10:", "đọc lại đề, tự tìm trường hợp đặc biệt, ước lượng thời gian chạy với dữ liệu lớn nhất rồi sửa. Không xem lời giải của bạn trước khi tự làm xong.")], dau='▸')
    return d
DV = load('cnd4').DE
o = os.path.expanduser('~/cb2/out'); os.makedirs(o, exist_ok=True)
ws = [int(x) for x in sys.argv[1:]] or list(range(1, 25))
for w in ws:
    if w in C: tai_lieu(w).save(f'{o}/hs-hs-huong-dan-tu-hoc-tuan-{w}.docx')
    elif w in DV:
        ds = [p for p in PB if p['w'] == w and p.get('de1')]
        de_thi(DV[w], f"Giai đoạn 3 – BUỔI {w}: tự làm như thi thật – 3 bài", w, ds, 90,
               "Đề gồm 3 bài số học kiểu câu 1 đề thi học sinh giỏi, KHÔNG có gợi ý. Em làm trong 90 phút, không xem tài liệu; chấm xong mới mở file Gợi ý tự giải 3 bậc (tab Gợi ý). Trước khi viết code hãy tự hỏi: giới hạn lớn nhất là bao nhiêu, cách làm của mình chạy kịp không?").save(f'{o}/hs-hs-huong-dan-tu-hoc-tuan-{w}.docx')
    if w == 8:
        ds = [p for p in PB if p.get('kt')]
        de_thi("ĐỀ KIỂM TRA GIAI ĐOẠN 1", "Sau buổi 8 – kiến thức buổi 1 đến buổi 8 – 4 bài, mỗi bài 2,5 điểm", 8, ds, 90,
               "Đề dùng để tự kiểm tra cuối Giai đoạn 1: vào/ra, rẽ nhánh, vòng lặp, chữ số, số nguyên tố, ƯCLN, danh sách, xâu. Làm trong 90 phút, không xem tài liệu. Chấm xong mới mở file Gợi ý tự giải 3 bậc. Dưới 5 điểm: học lại buổi còn yếu trước khi sang Giai đoạn 2 (buổi 9).").save(f'{o}/hs-hs-de-kiem-tra-gd1.docx')
    if w == 16:
        ds = [p for p in PB if p.get('kt2')]
        de_thi("ĐỀ KIỂM TRA GIAI ĐOẠN 2", "Sau buổi 16 – kiến thức buổi 9 đến buổi 16 – 4 bài, mỗi bài 2,5 điểm", 16, ds, 90,
               "Đề dùng để tự kiểm tra cuối Giai đoạn 2: sắp xếp, sàng nguyên tố, lũy thừa lấy dư, cộng dồn, tìm kiếm nhị phân. Các bài có dữ liệu lớn: phải chọn cách làm đủ nhanh mới được trọn điểm. Làm trong 90 phút, không xem tài liệu; chấm xong mới mở Gợi ý tự giải 3 bậc. Dưới 5 điểm: ôn lại buổi còn yếu trước khi sang Giai đoạn 3 (buổi 17).").save(f'{o}/hs-hs-de-kiem-tra-gd2.docx')
print('ok', len(ws))
